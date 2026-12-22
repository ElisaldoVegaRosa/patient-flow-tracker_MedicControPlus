"""Version-bound, symmetric decisions about two separate patient records."""
import json

from fastapi import HTTPException
from pydantic import BaseModel, Field, PositiveInt

from .concurrency import etag
from .input_validation import ClinicalNote
from .patient_identity import find_candidates, snapshot


class DistinctReview(BaseModel):
    model_config = {"extra": "forbid"}
    review_version: str = Field(min_length=1, max_length=100)
    patient_ids: list[PositiveInt] = Field(min_length=1, max_length=200)
    reason: ClinicalNote
    verification_source: ClinicalNote


def identity_version(patient):
    return etag([patient[key] for key in (
        "id", "name", "birth_date", "document", "identity_status", "identity_revision")])


def history(connection, patient):
    records = []
    for row in connection.execute(
        "SELECT * FROM patient_identity_reviews WHERE patient_a_id = ? OR patient_b_id = ? ORDER BY id DESC",
        (patient["id"], patient["id"]),
    ):
        item = dict(row)
        people = [connection.execute("SELECT * FROM patients WHERE id = ?", (item[f"patient_{side}_id"],)).fetchone()
                  for side in ("a", "b")]
        item["current"] = all(identity_version(person) == item[f"{side}_version"]
                              for side, person in zip(("a", "b"), people))
        item["identities"] = [{"patient_id": item[f"patient_{side}_id"], **json.loads(item[f"{side}_value"])}
                              for side in ("a", "b")]
        for key in ("a_version", "b_version", "a_value", "b_value"):
            del item[key]
        records.append(item)
    return records


def review_context(connection, patient, proposed=None):
    proposed = proposed or {key: patient[key] for key in ("name", "birth_date", "document")}
    modifying = any(proposed[key] != patient[key] for key in proposed) or patient["identity_status"] == "PROVISIONAL"
    candidates = []
    for candidate in find_candidates(connection, proposed["document"], proposed["name"], proposed["birth_date"], patient["id"]):
        person = connection.execute("SELECT * FROM patients WHERE id = ?", (candidate["id"],)).fetchone()
        a, b = sorted((patient, person), key=lambda item: item["id"])
        previous = connection.execute(
            "SELECT * FROM patient_identity_reviews WHERE patient_a_id = ? AND patient_b_id = ? ORDER BY id DESC LIMIT 1",
            (a["id"], b["id"]),
        ).fetchone()
        different = bool(proposed["document"] and person["document"] and
                         proposed["document"].strip() != person["document"].strip())
        resolved = bool(not modifying and different and previous and
                        previous["a_version"] == identity_version(a) and previous["b_version"] == identity_version(b))
        candidates.append({**dict(candidate), "version": identity_version(person),
                           "can_confirm_distinct": different, "resolved": resolved,
                           "review_id": previous["id"] if previous else None})
    version = etag([identity_version(patient), proposed, candidates])
    return {"patient_id": patient["id"], "identity_version": identity_version(patient), "proposed": proposed,
            "review_version": version, "candidates": candidates}


def require_review(connection, patient, proposed, decision):
    context = review_context(connection, patient, proposed)
    pending = [item for item in context["candidates"] if not item["resolved"]]
    if not pending and decision is None:
        return []
    valid = (decision is not None and decision.review_version == context["review_version"] and
             len(decision.patient_ids) == len(set(decision.patient_ids)) and
             set(decision.patient_ids) == {item["id"] for item in pending} and
             pending and all(item["can_confirm_distinct"] for item in pending))
    if not valid:
        raise HTTPException(409, {"code": "identity_requires_review",
            "message": "Coteja las fichas antes de confirmar. Un documento coincidente o ausente requiere revisión; no se fusionaron fichas.",
            "review": context})
    return pending


def record_reviews(connection, patient, candidates, decision, episode_id, username, timestamp, add_event):
    for candidate in candidates:
        other = connection.execute("SELECT * FROM patients WHERE id = ?", (candidate["id"],)).fetchone()
        a, b = sorted((patient, other), key=lambda item: item["id"])
        connection.execute(
            """INSERT INTO patient_identity_reviews
            (patient_a_id, patient_b_id, episode_id, a_version, b_version, a_value, b_value,
             reason, verification_source, username, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (a["id"], b["id"], episode_id, identity_version(a), identity_version(b), snapshot(a), snapshot(b),
             decision.reason, decision.verification_source, username, timestamp()),
        )
    if candidates:
        add_event(connection, episode_id, "IDENTITY_DISTINCT_CONFIRMED", username,
                  "Admisión/archivo cotejó las fichas y confirmó que corresponden a personas distintas")


def identity_fingerprint(payload, _key):
    """Keep replay compatibility with receipts created before review was added."""
    data = payload.get("data", {})
    if data.get("distinct_review") is None:
        return {**payload, "data": {key: value for key, value in data.items() if key != "distinct_review"}}
    return payload
