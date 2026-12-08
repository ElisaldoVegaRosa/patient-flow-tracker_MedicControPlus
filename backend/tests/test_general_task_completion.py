import json
import sqlite3
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
import pytest
from test_patient_allergies import flow  # noqa: F401
from app import main
from app.general_tasks import migrate


@pytest.fixture
def orders(flow):
    client,login,ids,*_=flow;c=main.get_connection()
    nurse=c.execute("SELECT id FROM users WHERE username='enfermeria'").fetchone()[0]
    c.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at,display_name) SELECT 'otra.enfermeria',password_hash,password_salt,'NURSE',1,created_at,'Otra enfermeria' FROM users WHERE username='enfermeria'")
    for eid in ids:c.execute("INSERT INTO care_slots(episode_id,discipline,user_id) VALUES (?,'NURSE',?) ON CONFLICT(episode_id,discipline) DO UPDATE SET user_id=excluded.user_id",(eid,nurse))
    c.commit();c.close()
    return flow


def create(flow,service='NURSING',eid=None):
    client,login,ids,*_=flow;eid=eid or ids[0]
    response=client.post(f'/episodes/{eid}/tasks',headers=login(),json={'title':'Orden general ficticia','service':service})
    assert response.status_code==201
    return response.json()['tasks'][0]


def current(flow,tid,eid=None):
    client,login,ids,*_=flow
    response=client.get(f'/episodes/{eid or ids[0]}',headers=login());assert response.status_code==200
    return next(t for t in response.json()['tasks'] if t['id']==tid)


def complete(flow,task,*,actor='enfermeria',version=None,key=None,note='Realizacion ficticia comprobada'):
    client,login,*_=flow
    return client.patch(f"/tasks/{task['id']}/complete",headers={**login(actor),'If-Match':version if version is not None else task['completion']['version'],'Idempotency-Key':key or uuid4().hex},json={'result':note})


def test_real_note_evidence_identity_and_stable_lab_versions(orders):
    client,login,ids,*_=orders;lab=create(orders,'LAB');task=create(orders)
    assert task['completion']['owner_username']=='enfermeria' and task['completion']['completed_by'] is None
    response=complete(orders,task,note='  Realizacion ficticia registrada  ');assert response.status_code==200
    result=next(t for t in response.json()['tasks'] if t['id']==task['id'])
    assert result['status']=='COMPLETED' and result['result']=='Realizacion ficticia registrada'
    assert result['completion']['completed_by']=='enfermeria' and result['completion']['completed_at']
    assert 'completion' not in current(orders,lab['id']) and current(orders,lab['id'])['version']==lab['version']
    c=main.get_connection()
    try:
        row=c.execute('SELECT tc.*,e.username,e.note FROM task_completions tc JOIN events e ON e.id=tc.event_id WHERE tc.task_id=?',(task['id'],)).fetchone()
        assert row['username']=='enfermeria' and row['note']==result['result']
        assert json.loads(row['old_value'])['status']=='PENDING' and json.loads(row['new_value'])['status']=='COMPLETED'
        assert json.loads(row['old_value'])['owner_username']=='enfermeria'
    finally:c.close()


@pytest.mark.parametrize('service,actor,allowed',[('MEDICAL','medico',True),('NURSING','enfermeria',True),('MEDICAL','enfermeria',False),('NURSING','medico',False),('MEDICAL','otro.medico',False),('NURSING','otra.enfermeria',False),('NURSING','laboratorio',False),('MEDICAL','supervisor',False),('NURSING','recepcion',False)])
def test_discipline_and_confirmed_owner_are_required(orders,service,actor,allowed):
    task=create(orders,service);response=complete(orders,task,actor=actor)
    assert response.status_code==(200 if allowed else 403)
    assert current(orders,task['id'])['status']==('COMPLETED' if allowed else 'PENDING')


def test_missing_disabled_owner_and_stale_identity(orders):
    task=create(orders);c=main.get_connection();c.execute("UPDATE care_slots SET user_id=NULL,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(task['episode_id'],));c.commit();c.close()
    assert complete(orders,task).status_code==403
    task=create(orders,'MEDICAL');c=main.get_connection();c.execute("UPDATE users SET active=0 WHERE username='medico'");c.commit();c.close()
    assert complete(orders,task,actor='medico').status_code==401


def test_pending_and_accepted_handoffs_and_aba(orders):
    task=create(orders);c=main.get_connection();other=c.execute("SELECT id FROM users WHERE username='otra.enfermeria'").fetchone()[0]
    c.execute("UPDATE care_slots SET pending_user_id=?,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(other,task['episode_id']));c.commit();c.close()
    assert complete(orders,task,actor='otra.enfermeria').status_code==403
    assert complete(orders,task).status_code==409
    fresh=current(orders,task['id']);assert complete(orders,fresh).status_code==200
    second=create(orders);c=main.get_connection();c.execute("UPDATE care_slots SET user_id=?,pending_user_id=NULL,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(other,task['episode_id']));c.commit();c.close()
    assert complete(orders,second).status_code==403
    assert complete(orders,current(orders,second['id']),actor='otra.enfermeria').status_code==200
    third=create(orders);frozen=third['completion']['version'];c=main.get_connection();c.execute("UPDATE care_slots SET revision=revision+2 WHERE episode_id=? AND discipline='NURSE'",(third['episode_id'],));c.commit();c.close()
    assert complete(orders,third,actor='otra.enfermeria',version=frozen).status_code==409


def test_lifecycle_and_identity_changes_reject_stale_completion(orders):
    task=create(orders);c=main.get_connection();c.execute('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=(SELECT patient_id FROM episodes WHERE id=?)',(task['episode_id'],));c.commit();c.close()
    assert complete(orders,task).status_code==409
    fresh=current(orders,task['id']);c=main.get_connection();main.add_event(c,task['episode_id'],'EPISODE_REOPENED','medico','Evento ficticio');c.commit();c.close()
    assert complete(orders,fresh).status_code==409
    c=main.get_connection();c.execute("UPDATE episodes SET status='CLOSED' WHERE id=?",(task['episode_id'],));c.commit();c.close()
    assert complete(orders,current(orders,task['id'])).status_code==409


@pytest.mark.parametrize('note',['','  ','xx','x'*2001])
def test_requires_explicit_meaningful_completion_note(orders,note):
    task=create(orders);assert complete(orders,task,note=note).status_code==422
    assert current(orders,task['id'])['status']=='PENDING'


def test_current_version_required_and_legacy_task_version_cannot_bypass(orders):
    task=create(orders)
    assert complete(orders,task,version='').status_code==428
    assert complete(orders,task,version=task['version']).status_code==409
    assert complete(orders,task).status_code==200
    assert complete(orders,task).status_code==409


def test_idempotent_original_request_and_real_concurrency(orders):
    task=create(orders);key=uuid4().hex
    assert complete(orders,task,key=key).status_code==200
    assert complete(orders,task,key=key).status_code==200
    next_task=create(orders);barrier=Barrier(2)
    def attempt(_):barrier.wait();return complete(orders,next_task).status_code
    with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(attempt,[0,1]))
    assert sorted(statuses)==[200,409]
    c=main.get_connection()
    try:assert c.execute('SELECT COUNT(*) FROM task_completions').fetchone()[0]==2
    finally:c.close()


def test_failed_evidence_rolls_back_task_event_receipt(orders):
    task=create(orders);c=main.get_connection();before=c.execute('SELECT COUNT(*) FROM events').fetchone()[0];c.execute("CREATE TRIGGER fail_completion BEFORE INSERT ON task_completions BEGIN SELECT RAISE(ABORT,'Fictitious evidence failure'); END");c.commit();c.close()
    with pytest.raises(sqlite3.IntegrityError,match='Fictitious evidence failure'):complete(orders,task)
    assert current(orders,task['id'])['status']=='PENDING'
    c=main.get_connection()
    try:assert c.execute('SELECT COUNT(*) FROM events').fetchone()[0]==before and c.execute('SELECT COUNT(*) FROM write_receipts').fetchone()[0]==0
    finally:c.close()


def test_historical_completed_task_is_not_attributed_to_current_owner(orders):
    task=create(orders);c=main.get_connection();c.execute("UPDATE tasks SET status='COMPLETED',result='Registro antiguo ficticio' WHERE id=?",(task['id'],));c.commit();migrate(c);migrate(c);c.close()
    value=current(orders,task['id']);assert value['completion']['completed_by'] is None and value['completion']['completed_at'] is None


def test_reevaluation_cannot_be_completed_through_generic_endpoint(orders):
    task=create(orders);c=main.get_connection();group=c.execute("INSERT INTO reevaluation_groups(episode_id,title,created_by,created_at) VALUES (?,'Ficticio','medico','2026-12-07T12:00:00Z')",(task['episode_id'],)).lastrowid;c.execute("INSERT INTO reevaluation_actions(task_id,group_id,due_at) VALUES (?,?,?)",(task['id'],group,'2026-12-08T12:00:00Z'));c.commit();c.close()
    assert complete(orders,task).status_code==409
