"""Medication doses remain accountable across owners, retries and discharge."""
import json
from datetime import datetime, timedelta, timezone
from uuid import uuid4
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from app import main
from test_patient_allergies import flow  # noqa: F401
from test_general_task_completion import orders  # noqa: F401


def rows(sql, args=()):
    c = main.get_connection()
    try:
        result = [dict(r) for r in c.execute(sql, args)]; c.commit(); return result
    finally:
        c.close()


def episode(context, eid=None):
    client, login, ids, *_ = context
    return client.get(f'/episodes/{eid or ids[0]}', headers=login()).json()


def create(context, count=1, actor='medico', body=None, eid=None, version=None, key=None):
    client, login, ids, *_ = context; eid = eid or ids[0]
    payload = dict(medication='Medicamento ficticio sin uso clinico', dose='Dosis ficticia indicada', route='Via ficticia',
                   first_due_at=(datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(), dose_count=count,
                   interval_minutes=120 if count > 1 else None, reason='Indicacion ficticia para verificar seguimiento')
    return client.post(f'/episodes/{eid}/medication-orders', json=body or payload,
        headers={**login(actor), 'If-Match': version if version is not None else episode(context,eid)['medication_orders']['version'], 'Idempotency-Key': key or uuid4().hex})


def action(context, dose, name, actor='enfermeria', data=None, key=None, version=None):
    client, login, *_ = context
    payload = data or dict(actual_at=datetime.now(timezone.utc).isoformat(), reason='Registro ficticio de comprobacion',
                           **({'confirmed': True} if name == 'administer' else {}))
    return client.post(f"/medication-doses/{dose['task_id']}/{name}", json=payload,
        headers={**login(actor),'If-Match': version if version is not None else dose['version'],'Idempotency-Key':key or uuid4().hex})


def test_repeated_doses_are_independent_and_replay_is_safe(orders):
    key = uuid4().hex
    first = create(orders, 3, key=key); assert first.status_code == 201, first.text
    order = first.json()['medication_orders']['orders'][0]
    assert len(order['doses']) == 3
    assert [d['position'] for d in order['doses']] == [1, 2, 3]
    assert datetime.fromisoformat(order['doses'][1]['due_at']) - datetime.fromisoformat(order['doses'][0]['due_at']) == timedelta(hours=2)
    dose = order['doses'][0]; request_key = uuid4().hex
    body = dict(actual_at=datetime.now(timezone.utc).isoformat(), reason='Administracion ficticia comprobada', confirmed=True)
    result = action(orders, dose, 'administer', data=body, key=request_key)
    assert result.status_code == 200, result.text
    assert action(orders, dose, 'administer', data=body, key=request_key).status_code == 200
    data = result.json()['medication_orders']; updated = data['orders'][0]
    assert [d['state'] for d in updated['doses']] == ['ADMINISTERED', 'PENDING', 'PENDING']
    assert data['pending'] == 2 and updated['doses'][0]['recorded_by'] == 'enfermeria'
    assert updated['doses'][1]['version'] == order['doses'][1]['version']
    assert len(rows("SELECT * FROM medication_changes WHERE action='ADMINISTERED'")) == 1
    assert len(rows("SELECT * FROM events WHERE type='MEDICATION_ADMINISTERED'")) == 1


def test_not_administered_requires_medical_resolution_and_preserves_attempt(orders):
    result = create(orders); dose = result.json()['medication_orders']['orders'][0]['doses'][0]
    result = action(orders, dose, 'not-administered'); assert result.status_code == 200, result.text
    data = result.json()['medication_orders']; dose = data['orders'][0]['doses'][0]
    assert data['pending'] == data['review_required'] == 1
    assert dose['state'] == 'REVIEW_REQUIRED' and dose['task_status'] == 'PENDING'
    assert action(orders, dose, 'administer').status_code == 409
    rescheduled = action(orders, dose, 'reschedule', actor='medico', data={
        'due_at': datetime.now(timezone.utc).isoformat(), 'reason': 'Resolver intento ficticio y volver a programar'})
    assert rescheduled.status_code == 200, rescheduled.text
    next_dose = rescheduled.json()['medication_orders']['orders'][0]['doses'][0]
    assert next_dose['state'] == 'PENDING' and next_dose['actual_at'] is None
    assert action(orders, next_dose, 'administer').status_code == 200
    audit = rows("SELECT * FROM medication_changes WHERE action='NOT_ADMINISTERED'")[0]
    assert json.loads(audit['new_value'])['state'] == 'REVIEW_REQUIRED'
    assert json.loads(audit['new_value'])['note'] == 'Registro ficticio de comprobacion'


@pytest.mark.parametrize('actor', ['recepcion', 'supervisor', 'enfermeria', 'laboratorio', 'otro.medico'])
def test_only_current_doctor_can_indicate(orders, actor):
    assert create(orders, actor=actor).status_code == 403
    assert not rows('SELECT * FROM medication_orders')


@pytest.mark.parametrize('actor', ['recepcion', 'supervisor', 'medico', 'laboratorio', 'otra.enfermeria'])
def test_only_current_nurse_can_record(orders, actor):
    dose = create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    assert action(orders, dose, 'administer', actor=actor).status_code == 403
    assert episode(orders)['medication_orders']['pending'] == 1


def test_missing_versions_keys_and_invalid_fields_do_not_write(orders):
    assert create(orders, version='').status_code == 428
    assert create(orders, version='"old"').status_code == 409
    client, login, ids, *_ = orders
    body = dict(medication=' ',dose='Dosis ficticia',route='Via ficticia',first_due_at=datetime.now(timezone.utc).isoformat(),reason='Prueba ficticia')
    headers={**login(),'If-Match':episode(orders)['medication_orders']['version'],'Idempotency-Key':uuid4().hex}
    assert client.post(f'/episodes/{ids[0]}/medication-orders',json=body,headers=headers).status_code==422
    assert client.post(f'/episodes/{ids[0]}/medication-orders',json={**body,'medication':'Ficticio'},headers=login()).status_code==428
    assert create(orders,body={**body,'medication':'Ficticio','dose_count':2}).status_code==422
    assert create(orders,body={**body,'medication':'Ficticio','first_due_at':'2026-12-22T12:00:00'}).status_code==422
    assert not rows('SELECT * FROM medication_orders')


def test_future_real_time_or_unconfirmed_administration_is_rejected(orders):
    dose = create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    body = dict(actual_at=(datetime.now(timezone.utc)+timedelta(days=1)).isoformat(),reason='Prueba ficticia',confirmed=True)
    assert action(orders,dose,'administer',data=body).status_code==422
    assert action(orders,dose,'administer',data={**body,'confirmed':False}).status_code==422
    assert not rows("SELECT * FROM medication_changes WHERE action='ADMINISTERED'")


def test_accepted_handoffs_and_identity_changes_invalidate_versions(orders):
    result=create(orders);dose=result.json()['medication_orders']['orders'][0]['doses'][0]
    client,login,ids,*_=orders;other=rows("SELECT id FROM users WHERE username='otra.enfermeria'")[0]['id']
    rows("UPDATE care_slots SET pending_user_id=?,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(other,ids[0]))
    assert action(orders,dose,'administer',actor='otra.enfermeria').status_code==403
    assert action(orders,dose,'administer').status_code==409
    current=episode(orders)['medication_orders']['orders'][0]['doses'][0]
    rows("UPDATE care_slots SET user_id=?,pending_user_id=NULL,revision=revision+1 WHERE episode_id=? AND discipline='NURSE'",(other,ids[0]))
    assert action(orders,current,'administer').status_code==403
    assert action(orders,current,'administer',actor='otra.enfermeria').status_code==409
    current=episode(orders)['medication_orders']['orders'][0]['doses'][0]
    assert action(orders,current,'administer',actor='otra.enfermeria').status_code==200


def test_pending_doses_block_discharge_and_stop_preserves_given_dose(orders):
    client,login,ids,*_=orders
    result=create(orders,3);order=result.json()['medication_orders']['orders'][0]
    result=action(orders,order['doses'][0],'administer');assert result.status_code==200
    current=result.json();response=client.post(f'/episodes/{ids[0]}/discharge',json={'note':'Alta ficticia'},headers={**login(),'If-Match':current['clinical_version']})
    assert response.status_code==409 and 'dosis' in response.text
    order=current['medication_orders']['orders'][0]
    stopped=client.post(f"/medication-orders/{order['id']}/stop",json={'reason':'Finalizar indicacion ficticia pendiente'},headers={**login(),'If-Match':order['version'],'Idempotency-Key':uuid4().hex})
    assert stopped.status_code==200,stopped.text
    data=stopped.json();assert [d['state'] for d in data['medication_orders']['orders'][0]['doses']]==['ADMINISTERED','CANCELLED','CANCELLED']
    response=client.post(f'/episodes/{ids[0]}/discharge',json={'note':'Alta ficticia'},headers={**login(),'If-Match':data['clinical_version']})
    assert response.status_code==200,response.text


def test_general_task_routes_cannot_bypass_dose_workflow(orders):
    from app.general_tasks import contexts,version,management_version
    client,login,ids,*_=orders;dose=create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    c=main.get_connection()
    try:item=next(x for x in contexts(c,ids[0]) if x['id']==dose['task_id'])
    finally:c.close()
    response=client.patch(f"/tasks/{dose['task_id']}/complete",json={'result':'Intento generico ficticio'},headers={**login('enfermeria'),'If-Match':version(item),'Idempotency-Key':uuid4().hex})
    assert response.status_code==409 and 'Indicaciones' in response.text
    response=client.patch(f"/tasks/{dose['task_id']}/cancel",json={'reason':'Intento generico ficticio'},headers={**login(),'If-Match':management_version(item,'cancel'),'Idempotency-Key':uuid4().hex})
    assert response.status_code==409 and 'Indicaciones' in response.text
    assert episode(orders)['medication_orders']['pending']==1


def test_only_author_can_correct_note_without_changing_administration(orders):
    dose=create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    result=action(orders,dose,'administer');dose=result.json()['medication_orders']['orders'][0]['doses'][0]
    body={'value':'Nota ficticia rectificada','reason':'Corregir texto ficticio conservando realizacion'}
    assert action(orders,dose,'note',actor='otra.enfermeria',data=body).status_code==403
    result=action(orders,dose,'note',data=body);assert result.status_code==200,result.text
    corrected=result.json()['medication_orders']['orders'][0]['doses'][0]
    assert corrected['actual_at']==dose['actual_at'] and corrected['recorded_at']==dose['recorded_at']
    assert corrected['state']=='ADMINISTERED' and corrected['note']==body['value']
    assert json.loads(rows("SELECT * FROM medication_changes WHERE action='ADMINISTERED'")[0]['new_value'])['note']==dose['note']


def test_audit_failure_rolls_back_all_writes(orders):
    rows("CREATE TRIGGER fail_medication_audit BEFORE INSERT ON medication_changes BEGIN SELECT RAISE(ABORT,'medication audit failure'); END")
    with pytest.raises(Exception,match='medication audit failure'):create(orders,3)
    assert not rows('SELECT * FROM medication_orders') and not rows('SELECT * FROM medication_doses')
    assert not rows("SELECT * FROM tasks WHERE title LIKE 'Medicamento ficticio%'")


def test_same_key_concurrent_creation_and_conflicting_administration(orders):
    client,login,ids,*_=orders;version=episode(orders)['medication_orders']['version']
    body=dict(medication='Ficticio concurrente',dose='Dosis ficticia',route='Via ficticia',first_due_at=datetime.now(timezone.utc).isoformat(),reason='Comprobar una sola indicacion ficticia')
    headers={**login(),'If-Match':version,'Idempotency-Key':uuid4().hex};barrier=Barrier(2)
    def send():barrier.wait(timeout=10);return client.post(f'/episodes/{ids[0]}/medication-orders',json=body,headers=headers)
    with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(lambda _:send(),range(2)))
    assert [r.status_code for r in results]==[201,201]
    assert len(rows('SELECT * FROM medication_orders'))==1
    dose=results[0].json()['medication_orders']['orders'][0]['doses'][0]
    nurse_headers=login('enfermeria');barrier=Barrier(2)
    body=dict(actual_at=datetime.now(timezone.utc).isoformat(),reason='Una sola administracion ficticia',confirmed=True)
    def administer():
        headers={**nurse_headers,'If-Match':dose['version'],'Idempotency-Key':uuid4().hex}
        barrier.wait(timeout=10)
        return client.post(f"/medication-doses/{dose['task_id']}/administer",json=body,headers=headers)
    with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(lambda _:administer(),range(2)))
    assert sorted(r.status_code for r in results)==[200,409]
    assert len(rows("SELECT * FROM medication_changes WHERE action='ADMINISTERED'"))==1


def test_allergy_versions_are_checked_without_exposing_private_profiles(orders):
    from test_patient_allergies import save
    before=episode(orders)
    response=save(orders);assert response.status_code==200
    assert create(orders,version=before['medication_orders']['version']).status_code==409
    client,login,ids,*_=orders
    for actor in ('recepcion','supervisor','laboratorio','archivo'):
        response=client.get(f'/episodes/{ids[0]}',headers=login(actor));assert response.status_code==200
        current=response.json()['medication_orders']
        assert set(current['context'])=={'doctor','nurse'}
        assert 'Reaccion ficticia informada a penicilina' not in json.dumps(current)


@pytest.mark.parametrize('status',['CLOSED','ANNULLED'])
def test_closed_or_annulled_episode_is_read_only(orders,status):
    client,login,ids,*_=orders;result=create(orders);dose=result.json()['medication_orders']['orders'][0]['doses'][0]
    rows('UPDATE episodes SET status=? WHERE id=?',(status,ids[0]))
    assert create(orders).status_code==409
    assert action(orders,dose,'administer').status_code==409
    assert action(orders,dose,'not-administered').status_code==409
    assert action(orders,dose,'cancel',actor='medico',data={'reason':'Prueba ficticia'}).status_code==409
    assert episode(orders)['medication_orders']['pending']==1


def test_history_roles_pagination_and_no_anonymous_writes(orders):
    client,login,ids,*_=orders;result=create(orders,2)
    dose=result.json()['medication_orders']['orders'][0]['doses'][0]
    assert action(orders,dose,'not-administered').status_code==200
    for actor in ('medico','enfermeria','supervisor'):
        response=client.get(f'/episodes/{ids[0]}/medication-history?limit=1',headers=login(actor))
        assert response.status_code==200 and response.json()['total']==2 and len(response.json()['changes'])==1
    for actor in ('recepcion','archivo','laboratorio'):
        assert client.get(f'/episodes/{ids[0]}/medication-history',headers=login(actor)).status_code==403
    assert client.get(f'/episodes/{ids[0]}/medication-history?limit=0',headers=login()).status_code==422
    assert client.post(f"/medication-doses/{dose['task_id']}/administer",json={'actual_at':datetime.now(timezone.utc).isoformat(),'reason':'Ficticio','confirmed':True}).status_code==401


@pytest.mark.parametrize('identifier',['+{id}','{id}.0'])
def test_alternate_identifier_cannot_bypass_dose_version(orders,identifier):
    client,login,*_=orders;dose=create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    path='/medication-doses/'+identifier.format(id=dose['task_id'])+'/administer'
    response=client.post(path,json={'actual_at':datetime.now(timezone.utc).isoformat(),'reason':'Ficticio','confirmed':True},headers={**login('enfermeria'),'If-Match':'"old"','Idempotency-Key':uuid4().hex})
    assert response.status_code==409 and response.json()['detail']['code']=='version_conflict'


def test_recorded_actual_time_and_confirmation_have_strict_validation(orders):
    client,login,*_=orders;dose=create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    body={'actual_at':'2020-01-01T10:00:00Z','reason':'Prueba ficticia','confirmed':True}
    assert action(orders,dose,'administer',data=body).status_code==422
    for value in (1,'true',False):
        assert action(orders,dose,'administer',data={**body,'actual_at':datetime.now(timezone.utc).isoformat(),'confirmed':value}).status_code==422
    assert client.post('/medication-doses/9223372036854775808/administer',json=body,headers=login('enfermeria')).status_code==422


def test_medication_delays_start_at_scheduled_or_recorded_time(orders):
    from app.operational_delays import read
    client,login,ids,*_=orders;dose=create(orders).json()['medication_orders']['orders'][0]['doses'][0]
    rows("UPDATE tasks SET created_at='2020-01-01T00:00:00+00:00' WHERE id=?",(dose['task_id'],))
    c=main.get_connection()
    try:
        data=read(c,datetime.now(timezone.utc).isoformat(),'supervisor')
        assert next(p for p in data['patients'] if p['episode_id']==ids[0])['medications']==[]
        main.evaluate_time_rules(c);c.commit()
        assert c.execute("SELECT 1 FROM alerts WHERE episode_id=? AND reason='Tarea pendiente con tiempo excedido'",(ids[0],)).fetchone() is None
    finally:c.close()
    # The original dose version is independent of the task's general clock.
    assert action(orders,dose,'not-administered').status_code==200
    data=client.get('/operations/delays',headers=login('supervisor')).json()
    pending=next(p for p in data['patients'] if p['episode_id']==ids[0])['medications']
    assert len(pending)==1 and pending[0]['stage']=='MEDICATION_REVIEW'


@pytest.mark.parametrize('missing',['medication_orders','medication_doses','medication_changes'])
def test_backup_rejects_incomplete_medication_family(orders,tmp_path,missing):
    from scripts.demo_db_backup import BackupError,create_backup
    c=main.get_connection()
    try:c.execute('PRAGMA foreign_keys=OFF');c.execute('DROP TABLE '+missing);c.commit()
    finally:c.close()
    with pytest.raises(BackupError,match=missing):create_backup(main.DATABASE_PATH,tmp_path/'incomplete.sqlite3')


def test_backup_restore_preserves_medication_records_and_migration(orders,tmp_path):
    from scripts.demo_db_backup import create_backup,restore_backup,verify_backup
    from app.medication_orders import migrate
    import sqlite3
    result=create(orders,2);dose=result.json()['medication_orders']['orders'][0]['doses'][0]
    assert action(orders,dose,'not-administered').status_code==200
    before={name:rows('SELECT * FROM '+name+' ORDER BY 1') for name in ('medication_orders','medication_doses','medication_changes','tasks')}
    backup=create_backup(main.DATABASE_PATH,tmp_path/'backup.sqlite3');copy=restore_backup(backup,tmp_path/'restored.sqlite3');verify_backup(backup,require_checksum=True)
    c=sqlite3.connect(copy);c.row_factory=sqlite3.Row
    try:
        migrate(c);migrate(c)
        for name,data in before.items():assert [dict(row) for row in c.execute('SELECT * FROM '+name+' ORDER BY 1')]==data
        assert not c.execute('PRAGMA foreign_key_check').fetchall()
    finally:c.close()


def test_stop_keeps_prior_individual_cancellation_reason(orders):
    client,login,*_=orders;result=create(orders,3);order=result.json()['medication_orders']['orders'][0]
    result=action(orders,order['doses'][0],'cancel',actor='medico',data={'reason':'Primer motivo individual ficticio'})
    assert result.status_code==200,result.text
    order=result.json()['medication_orders']['orders'][0]
    result=client.post(f"/medication-orders/{order['id']}/stop",json={'reason':'Segundo motivo general ficticio'},headers={**login(),'If-Match':order['version'],'Idempotency-Key':uuid4().hex})
    assert result.status_code==200,result.text
    doses=result.json()['medication_orders']['orders'][0]['doses']
    assert doses[0]['resolution']['reason']=='Primer motivo individual ficticio'
    assert doses[1]['resolution']['reason']==doses[2]['resolution']['reason']=='Segundo motivo general ficticio'


def test_programming_before_arrival_and_utc_overflow_are_rejected(orders):
    body={'medication':'Ficticio','dose':'Dosis ficticia','route':'Via ficticia','reason':'Prueba de horario ficticio','first_due_at':'2020-01-01T00:00:00Z'}
    assert create(orders,body=body).status_code==422
    assert create(orders,body={**body,'first_due_at':'9999-12-31T23:59:00-04:00'}).status_code==422
    assert not rows('SELECT * FROM medication_orders')
