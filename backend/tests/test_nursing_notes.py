"""Nursing text stays private and accountable across handovers and retries."""
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import pytest

from app import main
from test_patient_allergies import flow  # noqa: F401


@pytest.fixture
def notes(flow):
    client, login, ids, *_ = flow
    c = main.get_connection()
    try:
        c.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at,display_name) SELECT 'otra.enfermeria',password_hash,password_salt,'NURSE',1,created_at,'Otra enfermeria ficticia' FROM users WHERE username='enfermeria'")
        c.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at) SELECT 'admision',password_hash,password_salt,'ADMISSION',1,created_at FROM users WHERE username='enfermeria'")
        nurse = c.execute("SELECT id FROM users WHERE username='enfermeria'").fetchone()[0]
        for eid in ids:
            c.execute("INSERT INTO care_slots(episode_id,discipline,user_id) VALUES (?,'NURSE',?)", (eid, nurse))
        c.commit()
    finally:
        c.close()
    return flow


def sql(statement, args=()):
    c = main.get_connection()
    try:
        rows = [dict(r) for r in c.execute(statement, args)]
        c.commit()
        return rows
    finally:
        c.close()


def read(notes, eid=None, actor='enfermeria', suffix=''):
    client, login, ids, *_ = notes
    return client.get(f'/episodes/{eid or ids[0]}/nursing-notes{suffix}', headers=login(actor))


def create(notes, *, eid=None, actor='enfermeria', version=None, key=None, note='Texto privado ficticio ORIGINAL-ENF'):
    client, login, ids, *_ = notes
    eid = eid or ids[0]
    return client.post(f'/episodes/{eid}/nursing-notes', json={'note': note}, headers={**login(actor),
        'If-Match': version if version is not None else read(notes, eid).json()['version'],
        'Idempotency-Key': key or uuid4().hex})


def correct(notes, item, *, actor='enfermeria', version=None, key=None, value='Texto rectificado PRIVADO-ENF', reason='Motivo privado MOTIVO-ENF'):
    client, login, *_ = notes
    return client.patch(f"/nursing-notes/{item['id']}", json={'value': value, 'reason': reason}, headers={**login(actor),
        'If-Match': version if version is not None else item['version'], 'Idempotency-Key': key or uuid4().hex})


def test_empty_read_does_not_create_clinical_rows(notes):
    data = read(notes).json()
    assert data['items'] == [] and data['total'] == 0 and data['can_create']
    assert data['owner']['username'] == 'enfermeria'
    assert sql('SELECT * FROM nursing_notes') == []
    assert sql('SELECT * FROM nursing_note_changes') == []


def test_creation_and_replay_keep_one_original_and_private_receipt(notes):
    client, login, ids, *_ = notes
    version = read(notes).json()['version']; key = uuid4().hex
    result = create(notes, version=version, key=key)
    assert result.status_code == 201, result.text
    assert result.json()['nursing_note_count'] == 1
    assert 'ORIGINAL-ENF' not in result.text
    assert create(notes, version=version, key=key).status_code == 201
    assert len(sql('SELECT * FROM nursing_notes')) == 1
    assert len(sql("SELECT * FROM events WHERE type='NURSING_NOTE_CREATED'")) == 1
    receipt = client.get('/write-result', headers={**login('enfermeria'), 'Idempotency-Key': key})
    assert receipt.json()['status'] == 'confirmed' and 'ORIGINAL-ENF' not in receipt.text
    assert 'ORIGINAL-ENF' not in client.get(f'/episodes/{ids[0]}', headers=login('recepcion')).text
    item = read(notes).json()['items'][0]
    assert item['note'] == item['current_note'] and item['can_rectify'] and item['changes'] == []
    assert item['username'] == 'enfermeria' and item['created_at']


def test_correction_keeps_original_full_chain_and_safe_retries(notes):
    create(notes); original = read(notes).json()['items'][0]; key = uuid4().hex
    result = correct(notes, original, key=key)
    assert result.status_code == 200, result.text
    assert all(marker not in result.text for marker in ['ORIGINAL-ENF', 'PRIVADO-ENF', 'MOTIVO-ENF'])
    assert correct(notes, original, key=key).status_code == 200
    updated = read(notes).json()['items'][0]
    assert updated['note'] == original['note'] and updated['created_at'] == original['created_at']
    assert updated['current_note'] == 'Texto rectificado PRIVADO-ENF'
    assert len(updated['changes']) == 1 and updated['changes'][0]['username'] == 'enfermeria'
    assert updated['changes'][0]['old_value'] == original['note']
    assert correct(notes, updated, value='Segunda rectificacion ficticia').status_code == 200
    final = read(notes).json()['items'][0]
    assert final['changes'][1]['old_value'] == updated['current_note']
    assert sql('SELECT note FROM nursing_notes')[0]['note'] == original['note']


@pytest.mark.parametrize('actor', ['medico', 'enfermeria', 'supervisor'])
def test_clinical_readers_and_closed_episode_consultation(notes, actor):
    create(notes)
    assert read(notes, actor=actor).status_code == 200
    sql("UPDATE episodes SET status='CLOSED' WHERE id=?", (notes[2][0],))
    result = read(notes, actor=actor)
    assert result.status_code == 200 and not result.json()['can_create']
    assert not result.json()['items'][0]['can_rectify']


@pytest.mark.parametrize('actor', ['recepcion', 'laboratorio', 'admision'])
def test_nonclinical_roles_cannot_read_or_write_notes(notes, actor):
    assert read(notes, actor=actor).status_code == 403
    assert create(notes, actor=actor).status_code == 403


@pytest.mark.parametrize('actor', ['medico', 'supervisor', 'otra.enfermeria'])
def test_only_confirmed_nurse_creates_and_only_author_corrects(notes, actor):
    create(notes); item = read(notes).json()['items'][0]
    assert create(notes, actor=actor).status_code == 403
    assert correct(notes, item, actor=actor).status_code == 403
    assert read(notes).json()['total'] == 1


def test_handover_preserves_authorship_and_invalidates_old_creation_draft(notes):
    create(notes); initial = read(notes).json(); item = initial['items'][0]
    sql("UPDATE care_slots SET user_id=(SELECT id FROM users WHERE username='otra.enfermeria'),revision=revision+1 WHERE episode_id=? AND discipline='NURSE'", (notes[2][0],))
    assert create(notes, version=initial['version']).status_code == 403
    assert create(notes, actor='otra.enfermeria', version=initial['version']).status_code == 409
    assert correct(notes, item).status_code == 200  # An author retains correction of her own original.
    assert not read(notes).json()['can_create']
    assert read(notes, actor='otra.enfermeria').json()['can_create']


@pytest.mark.parametrize('status', ['CLOSED', 'ANNULLED'])
def test_closed_or_annulled_episode_rejects_new_writes(notes, status):
    create(notes); before = read(notes).json(); item = before['items'][0]
    sql('UPDATE episodes SET status=? WHERE id=?', (status, notes[2][0]))
    assert create(notes, version=before['version']).status_code == 409
    assert correct(notes, item).status_code == 409
    assert sql('SELECT * FROM nursing_note_changes') == []


def test_identity_change_and_competing_correction_require_review(notes):
    create(notes); initial = read(notes).json(); original = initial['items'][0]
    sql('UPDATE patients SET identity_revision=identity_revision+1 WHERE id=(SELECT patient_id FROM episodes WHERE id=?)', (notes[2][0],))
    assert create(notes, version=initial['version']).status_code == 409
    assert correct(notes, original).status_code == 409
    fresh = read(notes).json()['items'][0]
    assert correct(notes, fresh).status_code == 200
    assert correct(notes, fresh, value='Otra correccion simultanea').status_code == 409


def test_pagination_and_episode_boundaries(notes):
    create(notes, note='Primera nota ficticia'); create(notes, note='Segunda nota ficticia')
    data = read(notes, suffix='?limit=1&offset=1').json()
    assert data['total'] == 2 and data['items'][0]['note'] == 'Primera nota ficticia'
    assert read(notes, notes[2][2]).json()['items'] == []
    assert read(notes, suffix='?limit=0').status_code == 422
    assert read(notes, suffix='?offset=-1').status_code == 422
    assert read(notes, 99999).status_code == 404


def test_required_key_version_and_valid_text(notes):
    client, login, ids, *_ = notes; path = f'/episodes/{ids[0]}/nursing-notes'
    assert client.post(path, json={'note': 'Nota ficticia'}, headers=login('enfermeria')).status_code == 428
    assert create(notes, version='').status_code == 428
    assert create(notes, note='   ').status_code == 422
    assert create(notes, note='x' * 2001).status_code == 422
    create(notes); item = read(notes).json()['items'][0]
    assert correct(notes, item, reason=' ').status_code == 422
    assert correct(notes, item, value=item['current_note']).status_code == 409
    assert correct(notes, {**item, 'id': 99999}).status_code == 404


def test_revoked_session_cannot_replay_a_confirmed_write(notes):
    client, login, *_ = notes; key = uuid4().hex; version = read(notes).json()['version']
    assert create(notes, key=key, version=version).status_code == 201
    client.post('/auth/logout', headers=login('enfermeria'))
    assert create(notes, key=key, version=version).status_code == 401
    assert len(sql('SELECT * FROM nursing_notes')) == 1


def test_handover_away_and_back_and_reopening_invalidate_drafts(notes):
    create(notes); original = read(notes).json(); item = original['items'][0]
    sql("UPDATE care_slots SET revision=revision+2 WHERE episode_id=? AND discipline='NURSE'", (notes[2][0],))
    assert create(notes, version=original['version']).status_code == 409
    sql("INSERT INTO events(episode_id,type,username,created_at,note) VALUES (?,'EPISODE_REOPENED','medico','2026-12-23T12:00:00Z','Reapertura ficticia')", (notes[2][0],))
    assert correct(notes, item).status_code == 409


@pytest.mark.parametrize('assignment', ['missing', 'wrong-role'])
def test_unconfirmed_or_invalid_discipline_cannot_create(notes, assignment):
    if assignment == 'missing':
        sql("UPDATE care_slots SET user_id=NULL WHERE episode_id=? AND discipline='NURSE'", (notes[2][0],))
    else:
        sql("UPDATE care_slots SET user_id=(SELECT id FROM users WHERE username='medico') WHERE episode_id=? AND discipline='NURSE'", (notes[2][0],))
    assert not read(notes).json()['can_create']
    assert create(notes).status_code == 403


def test_atomic_audit_failure_rolls_back_note_and_receipt(notes):
    sql("CREATE TRIGGER reject_nursing_event BEFORE INSERT ON events WHEN NEW.type='NURSING_NOTE_CREATED' BEGIN SELECT RAISE(ABORT,'simulated audit failure'); END")
    with pytest.raises(sqlite3.IntegrityError, match='simulated audit failure'):
        create(notes)
    assert sql('SELECT * FROM nursing_notes') == []
    assert sql("SELECT * FROM write_receipts WHERE scope LIKE '%nursing-notes%'") == []


def test_concurrent_retries_produce_one_note_and_competing_edits_one_change(notes):
    key = uuid4().hex; version = read(notes).json()['version']
    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(lambda _: create(notes, key=key, version=version), range(2)))
    assert [r.status_code for r in results] == [201, 201]
    assert read(notes).json()['total'] == 1
    item = read(notes).json()['items'][0]
    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(lambda i: correct(notes, item, value=f'Rectificacion concurrente {i}'), range(2)))
    assert sorted(r.status_code for r in results) == [200, 409]
    assert len(sql('SELECT * FROM nursing_note_changes')) == 1


def test_alternate_integer_url_spelling_still_requires_version(notes):
    client, login, ids, *_ = notes
    headers = {**login('enfermeria'), 'Idempotency-Key': uuid4().hex}
    result = client.post(f'/episodes/+{ids[0]}/nursing-notes', json={'note': 'Nota ficticia'}, headers=headers)
    assert result.status_code == 428
    create(notes); item = read(notes).json()['items'][0]
    headers['Idempotency-Key'] = uuid4().hex
    assert client.patch(f"/nursing-notes/+{item['id']}", json={'value': 'Texto nuevo', 'reason': 'Rectificacion ficticia'}, headers=headers).status_code == 428


def test_inactive_account_cannot_consult_or_write(notes):
    initial = read(notes).json()
    sql("UPDATE users SET active=0 WHERE username='enfermeria'")
    assert read(notes).status_code == 401
    assert create(notes, version=initial['version']).status_code == 401
