import json
import sqlite3
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
import pytest
from test_patient_allergies import flow  # noqa: F401
from app import main
from app.patient_medications import migrate_medications


def read(flow,eid=None,name='medico',suffix=''):
    client,login,ids,*_=flow
    response=client.get(f'/episodes/{eid or ids[0]}/medications'+suffix,headers=login(name))
    assert response.status_code==200
    return response.json()


def body():
    return dict(status='REPORTED',items=[dict(name='Medicamento ficticio',amount='',frequency='',note='Uso ficticio sin valor clinico')],source='Paciente ficticio',reason='Registro ficticio')


def save(flow,data=None,*,eid=None,name='medico',version=None,key=None):
    client,login,ids,*_=flow;eid=eid or ids[0]
    return client.patch(f'/episodes/{eid}/medications',headers={**login(name),'If-Match':version or read(flow,eid,name)['version'],'Idempotency-Key':key or uuid4().hex},json=data or body())


def test_unknown_read_does_not_create_rows_or_infer_absence(flow):
    value=read(flow);assert value['profile']['status']=='UNKNOWN' and value['profile']['items']==[] and value['total']==0
    c=main.get_connection()
    try:assert c.execute('SELECT COUNT(*) FROM patient_medication_profiles').fetchone()[0]==0
    finally:c.close()


def test_audit_ficha_identity_historical_and_receipt_privacy(flow):
    client,login,ids,*_=flow;key=uuid4().hex;version=read(flow)['version']
    assert save(flow,key=key,version=version).status_code==200
    value=read(flow);assert value['history'][0]['before']['status']=='UNKNOWN'
    assert value['profile']['items']==body()['items'] and value['profile']['revision']==1
    assert value['history'][0]['after']['items']==body()['items']
    assert read(flow,eid=ids[1])['profile']==value['profile'] and not read(flow,eid=ids[1])['can_edit']
    assert read(flow,eid=ids[2])['profile']['items']==[]
    assert save(flow,eid=ids[2],version=value['version']).status_code==409
    assert save(flow,key=key,version=version).status_code==200 and read(flow)['total']==1
    receipt=client.get('/write-result',headers={**login(),'Idempotency-Key':key}).json()
    assert receipt['status']=='confirmed' and 'Medicamento ficticio' not in json.dumps(receipt)
    c=main.get_connection()
    try:assert tuple(c.execute('SELECT episode_id,summary FROM write_receipts WHERE operation_key=?',(key,)).fetchone())==(ids[0],None)
    finally:c.close()


@pytest.mark.parametrize('name',['enfermeria','recepcion','laboratorio','supervisor','archivo','otro.medico'])
def test_roles_and_current_responsible_doctor(flow,name):
    client,login,ids,*_=flow;path=f'/episodes/{ids[0]}/medications'
    assert client.get(path).status_code==401
    response=client.get(path,headers=login(name));assert response.status_code==(200 if name in ['enfermeria','otro.medico'] else 403)
    if response.status_code==200:assert not response.json()['can_edit']
    assert save(flow,name=name,version=read(flow)['version']).status_code==403
    assert read(flow)['total']==0


def test_handoff_lifecycle_version_and_sessions(flow):
    client,login,ids,_,other=flow;original=read(flow)['version']
    c=main.get_connection();c.execute('UPDATE care_slots SET pending_user_id=?,revision=revision+1 WHERE episode_id=?',(other,ids[0]));c.commit();c.close()
    assert save(flow,version=original).status_code==409 and save(flow,name='otro.medico').status_code==403
    assert save(flow).status_code==200
    c=main.get_connection();c.execute('UPDATE care_slots SET user_id=?,pending_user_id=NULL,revision=revision+1 WHERE episode_id=?',(other,ids[0]));c.commit();c.close()
    assert save(flow).status_code==403 and save(flow,name='otro.medico').status_code==200
    assert save(flow,eid=ids[1]).status_code==409
    assert client.post('/auth/logout',headers=login()).status_code==200
    assert client.get(f'/episodes/{ids[0]}/medications',headers=login()).status_code==401


def test_missing_preconditions_owner_and_invalid_episode(flow):
    client,login,ids,*_=flow;path=f'/episodes/{ids[0]}/medications';headers=login()
    assert client.patch(path,headers=headers,json=body()).status_code==428
    assert client.patch(path,headers={**headers,'Idempotency-Key':uuid4().hex},json=body()).status_code==428
    c=main.get_connection();c.execute('UPDATE care_slots SET user_id=NULL WHERE episode_id=?',(ids[0],));c.commit();c.close()
    assert save(flow).status_code==403
    assert client.get('/episodes/999/medications',headers=headers).status_code==404


@pytest.mark.parametrize('patch',[{'status':'NONE_KNOWN'},{'items':[]},{'items':[{'name':'  '}]},{'items':[{'name':'x'*201}]},{'items':[{'name':'Ficticio','amount':'x'*101}]},{'items':[{'name':'Ficticio','frequency':'x'*101}]},{'items':[{'name':'Ficticio','note':'x'*1001}]},{'items':[{'name':'Ficticio'}]*51},{'items':[{'name':'Ficticio','dose':4}]},{'status':'NONE_REPORTED'},{'source':' '},{'reason':' '},{'username':'otro.medico'}])
def test_rejects_incompatible_states_oversized_rows_and_spoofing(flow,patch):
    assert save(flow,body()|patch).status_code==422 and read(flow)['total']==0


def test_unknown_amount_and_frequency_normalization_and_all_states(flow):
    data=body();data['items']=[dict(name='  Nombre ficticio  ',amount='  ',frequency=' ',note='')]
    assert save(flow,data).status_code==200
    assert read(flow)['profile']['items']==[dict(name='Nombre ficticio',amount='',frequency='',note='')]
    for status in ['NONE_REPORTED','UNKNOWN']:
        assert save(flow,dict(status=status,items=[],source='Paciente ficticio',reason='Cambio ficticio')).status_code==200
        assert read(flow)['profile']['status']==status
    assert read(flow)['total']==3


@pytest.mark.parametrize('suffix',['?limit=0','?limit=51','?offset=-1','?offset=2147483648'])
def test_history_bounds(flow,suffix):
    client,login,ids,*_=flow
    assert client.get(f'/episodes/{ids[0]}/medications'+suffix,headers=login()).status_code==422


def test_history_pages_stale_versions_and_independence(flow):
    client,login,ids,*_=flow;old=read(flow)['version']
    allergy=client.get(f'/episodes/{ids[0]}/allergies',headers=login()).json()['version']
    background=client.get(f'/episodes/{ids[0]}/background/MEDICAL',headers=login()).json()['version']
    assert save(flow,version=allergy).status_code==409
    for _ in range(3):assert save(flow).status_code==200
    assert save(flow,version=old).status_code==409
    assert len(read(flow,suffix='?limit=2')['history'])==2 and len(read(flow,suffix='?limit=2&offset=2')['history'])==1
    assert client.get(f'/episodes/{ids[0]}/allergies',headers=login()).json()['version']==allergy
    assert client.get(f'/episodes/{ids[0]}/background/MEDICAL',headers=login()).json()['version']==background


def test_real_concurrency_allows_one_writer(flow):
    client,login,ids,*_=flow;headers=login();version=read(flow)['version'];barrier=Barrier(2)
    def attempt(_):
        barrier.wait();return client.patch(f'/episodes/{ids[0]}/medications',headers={**headers,'If-Match':version,'Idempotency-Key':uuid4().hex},json=body()).status_code
    with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(attempt,[0,1]))
    assert sorted(statuses)==[200,409] and read(flow)['total']==1


def test_failed_audit_rolls_back_profile_event_and_receipt(flow):
    c=main.get_connection();c.execute("CREATE TRIGGER fail_medications BEFORE INSERT ON patient_medication_changes BEGIN SELECT RAISE(ABORT,'Fictitious failure'); END");c.commit();c.close()
    with pytest.raises(sqlite3.IntegrityError,match='Fictitious failure'):save(flow)
    assert read(flow)['total']==0 and read(flow)['profile']['revision']==0
    c=main.get_connection()
    try:
        assert c.execute('SELECT COUNT(*) FROM write_receipts').fetchone()[0]==0
        assert c.execute("SELECT COUNT(*) FROM events WHERE type='PATIENT_MEDICATIONS_UPDATED'").fetchone()[0]==0
    finally:c.close()


def test_migration_preserves_profile_history_and_read_is_read_only(flow,monkeypatch):
    assert save(flow).status_code==200
    before=read(flow);c=main.get_connection();migrate_medications(c);migrate_medications(c);c.close()
    assert read(flow)==before
    original=main.get_connection
    def readonly():
        c=original();c.execute('PRAGMA query_only=ON');return c
    monkeypatch.setattr(main,'get_connection',readonly)
    assert read(flow)==before
