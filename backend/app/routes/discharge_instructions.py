"""Clinical-only reads and responsible-doctor writes for patient instructions."""
import json
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .. import discharge_instructions as instructions
from ..input_validation import ClinicalNote
from ..write_operations import atomic_write, transaction_factory


class Save(BaseModel):
    model_config = ConfigDict(extra='forbid')
    care_instructions: ClinicalNote
    followup_instructions: ClinicalNote
    return_instructions: ClinicalNote
    reason: ClinicalNote | None = None


def create_router(connection_factory, timestamp, detail, add_event, require_roles):
    factory = transaction_factory(connection_factory)
    router = APIRouter()
    write = atomic_write(factory, detail, require_key=True)

    @router.get('/episodes/{episode_id}/discharge-instructions')
    def read(episode_id: Annotated[int, Field(gt=0)],
             user: dict = Depends(require_roles('DOCTOR', 'NURSE', 'SUPERVISOR'))):
        connection = connection_factory()
        try:
            connection.execute('BEGIN')
            return instructions.read(connection, episode_id, user)
        finally:
            connection.close()

    @router.post('/episodes/{episode_id}/discharge-instructions', status_code=201)
    @write
    def save(episode_id: Annotated[int, Field(gt=0)], data: Save,
             expected: str | None = Header(None, alias='If-Match'),
             user: dict = Depends(require_roles('DOCTOR'))):
        connection = factory()
        current = instructions.context(connection, episode_id)
        if not instructions.can_write(current, user):
            raise HTTPException(403, 'Solo el medico responsable confirmado puede guardar las indicaciones de alta')
        previous = instructions.latest(connection, current)
        if not expected:
            raise HTTPException(428, 'Consulta las indicaciones actuales antes de guardar')
        if expected != instructions.version(current, previous):
            raise HTTPException(409, {'code': 'version_conflict', 'message': 'Cambio el episodio, identidad, responsable o indicaciones. Revisa la version actual.'})
        if (previous or current['status'] == 'CLOSED') and data.reason is None:
            raise HTTPException(422, 'Indica el motivo de la nueva version')
        fields = ('care_instructions', 'followup_instructions', 'return_instructions')
        if previous and all(previous[key] == getattr(data, key) for key in fields) and previous['identity_revision'] == current['identity_revision']:
            raise HTTPException(409, 'Las indicaciones coinciden con la version vigente')
        patient = {key: current[key] for key in ('patient_id', 'name', 'birth_date', 'document')}
        connection.execute('''INSERT INTO discharge_instruction_versions
            (episode_id,cycle_id,previous_id,care_instructions,followup_instructions,return_instructions,
             identity_revision,patient_snapshot,username,author_name,created_at,reason,after_discharge)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)''',
            (episode_id,current['cycle_id'],previous['id'] if previous else None,
             *[getattr(data, key) for key in fields],current['identity_revision'],
             json.dumps(patient,ensure_ascii=False),user['username'],current['display_name'] or user['username'],
             timestamp(),data.reason,int(current['status'] == 'CLOSED')))
        add_event(connection, episode_id, 'DISCHARGE_INSTRUCTIONS_SAVED', user['username'], 'Indicaciones para el paciente: nueva version registrada')
        return detail(connection, episode_id)

    return router
