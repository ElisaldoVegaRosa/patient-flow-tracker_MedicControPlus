"""Archive corrects the same patient's identity with atomic audit and versions."""
import json
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from app import main

ORIGINAL = {"name": "Persona Ficticia Original", "document": "DEMO-IDENTITY-ORIGINAL", "birth_date": "1990-01-01"}
CORRECTED = {"name": "Persona Ficticia Rectificada", "document": "DEMO-IDENTITY-CORRECTED", "birth_date": "1990-01-02",
             "reason": "Rectificar error ficticio de transcripcion", "verification_source": "Documento ficticio cotejado"}

@pytest.fixture
def context(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DATABASE_PATH", tmp_path / "correction.sqlite3")
    with TestClient(main.app) as client:
        tokens = {}
        def auth(username="archivo", **headers):
            if username not in tokens:
                response = client.post("/auth/login", json={"username": username, "password": "demo123"})
                assert response.status_code == 200
                tokens[username] = response.json()["access_token"]
            return {"Authorization": "Bearer " + tokens[username], **headers}
        yield client, auth

def query(sql, values=()):
    connection = main.get_connection()
    try:
        rows = connection.execute(sql, values).fetchall()
        connection.commit()
        return [dict(row) for row in rows]
    finally:
        connection.close()

def create(client, auth, status="REGISTERED"):
    response = client.post("/episodes", headers=auth("recepcion"), json={**ORIGINAL, "provisional": status == "PROVISIONAL" or status == "VERIFIED"})
    assert response.status_code == 201, response.text
    episode = response.json()
    if status == "VERIFIED":
        response = client.patch(f"/episodes/{episode['id']}/identity", headers=auth(**{"If-Match": episode["identity_version"], "Idempotency-Key": uuid4().hex}),
                                json={**ORIGINAL, "reason": "Verificacion ficticia inicial", "verification_source": "Documento inicial ficticio"})
        assert response.status_code == 200, response.text
        episode = response.json()
    return episode

def correct(client, auth, episode, payload=None, key=None, username="archivo", **headers):
    return client.patch(f"/episodes/{episode['id']}/identity-correction", json=payload or CORRECTED,
                        headers=auth(username, **{"If-Match": episode["identity_version"], "Idempotency-Key": key or uuid4().hex, **headers}))

@pytest.mark.parametrize("status", ["REGISTERED", "VERIFIED"])
def test_correction_preserves_identity_status_links_activity_and_original_audit(context, status):
    client, auth = context; episode = create(client, auth, status)
    response = client.post(f"/episodes/{episode['id']}/vitals", headers=auth("enfermeria"), json={
        "temperature": 37, "heart_rate": 80, "systolic": 120, "diastolic": 80, "spo2": 98, "respiratory_rate": 16})
    assert response.status_code == 201
    before = client.get(f"/episodes/{episode['id']}", headers=auth()).json()
    clinical = {table: query(f"SELECT * FROM {table}") for table in ("episodes", "tasks", "vitals", "alerts")}
    response = correct(client, auth, episode)
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["identity_status"] == status
    assert result["name"] == CORRECTED["name"]
    assert (result["patient_id"], result["id"], result["qr_token"]) == (episode["patient_id"], episode["id"], episode["qr_token"])
    for table, rows in clinical.items(): assert query(f"SELECT * FROM {table}") == rows
    change = result["identity_changes"][0]
    assert json.loads(change["old_value"]) == {**ORIGINAL, "identity_status": status}
    assert json.loads(change["new_value"]) == {**{field: CORRECTED[field] for field in ORIGINAL}, "identity_status": status}
    assert change["username"] == "archivo" and change["reason"] == CORRECTED["reason"]
    assert change["verification_source"] == CORRECTED["verification_source"]
    assert len(result["identity_changes"]) == len(before["identity_changes"]) + 1
    assert result["identity_version"] != before["identity_version"]
    assert result["triage_version"] != before["triage_version"]
    assert result["clinical_version"] != before["clinical_version"]
    stale = client.post(f"/episodes/{episode['id']}/triage", json={"priority": 3, "location": "Consulta", "assigned_to": "medico"},
                        headers=auth("enfermeria", **{"If-Match": before["triage_version"]}))
    assert stale.status_code == 409
    assert len(query("SELECT * FROM events WHERE type='IDENTITY_CORRECTED'")) == 1

def test_permissions_and_required_headers_payload_validation(context):
    client, auth = context; episode = create(client, auth)
    for actor in ("recepcion", "enfermeria", "medico", "laboratorio", "supervisor"):
        assert correct(client, auth, episode, username=actor).status_code == 403
    path = f"/episodes/{episode['id']}/identity-correction"
    assert client.patch(path, json=CORRECTED).status_code == 401
    assert client.patch(path, json=CORRECTED, headers=auth(**{"If-Match": episode['identity_version']})).status_code == 428
    assert correct(client, auth, episode, **{"If-Match": ""}).status_code == 428
    assert correct(client, auth, episode, **{"If-Match": '"obsolete"'}).status_code == 409
    for field in ("name", "birth_date", "document", "verification_source", "reason"):
        assert correct(client, auth, episode, payload={**CORRECTED, field: " "}).status_code == 422
    for extra in ({"patient_id": 99}, {"identity_status": "PROVISIONAL"}, {"role": "SUPERVISOR"}):
        assert correct(client, auth, episode, payload={**CORRECTED, **extra}).status_code == 422
    assert correct(client, auth, episode, payload={**CORRECTED, "birth_date": "2999-01-01"}).status_code == 422
    assert not query("SELECT * FROM patient_identity_changes")

def test_provisional_confirmation_is_separate_and_noop_correction_does_not_write(context):
    client, auth = context; episode = create(client, auth, "PROVISIONAL")
    assert correct(client, auth, episode).status_code == 409
    assert not query("SELECT * FROM patient_identity_changes")
    query("UPDATE patients SET identity_status='REGISTERED' WHERE id=?", (episode['patient_id'],))
    current = client.get(f"/episodes/{episode['id']}", headers=auth()).json()
    assert correct(client, auth, current, payload={**CORRECTED, **ORIGINAL}).status_code == 409
    response = client.patch(f"/episodes/{episode['id']}/identity", headers=auth(**{"If-Match": current['identity_version'], "Idempotency-Key": uuid4().hex}), json=CORRECTED)
    assert response.status_code == 409
    assert not query("SELECT * FROM patient_identity_changes")

@pytest.mark.parametrize("document_match", [True, False])
def test_other_patient_candidate_blocks_without_merge_or_partial_write(context, document_match):
    client, auth = context; episode = create(client, auth)
    other = {field: CORRECTED[field] for field in ORIGINAL}
    if not document_match: other['document'] = 'DIFFERENT-FICTITIOUS-DOCUMENT'
    assert client.post('/episodes', headers=auth('recepcion'), json=other).status_code == 201
    before = query('SELECT * FROM patients')
    response = correct(client, auth, episode)
    assert response.status_code == 409 and response.json()['detail']['code'] == 'identity_requires_review'
    assert query('SELECT * FROM patients') == before
    assert not query('SELECT * FROM patient_identity_changes')

@pytest.mark.parametrize("lifecycle", ['CLOSED', 'ANNULLED'])
def test_historical_episode_correction_keeps_lifecycle_and_updates_same_patient_visits(context, lifecycle):
    client, auth = context; episode = create(client, auth)
    query("UPDATE episodes SET status=?,closed_at='2026-12-09T00:00:00Z' WHERE id=?", (lifecycle, episode['id']))
    # A second historical visit to the same patient, without moving any episode.
    query("INSERT INTO episodes(patient_id,qr_token,status,priority,location,started_at,closed_at) VALUES(?,?,'CLOSED',3,'Consulta','2026-01-01T00:00:00Z','2026-01-01T01:00:00Z')", (episode['patient_id'], 'fictitious-second-visit'))
    before = query('SELECT * FROM episodes ORDER BY id')
    response = correct(client, auth, episode)
    assert response.status_code == 200, response.text
    assert response.json()['status'] == lifecycle
    assert query('SELECT * FROM episodes ORDER BY id') == before
    visits = [client.get(f"/episodes/{row['id']}",headers=auth()).json() for row in before]
    assert all(visit['name'] == CORRECTED['name'] and visit['patient_id'] == episode['patient_id'] for visit in visits)
    assert all(visit['identity_version'] == response.json()['identity_version'] for visit in visits)

def test_receipt_replay_returns_current_identity_without_reapplying_or_duplicating(context):
    client, auth = context; episode = create(client, auth); key = uuid4().hex
    first = correct(client, auth, episode, key=key); assert first.status_code == 200
    later_payload = {**CORRECTED, 'name': 'Persona Ficticia Segunda Rectificacion'}
    later = correct(client, auth, first.json(), payload=later_payload); assert later.status_code == 200
    replay = correct(client, auth, episode, key=key)
    assert replay.status_code == 200 and replay.json()['name'] == later_payload['name']
    assert len(query('SELECT * FROM patient_identity_changes')) == 2
    assert correct(client, auth, episode, key=key, payload=later_payload).status_code == 409
    assert client.patch(f"/episodes/{episode['id']}/identity", json=CORRECTED, headers=auth(**{'If-Match': episode['identity_version'], 'Idempotency-Key': key})).status_code == 409

def test_concurrent_corrections_and_aba_use_patient_revision(context):
    client, auth = context; episode = create(client, auth)
    headers = [auth(**{'If-Match':episode['identity_version'], 'Idempotency-Key':uuid4().hex}) for _ in range(2)]
    barrier = Barrier(2)
    def submit(index):
        barrier.wait(timeout=10)
        return client.patch(f"/episodes/{episode['id']}/identity-correction",json=CORRECTED,headers=headers[index])
    with ThreadPoolExecutor(max_workers=2) as pool: results=list(pool.map(submit,range(2)))
    assert sorted(response.status_code for response in results) == [200,409]
    latest=next(response.json() for response in results if response.status_code==200)
    restored=correct(client,auth,latest,payload={**CORRECTED,**ORIGINAL}); assert restored.status_code==200
    assert restored.json()['identity_version'] != episode['identity_version']
    assert correct(client,auth,episode).status_code==409
    assert len(query('SELECT * FROM patient_identity_changes'))==2

def test_audit_failure_rolls_back_patient_event_and_receipt(context, monkeypatch):
    client, auth = context; episode=create(client,auth)
    # An actual SQLite failure while auditing must not leave the name changed.
    query("CREATE TRIGGER fail_identity_audit BEFORE INSERT ON patient_identity_changes BEGIN SELECT RAISE(ABORT,'fictitious audit failure'); END")
    before=query('SELECT * FROM patients')
    with pytest.raises(Exception,match='fictitious audit failure'):correct(client,auth,episode)
    assert query('SELECT * FROM patients')==before
    assert not query("SELECT * FROM events WHERE type='IDENTITY_CORRECTED'")
    assert not query("SELECT * FROM write_receipts WHERE scope LIKE '%identity-correction'")

def test_identity_correction_does_not_count_as_clinical_activity_for_annulment(context):
    client,auth=context;episode=create(client,auth)
    response=correct(client,auth,episode);assert response.status_code==200
    current=response.json()
    response=client.post(f"/episodes/{episode['id']}/annul",json={'reason':'Ingreso ficticio creado por error'},headers=auth('recepcion',**{'If-Match':current['clinical_version'],'Idempotency-Key':uuid4().hex}))
    assert response.status_code==200,response.text
    assert response.json()['status']=='ANNULLED'
    assert len(response.json()['identity_changes'])==1

@pytest.mark.parametrize('spelling', ['%2B{id}', '%20{id}%20', '{id}.0'])
@pytest.mark.parametrize('status', ['REGISTERED', 'PROVISIONAL'])
def test_alternative_numeric_urls_keep_identity_version_guards(context, spelling, status):
    client,auth=context;episode=create(client,auth,status)
    suffix='identity' if status=='PROVISIONAL' else 'identity-correction'
    path='/episodes/'+spelling.format(id=episode['id'])+'/'+suffix
    missing=client.patch(path,json=CORRECTED,headers=auth(**{'Idempotency-Key':uuid4().hex}))
    assert missing.status_code==428,missing.text
    stale=client.patch(path,json=CORRECTED,headers=auth(**{'If-Match':'"obsolete"','Idempotency-Key':uuid4().hex}))
    assert stale.status_code==409 and stale.json()['detail']['code']=='version_conflict',stale.text
    assert not query('SELECT * FROM patient_identity_changes')
    current=client.patch(path,json=CORRECTED,headers=auth(**{'If-Match':episode['identity_version'],'Idempotency-Key':uuid4().hex}))
    assert current.status_code==200,current.text
    assert len(query('SELECT * FROM patient_identity_changes'))==1

def test_alternative_numeric_url_keeps_other_shared_resource_guards(context):
    client,auth=context;episode=create(client,auth)
    path=f"/episodes/%2B{episode['id']}/triage"
    payload={'priority':3,'location':'Consulta','assigned_to':'medico'}
    missing=client.post(path,json=payload,headers=auth('enfermeria'))
    assert missing.status_code==428,missing.text
    stale=client.post(path,json=payload,headers=auth('enfermeria',**{'If-Match':'"obsolete"'}))
    assert stale.status_code==409 and stale.json()['detail']['code']=='version_conflict',stale.text
    current=client.post(path,json=payload,headers=auth('enfermeria',**{'If-Match':episode['triage_version']}))
    assert current.status_code==200,current.text
