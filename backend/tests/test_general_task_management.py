import json
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4
import pytest
from app import main
from test_patient_allergies import flow  # noqa: F401
from test_general_task_completion import orders,create,current,complete  # noqa: F401


def change(orders,task,action='cancel',actor='medico',body=None,version=None,key=None,omit_key=False):
    client,login,*_=orders
    headers={**login(actor),'If-Match':version if version is not None else task['management']['cancel_version' if action=='cancel' else 'note_version']}
    if not omit_key:headers['Idempotency-Key']=key or uuid4().hex
    return client.patch(f"/tasks/{task['id']}/{action}",headers=headers,json=body if body is not None else {'reason':'Motivo ficticio comprobado',**({'value':'Nota rectificada ficticia'} if action=='completion-note' else {})})


@pytest.mark.parametrize('service',['MEDICAL','NURSING'])
def test_confirmed_doctor_cancels_pending_and_cannot_complete_or_uncancel(orders,service):
    task=create(orders,service);response=change(orders,task);assert response.status_code==200
    value=current(orders,task['id']);assert value['status']=='CANCELLED' and value['result'] is None
    history=[r for r in response.json()['record_changes'] if r['target_id']==task['id'] and r['target_type']=='TASK']
    assert len(history)==1 and history[0]['action']=='CANCEL_GENERAL_TASK'
    assert (history[0]['old_value'],history[0]['new_value'],history[0]['username'])==('PENDING','CANCELLED','medico')
    assert change(orders,value).status_code==409
    assert complete(orders,value,actor='medico' if service=='MEDICAL' else 'enfermeria').status_code==409
    assert change(orders,value,'completion-note').status_code==409
    _,_,ids,*_=orders
    # The authoritative task state drives all existing PENDING-only projections.
    c=main.get_connection()
    try:assert c.execute("SELECT COUNT(*) FROM tasks WHERE episode_id=? AND status='PENDING'",(ids[0],)).fetchone()[0]==0
    finally:c.close()


@pytest.mark.parametrize('actor',['otro.medico','enfermeria','laboratorio','supervisor','recepcion'])
def test_only_current_medical_owner_cancels_nursing(orders,actor):
    task=create(orders);assert change(orders,task,actor=actor).status_code==403
    assert current(orders,task['id'])['status']=='PENDING'


def test_cancellation_tracks_doctor_handoff_not_nursing_owner(orders):
    task=create(orders);client,login,ids,doctor,other=orders
    c=main.get_connection();c.execute("UPDATE care_slots SET pending_user_id=?,revision=revision+1 WHERE episode_id=? AND discipline='DOCTOR'",(other,ids[0]));c.commit();c.close()
    assert change(orders,task,actor='otro.medico').status_code==403
    assert change(orders,task).status_code==409
    fresh=current(orders,task['id']);assert change(orders,fresh).status_code==200
    task=create(orders);c=main.get_connection();c.execute("UPDATE care_slots SET user_id=?,pending_user_id=NULL,revision=revision+1 WHERE episode_id=? AND discipline='DOCTOR'",(other,ids[0]));c.commit();c.close()
    assert change(orders,task).status_code==403
    assert change(orders,current(orders,task['id']),actor='otro.medico').status_code==200


@pytest.mark.parametrize('service,author',[('MEDICAL','medico'),('NURSING','enfermeria')])
def test_author_corrects_with_original_and_all_versions_preserved(orders,service,author):
    task=create(orders,service);assert complete(orders,task,actor=author,note='Realizacion original ficticia').status_code==200
    task=current(orders,task['id']);original=dict(task['completion']);response=change(orders,task,'completion-note',author)
    assert response.status_code==200
    corrected=current(orders,task['id']);assert corrected['status']=='COMPLETED' and corrected['result']=='Nota rectificada ficticia'
    assert corrected['management']['original_result']=='Realizacion original ficticia'
    assert corrected['completion']['completed_by']==original['completed_by'] and corrected['completion']['completed_at']==original['completed_at']
    assert corrected['management']['note_version']!=task['management']['note_version']
    c=main.get_connection()
    try:
        evidence=c.execute('SELECT t.new_value,e.note FROM task_completions t JOIN events e ON e.id=t.event_id WHERE t.task_id=?',(task['id'],)).fetchone()
        assert json.loads(evidence['new_value'])['result']=='Realizacion original ficticia' and evidence['note']=='Realizacion original ficticia'
    finally:c.close()
    assert change(orders,corrected,'completion-note',author).status_code==409
    assert change(orders,corrected,'completion-note',author,body={'value':'Realizacion original ficticia','reason':'Rectificacion ficticia nueva'}).status_code==200
    assert change(orders,task,'completion-note',author).status_code==409  # ABA cannot revive the original version.
    assert change(orders,current(orders,task['id'])).status_code==409


@pytest.mark.parametrize('actor',['medico','otra.enfermeria','supervisor','recepcion','laboratorio'])
def test_other_staff_cannot_rectify_nursing_note(orders,actor):
    task=create(orders);assert complete(orders,task).status_code==200
    assert change(orders,current(orders,task['id']),'completion-note',actor).status_code==403


def test_handoff_does_not_transfer_authorship(orders):
    task=create(orders);assert complete(orders,task).status_code==200
    c=main.get_connection();other=c.execute("SELECT id FROM users WHERE username='otra.enfermeria'").fetchone()[0];c.execute("UPDATE care_slots SET user_id=?,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(other,task['episode_id']));c.commit();c.close()
    task=current(orders,task['id']);assert change(orders,task,'completion-note','otra.enfermeria').status_code==403
    assert change(orders,task,'completion-note','enfermeria').status_code==200


@pytest.mark.parametrize('action,body',[('cancel',{}),('cancel',{'reason':'  '}),('cancel',{'reason':'x'*2001}),('cancel',{'reason':'Motivo ficticio','username':'medico'}),('completion-note',{'reason':'Motivo ficticio','value':' '}),('completion-note',{'value':'Nota ficticia'}),('completion-note',{'reason':'Motivo ficticio','value':'x'*2001})])
def test_invalid_payload_cannot_mutate(orders,action,body):
    task=create(orders,'MEDICAL')
    if action=='completion-note':assert complete(orders,task,actor='medico').status_code==200
    task=current(orders,task['id']);before=(task['status'],task['result'])
    assert change(orders,task,action,body=body).status_code==422
    after=current(orders,task['id']);assert (after['status'],after['result'])==before


@pytest.mark.parametrize('action',['cancel','completion-note'])
def test_identity_lifecycle_and_required_headers(orders,action):
    task=create(orders,'MEDICAL')
    if action=='completion-note':assert complete(orders,task,actor='medico').status_code==200
    task=current(orders,task['id']);assert change(orders,task,action,omit_key=True).status_code==428
    assert change(orders,task,action,version='').status_code==428
    c=main.get_connection();c.execute('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=(SELECT patient_id FROM episodes WHERE id=?)',(task['episode_id'],));c.commit();c.close()
    assert change(orders,task,action).status_code==409
    fresh=current(orders,task['id']);c=main.get_connection();main.add_event(c,task['episode_id'],'EPISODE_REOPENED','medico','Evento ficticio');c.commit();c.close()
    assert change(orders,fresh,action).status_code==409
    for status in ['CLOSED','ANNULLED']:
        c=main.get_connection();c.execute('UPDATE episodes SET status=? WHERE id=?',(status,task['episode_id']));c.commit();c.close()
        assert change(orders,current(orders,task['id']),action).status_code==409


@pytest.mark.parametrize('action',['cancel','completion-note'])
def test_atomic_failure_rolls_back_and_original_replay_is_single(orders,action):
    task=create(orders,'MEDICAL')
    if action=='completion-note':assert complete(orders,task,actor='medico').status_code==200
    task=current(orders,task['id']);c=main.get_connection();before=(c.execute('SELECT COUNT(*) FROM events').fetchone()[0],c.execute('SELECT COUNT(*) FROM write_receipts').fetchone()[0]);c.execute("CREATE TRIGGER fail_task_change BEFORE INSERT ON record_changes BEGIN SELECT RAISE(ABORT,'Fictitious task audit failure'); END");c.commit();c.close()
    with pytest.raises(sqlite3.IntegrityError,match='Fictitious task audit failure'):change(orders,task,action)
    assert current(orders,task['id'])['result']==task['result'] and current(orders,task['id'])['status']==task['status']
    c=main.get_connection();assert (c.execute('SELECT COUNT(*) FROM events').fetchone()[0],c.execute('SELECT COUNT(*) FROM write_receipts').fetchone()[0])==before;c.execute('DROP TRIGGER fail_task_change');c.commit();c.close()
    key=uuid4().hex;assert change(orders,task,action,key=key).status_code==200
    assert change(orders,task,action,key=key).status_code==200
    c=main.get_connection()
    try:assert c.execute("SELECT COUNT(*) FROM record_changes WHERE target_type='TASK' AND target_id=?",(task['id'],)).fetchone()[0]==1
    finally:c.close()


def test_cancellation_and_completion_compete_without_double_terminal_state(orders):
    task=create(orders);barrier=Barrier(2)
    def attempt(action):
        barrier.wait();return (change(orders,task) if action=='cancel' else complete(orders,task)).status_code
    with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(attempt,['cancel','complete']))
    assert sorted(statuses)==[200,409]
    final=current(orders,task['id']);assert final['status'] in {'CANCELLED','COMPLETED'}


def test_legacy_completion_and_specialized_workflows_cannot_be_misrepresented(orders):
    task=create(orders);c=main.get_connection();c.execute("UPDATE tasks SET status='COMPLETED',result='Nota antigua ficticia' WHERE id=?",(task['id'],));c.commit();c.close()
    assert change(orders,current(orders,task['id']),'completion-note','enfermeria').status_code==409
    lab=create(orders,'LAB');assert change(orders,lab,version=lab['version']).status_code==409
    task=create(orders);c=main.get_connection();group=c.execute("INSERT INTO reevaluation_groups(episode_id,title,created_by,created_at) VALUES (?,'Ficticio','medico','2026-12-08T12:00:00Z')",(task['episode_id'],)).lastrowid;c.execute("INSERT INTO reevaluation_actions(task_id,group_id,due_at) VALUES (?,?,?)",(task['id'],group,'2026-12-09T12:00:00Z'));c.commit();c.close()
    assert change(orders,task).status_code==409


def test_backup_restores_cancellation_and_correction_with_original_evidence(orders,tmp_path):
    from scripts.demo_db_backup import create_backup,restore_backup
    task=create(orders,'MEDICAL');assert complete(orders,task,actor='medico',note='Original ficticio para respaldo').status_code==200
    assert change(orders,current(orders,task['id']),'completion-note').status_code==200
    pending=create(orders);assert change(orders,pending).status_code==200
    backup=create_backup(main.DATABASE_PATH,tmp_path/'task-management-copy.sqlite3')
    restored=restore_backup(backup,tmp_path/'task-management-restored.sqlite3')
    with sqlite3.connect(restored) as c:
        assert c.execute('PRAGMA integrity_check').fetchone()[0]=='ok' and c.execute('PRAGMA foreign_key_check').fetchall()==[]
        assert c.execute('SELECT status,result FROM tasks WHERE id=?',(task['id'],)).fetchone()==('COMPLETED','Nota rectificada ficticia')
        assert c.execute('SELECT status FROM tasks WHERE id=?',(pending['id'],)).fetchone()[0]=='CANCELLED'
        assert json.loads(c.execute('SELECT new_value FROM task_completions WHERE task_id=?',(task['id'],)).fetchone()[0])['result']=='Original ficticio para respaldo'
        assert c.execute("SELECT COUNT(*) FROM record_changes WHERE action IN ('CANCEL_GENERAL_TASK','CORRECT_TASK_NOTE')").fetchone()[0]==2
