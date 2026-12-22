"""Human distinction never merges records and is bound to both identities."""
from uuid import uuid4

import pytest
from app import main
from test_identity_correction import context, create, correct, query, CORRECTED, ORIGINAL


def other(episode, *, same_document=False, missing_document=False):
    return query("""INSERT INTO patients(name,birth_date,document,identity_status)
        VALUES(?,?,?,?) RETURNING *""", (episode["name"], episode["birth_date"],
        None if missing_document else episode["document"] if same_document else "OTHER-FICTITIOUS-DOCUMENT",
        "PROVISIONAL" if missing_document else "REGISTERED"))[0]


def get_review(client, auth, episode, actor="archivo"):
    return client.get(f"/episodes/{episode['id']}/identity-review", headers=auth(actor))


def decision(review):
    return {"review_version": review["review_version"],
            "patient_ids": [item["id"] for item in review["candidates"] if not item["resolved"]],
            "reason": "Documentos ficticios diferentes cotejados", "verification_source": "Dos documentos ficticios originales"}


def post(client, auth, episode, data, actor="archivo", key=None, **headers):
    return client.post(f"/episodes/{episode['id']}/identity-review", json=data,
        headers=auth(actor, **{"If-Match": episode["identity_version"], "Idempotency-Key": key or uuid4().hex, **headers}))


def test_distinction_is_symmetric_audited_replayable_without_mutating_patients_or_episodes(context):
    client, auth = context
    episode = create(client, auth); person = other(episode)
    patients = query("SELECT * FROM patients ORDER BY id"); episodes = query("SELECT * FROM episodes ORDER BY id")
    review = get_review(client, auth, episode).json(); key = uuid4().hex; data = decision(review)
    result = post(client, auth, episode, data, key=key)
    assert result.status_code == 200, result.text
    assert result.json()["identity_version"] == episode["identity_version"]
    assert post(client, auth, episode, data, key=key).status_code == 200
    assert query("SELECT * FROM patients ORDER BY id") == patients
    assert query("SELECT * FROM episodes ORDER BY id") == episodes
    current = get_review(client, auth, episode).json()
    assert current["candidates"][0]["resolved"] is True
    assert current["history"][0]["current"] is True
    assert current["history"][0]["verification_source"] == data["verification_source"]
    assert len(query("SELECT * FROM patient_identity_reviews")) == 1
    assert len(query("SELECT * FROM events WHERE type='IDENTITY_DISTINCT_CONFIRMED'")) == 1
    query("INSERT INTO episodes(patient_id,qr_token,status,priority,location,started_at) VALUES(?,?,'ACTIVE',3,'Consulta','2026-01-01T00:00:00Z')", (person["id"], uuid4().hex))
    second = query("SELECT id FROM episodes WHERE patient_id=?", (person["id"],))[0]
    assert get_review(client, auth, second).json()["candidates"][0]["resolved"] is True


@pytest.mark.parametrize("missing", [False, True])
def test_same_or_missing_document_cannot_be_overridden(context, missing):
    client, auth = context; episode = create(client, auth); other(episode, same_document=True, missing_document=missing)
    review = get_review(client, auth, episode).json()
    assert not review["candidates"][0]["can_confirm_distinct"]
    assert post(client, auth, episode, decision(review)).status_code == 409
    assert not query("SELECT * FROM patient_identity_reviews")


def test_roles_headers_and_payload_are_enforced(context):
    client, auth = context; episode = create(client, auth); other(episode)
    review = get_review(client, auth, episode).json(); data = decision(review)
    for actor in ("recepcion", "medico", "enfermeria", "laboratorio"):
        assert get_review(client, auth, episode, actor).status_code == 403
        assert post(client, auth, episode, data, actor).status_code == 403
    assert get_review(client, auth, episode, "supervisor").status_code == 200
    assert post(client, auth, episode, data, "supervisor").status_code == 403
    assert post(client, auth, episode, data, **{"If-Match": ""}).status_code == 428
    assert post(client, auth, episode, data, **{"If-Match": '"old"'}).status_code == 409
    path = f"/episodes/{episode['id']}/identity-review"
    assert client.post(path, json=data, headers=auth()).status_code == 428
    for field in ("reason", "verification_source"):
        assert post(client, auth, episode, {**data, field: " "}).status_code == 422
    assert post(client, auth, episode, {**data, "patient_ids": []}).status_code == 422
    assert post(client, auth, episode, {**data, "patient_ids": data["patient_ids"] * 2}).status_code == 409
    assert post(client, auth, episode, {**data, "patient_ids": [999999]}).status_code == 409


@pytest.mark.parametrize("change", ["own", "other", "new_candidate", "aba"])
def test_changed_context_cannot_be_confirmed_and_original_audit_is_preserved(context, change):
    client, auth = context; episode = create(client, auth); person = other(episode)
    review = get_review(client, auth, episode).json(); data = decision(review)
    if change == "new_candidate":
        other(episode)
    else:
        target = episode["patient_id"] if change == "own" else person["id"]
        query("UPDATE patients SET document=?, identity_revision=identity_revision+1 WHERE id=?", ("NEW-FICTITIOUS-DOC", target))
        if change == "aba":
            query("UPDATE patients SET document=?, identity_revision=identity_revision+1 WHERE id=?", (person["document"], target))
    assert post(client, auth, episode, data).status_code == 409
    assert not query("SELECT * FROM patient_identity_reviews")


@pytest.mark.parametrize("side", ["own", "other"])
def test_either_identity_change_invalidates_decision_without_deleting_history(context, side):
    client, auth = context; episode = create(client, auth); person = other(episode)
    review = get_review(client, auth, episode).json()
    assert post(client, auth, episode, decision(review)).status_code == 200
    target = episode["patient_id"] if side == "own" else person["id"]
    query("UPDATE patients SET document=?,identity_revision=identity_revision+1 WHERE id=?", ("CHANGED-FICTITIOUS-DOC", target))
    current = get_review(client, auth, episode).json()
    assert not current["history"][0]["current"]
    assert not current["candidates"][0]["resolved"]


@pytest.mark.parametrize("status", ["REGISTERED", "PROVISIONAL"])
def test_identity_update_and_distinction_are_one_atomic_operation(context, status):
    client, auth = context; episode = create(client, auth, status)
    person = other({**episode, **CORRECTED})
    path = f"/episodes/{episode['id']}/" + ("identity" if status == "PROVISIONAL" else "identity-correction")
    headers = auth(**{"If-Match": episode["identity_version"], "Idempotency-Key": uuid4().hex})
    blocked = client.patch(path, json=CORRECTED, headers=headers)
    assert blocked.status_code == 409, blocked.text
    review = blocked.json()["detail"]["review"]
    result = client.patch(path, json={**CORRECTED, "distinct_review": decision(review)},
                          headers={**headers, "Idempotency-Key": uuid4().hex})
    assert result.status_code == 200, result.text
    current = get_review(client, auth, episode).json()
    assert current["candidates"][0]["resolved"]
    assert current["history"][0]["current"]
    assert len(query("SELECT * FROM patient_identity_changes")) == 1
    assert query("SELECT * FROM patients WHERE id=?", (person["id"],))[0]["document"] == person["document"]


def test_review_failure_rolls_back_identity_change_event_and_receipt(context):
    client, auth = context; episode = create(client, auth); other({**episode, **CORRECTED})
    blocked = correct(client, auth, episode).json()["detail"]["review"]
    query("CREATE TRIGGER fail_review BEFORE INSERT ON patient_identity_reviews BEGIN SELECT RAISE(ABORT, 'test review failure'); END")
    with pytest.raises(Exception, match="test review failure"):
        correct(client, auth, episode, payload={**CORRECTED, "distinct_review": decision(blocked)})
    assert query("SELECT name FROM patients WHERE id=?", (episode["patient_id"],))[0]["name"] == ORIGINAL["name"]
    assert not query("SELECT * FROM patient_identity_changes")
    assert not query("SELECT * FROM events WHERE type IN ('IDENTITY_CORRECTED','IDENTITY_DISTINCT_CONFIRMED')")


@pytest.mark.parametrize("lifecycle", ["CLOSED", "ANNULLED"])
def test_history_review_preserves_episode_lifecycle(context, lifecycle):
    client, auth = context; episode = create(client, auth); other(episode)
    query("UPDATE episodes SET status=?,closed_at='2026-12-01T00:00:00Z' WHERE id=?", (lifecycle, episode["id"]))
    current = client.get(f"/episodes/{episode['id']}", headers=auth()).json()
    review = get_review(client, auth, current).json()
    response = post(client, auth, current, decision(review))
    assert response.status_code == 200, response.text
    assert response.json()["status"] == lifecycle


def test_old_identity_receipt_fingerprint_stays_compatible(context):
    from app.identity_reviews import identity_fingerprint
    assert identity_fingerprint({"episode_id": 1, "data": {**CORRECTED, "distinct_review": None}}, None) == {
        "episode_id": 1, "data": CORRECTED}


def test_changed_proposal_and_incomplete_acknowledgement_cannot_update_identity(context):
    client, auth = context; episode = create(client, auth); other({**episode, **CORRECTED})
    review = correct(client, auth, episode).json()["detail"]["review"]
    data = {**CORRECTED, "distinct_review": decision(review), "document": "CHANGED-PROPOSED-DOC"}
    assert correct(client, auth, episode, payload=data).status_code == 409
    other({**episode, **CORRECTED})
    assert correct(client, auth, episode, payload={**CORRECTED, "distinct_review": decision(review)}).status_code == 409
    assert not query("SELECT * FROM patient_identity_changes")
    assert not query("SELECT * FROM patient_identity_reviews")


def test_review_is_not_clinical_activity_for_annulment(context):
    client, auth = context; episode = create(client, auth); other(episode)
    review = get_review(client, auth, episode).json()
    response = post(client, auth, episode, decision(review))
    current = response.json()
    result = client.post(f"/episodes/{episode['id']}/annul", headers=auth("recepcion", **{
        "If-Match": current["clinical_version"], "Idempotency-Key": uuid4().hex}),
        json={"reason": "Ingreso ficticio sin actividad clinica"})
    assert result.status_code == 200, result.text
    assert result.json()["status"] == "ANNULLED"


@pytest.mark.parametrize("identifier", ["+{id}", "{id}.0"])
def test_alternate_id_spelling_keeps_review_version_guard(context, identifier):
    client, auth = context; episode = create(client, auth); other(episode)
    review = get_review(client, auth, episode).json()
    path = "/episodes/" + identifier.format(id=episode["id"]) + "/identity-review"
    result = client.post(path, json=decision(review), headers=auth(**{
        "If-Match": '"stale"', "Idempotency-Key": uuid4().hex}))
    assert result.status_code == 409
    assert result.json()["detail"]["code"] == "version_conflict"
    assert not query("SELECT * FROM patient_identity_reviews")


def test_additive_schema_upgrade_keeps_existing_data_and_is_repeatable(context):
    client, auth = context; episode = create(client, auth); other(episode)
    patients = query("SELECT * FROM patients ORDER BY id"); episodes = query("SELECT * FROM episodes ORDER BY id")
    query("DROP TABLE patient_identity_reviews")
    # Startup follows exactly the same schema initialization path on an old copy.
    main.initialize_database()
    main.initialize_database()
    assert query("SELECT * FROM patients ORDER BY id") == patients
    assert query("SELECT * FROM episodes ORDER BY id") == episodes
    assert not query("SELECT * FROM patient_identity_reviews")
    assert not query("PRAGMA foreign_key_check")
