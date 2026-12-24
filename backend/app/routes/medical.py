from ..input_validation import ClinicalNote, Diagnosis
from ..laboratory_discharge import DischargeRequest, close as close_laboratory, fingerprint
from ..laboratory_integration import available
from .. import auth, laboratory_followups
from ..medication_orders import require_resolved as require_medications_resolved
from datetime import datetime, timezone
from ..write_operations import atomic_write, transaction_factory
from collections.abc import Callable
import sqlite3
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel


class MedicalEvaluationRequest(BaseModel):
    clinical_note: ClinicalNote
    diagnosis: Diagnosis
    disposition: Literal[
        "CONTINUE_OBSERVATION",
        "ORDER_TESTS",
        "READY_FOR_DISCHARGE",
    ] = "CONTINUE_OBSERVATION"


def create_router(
    connection_factory: Callable[[], sqlite3.Connection],
    timestamp: Callable[[], str],
    detail: Callable[[sqlite3.Connection, int], dict],
    add_event: Callable[..., None],
    require_active_episode: Callable[[sqlite3.Connection, int], None],
    require_roles: Callable[..., Callable[..., dict[str, str]]],
) -> APIRouter:
    connection_factory = transaction_factory(connection_factory)
    router = APIRouter()

    def authorize_discharge(connection, request, user):
        fresh = auth.validate_session(request.headers.get('Authorization'), lambda: connection_factory(),
            lambda: datetime.now(timezone.utc).isoformat())
        if fresh['username'] != user['username'] or fresh['role'] != user['role']:
            raise HTTPException(403, 'La autorizacion cambio antes de guardar')
        if available(connection) and connection.execute('SELECT 1 FROM lab_orders WHERE episode_id=? LIMIT 1',
                (request.path_params['episode_id'],)).fetchone() and not request.headers.get('Idempotency-Key'):
            raise HTTPException(428, 'Esta accion requiere un identificador de operacion')

    @router.post("/episodes/{episode_id}/medical-evaluation")
    @atomic_write(connection_factory, detail)
    def register_medical_evaluation(
        episode_id: int,
        data: MedicalEvaluationRequest,
        user: dict[str, str] = Depends(require_roles("DOCTOR")),
    ) -> dict:
        connection = connection_factory()

        episode = connection.execute(
            """
            SELECT id, status
            FROM episodes
            WHERE id = ?
            """,
            (episode_id,),
        ).fetchone()

        if episode is None:
            connection.close()
            raise HTTPException(
                status_code=404,
                detail="Episodio no encontrado",
            )

        if episode["status"] != "ACTIVE":
            connection.close()
            raise HTTPException(
                status_code=409,
                detail="No se puede evaluar un episodio cerrado",
            )

        note = (
            f"Diagnóstico: {data.diagnosis}. "
            f"Evaluación: {data.clinical_note}. "
            f"Decisión: {data.disposition}"
        )

        add_event(
            connection,
            episode_id,
            "MEDICAL_EVALUATION",
            user["username"],
            note,
        )

        connection.commit()
        result = detail(connection, episode_id)
        connection.close()

        return result

    @router.post("/episodes/{episode_id}/discharge")
    @atomic_write(connection_factory, detail, authorize=authorize_discharge, fingerprint_payload=fingerprint)
    def discharge_episode(
        episode_id: int,
        data: DischargeRequest,
        user: dict[str, str] = Depends(require_roles("DOCTOR")),
    ) -> dict:
        connection = connection_factory()
        require_active_episode(connection, episode_id)
        require_medications_resolved(connection, episode_id)

        if available(connection) and connection.execute('SELECT 1 FROM lab_orders WHERE episode_id=? LIMIT 1', (episode_id,)).fetchone():
            state = laboratory_followups.discharge_state(connection, episode_id, detail)
            close_laboratory(connection, episode_id, data, user, state, timestamp, add_event)
            return detail(connection, episode_id)
        if data.followup is not None or data.reason is not None or data.legacy_reviews:
            raise HTTPException(422, 'El plan y motivo de laboratorio requieren una orden estructurada; no se han registrado')

        pending = connection.execute("""SELECT COUNT(*) FROM reevaluation_actions r JOIN tasks t ON t.id=r.task_id
            WHERE t.episode_id=? AND t.status='PENDING'""", (episode_id,)).fetchone()[0]
        if pending:
            raise HTTPException(409, f"Hay {pending} acciones de reevaluacion pendientes. Completalas o cancelalas con motivo antes del alta")

        connection.execute(
            """
            UPDATE episodes
            SET status = 'CLOSED',
            closed_at = ?
            WHERE id = ?
            AND status = 'ACTIVE'
            """,
            (
                timestamp(),
                episode_id,
            ),
        )

        discharge_event_id = add_event(
            connection,
            episode_id,
            "DISCHARGE",
            user["username"],
            data.note,
        )

        from ..discharge_instructions import bind_discharge
        bind_discharge(connection, episode_id, discharge_event_id)
        connection.commit()
        result = detail(connection, episode_id)
        connection.close()

        return result

    return router
