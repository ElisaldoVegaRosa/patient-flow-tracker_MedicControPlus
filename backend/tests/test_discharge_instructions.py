import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sqlite3
from uuid import uuid4

import pytest

from app import main
from app import discharge_instructions as instructions
from test_patient_allergies import flow  # noqa: F401


BODY = dict(care_instructions='Cuidados ficticios, sin valor clinico',
            followup_instructions='Seguimiento ficticio en el centro',
            return_instructions='Regreso ficticio segun indicacion medica')


def read(flow, name='medico', eid=None):
    client, login, ids, *_ = flow
    return client.get(f'/episodes/{eid or ids[0]}/discharge-instructions', headers=login(name))


def save(flow, body=None, name='medico', version=None, key=None, eid=None):
    client, login, ids, *_ = flow
    return client.post(f'/episodes/{eid or ids[0]}/discharge-instructions',
        headers={**login(name), 'If-Match': version or read(flow, name, eid).json()['version'],
                 'Idempotency-Key': key or uuid4().hex}, json=BODY if body is None else body)


def sql(statement, args=()):
    connection = main.get_connection()
    try:
        rows = connection.execute(statement, args).fetchall()
        connection.commit()
        return rows
    finally:
        connection.close()


def test_private_version_chain_and_replay(flow):
    assert read(flow).json()['current'] is None
    version = read(flow).json()['version']
    key = uuid4().hex
    response = save(flow, version=version, key=key)
    assert response.status_code == 201, response.text
    assert save(flow, version=version, key=key).status_code == 201
    data = read(flow).json()
    assert len(data['history']) == 1 and data['identity_matches']
    assert save(flow, {**BODY, 'care_instructions': 'Correccion ficticia'}).status_code == 422
    assert save(flow, {**BODY, 'care_instructions': 'Correccion ficticia', 'reason': 'Motivo ficticio'}).status_code == 201
    data = read(flow).json()
    assert len(data['history']) == 2
    assert data['current']['previous_id'] == data['history'][1]['id']
    assert data['history'][1]['care_instructions'] == BODY['care_instructions']
    for table in ('events', 'write_receipts'):
        rows = sql(f'SELECT * FROM {table}')
        assert BODY['care_instructions'] not in json.dumps([dict(row) for row in rows])


@pytest.mark.parametrize('role', ['enfermeria', 'supervisor', 'recepcion', 'laboratorio', 'archivo', 'otro.medico'])
def test_only_confirmed_doctor_writes(flow, role):
    client, login, ids, *_ = flow
    response = client.post(f'/episodes/{ids[0]}/discharge-instructions',
                          headers={**login(role), 'Idempotency-Key': uuid4().hex}, json=BODY)
    assert response.status_code == 403
    assert sql('SELECT COUNT(*) FROM discharge_instruction_versions')[0][0] == 0


@pytest.mark.parametrize('name,status', [('medico', 200), ('enfermeria', 200), ('supervisor', 200),
                                       ('recepcion', 403), ('laboratorio', 403), ('archivo', 403)])
def test_read_permissions(flow, name, status):
    assert read(flow, name).status_code == status
    assert flow[0].get(f'/episodes/{flow[2][0]}/discharge-instructions').status_code == 401


def test_version_covers_identity_owner_and_lifecycle(flow):
    eid = flow[2][0]
    old = read(flow).json()['version']
    sql('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=(SELECT patient_id FROM episodes WHERE id=?)', (eid,))
    assert save(flow, version=old).status_code == 409
    old = read(flow).json()['version']
    sql("UPDATE care_slots SET revision=revision+1 WHERE episode_id=? AND discipline='DOCTOR'", (eid,))
    assert save(flow, version=old).status_code == 409
    old = read(flow).json()['version']
    sql("UPDATE episodes SET status='CLOSED',closed_at='2026-12-01T12:00:00+00:00' WHERE id=?", (eid,))
    assert save(flow, version=old).status_code == 409
    assert save(flow).status_code == 422
    assert save(flow, {**BODY, 'reason': 'Documento posterior al alta ficticia'}).status_code == 201
    assert read(flow).json()['current']['after_discharge']


def test_binding_preserves_original_after_correction_and_reopen(flow):
    eid = flow[2][0]
    assert save(flow).status_code == 201
    original = read(flow).json()['current']['id']
    connection = main.get_connection()
    try:
        connection.execute('BEGIN IMMEDIATE')
        connection.execute("UPDATE episodes SET status='CLOSED' WHERE id=?", (eid,))
        event = main.add_event(connection, eid, 'DISCHARGE', 'medico', 'Alta ficticia')
        instructions.bind_discharge(connection, eid, event)
        connection.commit()
    finally:
        connection.close()
    assert save(flow, {**BODY, 'return_instructions': 'Regreso rectificado ficticio', 'reason': 'Rectificacion ficticia'}).status_code == 201
    assert read(flow).json()['issue']['version_id'] == original
    sql("INSERT INTO events(episode_id,type,username,note,created_at) VALUES (?,'EPISODE_REOPENED','medico','Reapertura ficticia','2026-12-02T00:00:00+00:00')", (eid,))
    sql("UPDATE episodes SET status='ACTIVE',closed_at=NULL WHERE id=?", (eid,))
    data = read(flow).json()
    assert data['current'] is None and data['issue'] is None and len(data['history']) == 2


def test_identity_change_cannot_issue_stale_patient_snapshot(flow):
    assert save(flow).status_code == 201
    eid = flow[2][0]
    sql('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=(SELECT patient_id FROM episodes WHERE id=?)', (eid,))
    connection = main.get_connection()
    try:
        event = main.add_event(connection, eid, 'DISCHARGE', 'medico', 'Alta ficticia sin documento vigente')
        instructions.bind_discharge(connection, eid, event)
        assert connection.execute('SELECT version_id FROM discharge_instruction_issues WHERE discharge_event_id=?', (event,)).fetchone()[0] is None
        connection.rollback()
    finally:
        connection.close()
    assert save(flow, {**BODY, 'reason': 'Identidad ficticia revisada'}).status_code == 201
    assert read(flow).json()['identity_matches']


@pytest.mark.parametrize('field,value', [('care_instructions', ''), ('followup_instructions', '   '),
                                        ('return_instructions', 'x' * 2001)])
def test_invalid_content_does_not_write(flow, field, value):
    assert save(flow, {**BODY, field: value}).status_code == 422
    assert read(flow).json()['history'] == []


def test_missing_version_and_key(flow):
    client, login, ids, *_ = flow
    path = f'/episodes/{ids[0]}/discharge-instructions'
    assert client.post(path, headers=login(), json=BODY).status_code == 428
    assert client.post(path, headers={**login(), 'Idempotency-Key': uuid4().hex}, json=BODY).status_code == 428


def test_two_simultaneous_saves_keep_one_version(flow):
    version = read(flow).json()['version']
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: save(flow, version=version).status_code, range(2)))
    assert sorted(results) == [201, 409]
    assert len(read(flow).json()['history']) == 1


def test_discharge_route_binds_once_and_replays_without_new_document(flow):
    client, login, ids, *_ = flow
    assert save(flow).status_code == 201
    value = read(flow).json()['current']['id']
    episode = client.get(f'/episodes/{ids[0]}', headers=login()).json()
    headers = {**login(), 'If-Match': episode['clinical_version'], 'Idempotency-Key': uuid4().hex}
    response = client.post(f'/episodes/{ids[0]}/discharge', headers=headers, json={'note': 'Alta ficticia'})
    assert response.status_code == 200, response.text
    replay = client.post(f'/episodes/{ids[0]}/discharge', headers=headers, json={'note': 'Alta ficticia'})
    assert replay.status_code == 200
    data = read(flow).json()
    assert data['issue']['version_id'] == value
    assert sql('SELECT COUNT(*) FROM discharge_instruction_issues')[0][0] == 1


def test_optional_and_legacy_closed_episode_have_no_invented_document(flow):
    assert read(flow, eid=flow[2][1]).json()['current'] is None
    assert save(flow, eid=flow[2][1], body={**BODY, 'reason': 'Registro tardio ficticio'}).status_code == 201
    assert read(flow, eid=flow[2][1]).json()['issue'] is None


def test_identity_change_does_not_block_optional_discharge_or_issue_stale_document(flow):
    client, login, ids, *_ = flow
    assert save(flow).status_code == 201
    sql('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=1')
    episode = client.get(f'/episodes/{ids[0]}', headers=login()).json()
    response = client.post(f'/episodes/{ids[0]}/discharge',
        headers={**login(), 'If-Match': episode['clinical_version'], 'Idempotency-Key': uuid4().hex},
        json={'note': 'Alta ficticia'})
    assert response.status_code == 200
    assert sql('SELECT status FROM episodes WHERE id=?', (ids[0],))[0][0] == 'CLOSED'
    assert sql("SELECT COUNT(*) FROM events WHERE type='DISCHARGE'")[0][0] == 1
    assert sql('SELECT version_id FROM discharge_instruction_issues')[0][0] is None


def test_revoked_session_cannot_replay_saved_instructions(flow):
    key = uuid4().hex
    version = read(flow).json()['version']
    assert save(flow, key=key, version=version).status_code == 201
    flow[0].post('/auth/logout', headers=flow[1]())
    response = save(flow, key=key, version=version)
    assert response.status_code == 401
    assert sql('SELECT COUNT(*) FROM discharge_instruction_versions')[0][0] == 1


def test_migration_matches_documented_sql_is_repeatable_and_preserves_rows():
    schema = Path('backend/migrations/022_discharge_instructions.sql').read_text(encoding='utf-8')
    assert instructions.SCHEMA.strip() in schema
    connection = sqlite3.connect(':memory:')
    try:
        connection.executescript('CREATE TABLE episodes(id INTEGER PRIMARY KEY); CREATE TABLE users(username TEXT PRIMARY KEY); CREATE TABLE events(id INTEGER PRIMARY KEY); INSERT INTO episodes VALUES(1);')
        instructions.migrate(connection)
        instructions.migrate(connection)
        assert connection.execute('SELECT id FROM episodes').fetchall() == [(1,)]
        assert connection.execute('SELECT COUNT(*) FROM discharge_instruction_versions').fetchone()[0] == 0
        assert connection.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        assert connection.execute('PRAGMA foreign_key_check').fetchall() == []
    finally:
        connection.close()
