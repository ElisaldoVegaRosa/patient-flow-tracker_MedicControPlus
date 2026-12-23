"""Nurse-owned notes reuse atomic writes without exposing text through episode events."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field

from .. import nursing_notes as notes
from ..input_validation import ClinicalNote
from ..write_operations import atomic_write, transaction_factory

ResourceId = Annotated[int, Field(gt=0)]


class Create(BaseModel):
    note: ClinicalNote


class Correct(BaseModel):
    value: ClinicalNote
    reason: ClinicalNote


def create_router(connection_factory, timestamp, detail, add_event, require_roles):
    factory = transaction_factory(connection_factory)
    router = APIRouter()
    write = atomic_write(factory, detail, require_key=True)

    def check(expected, actual):
        if not expected:
            raise HTTPException(428, 'Consulta la version actual antes de guardar')
        if expected != actual:
            raise HTTPException(409, {'code': 'version_conflict',
                'message': 'Cambio la evolucion, identidad, episodio o responsable. Revisa los datos actuales.'})

    @router.get('/episodes/{episode_id}/nursing-notes')
    def read(episode_id: ResourceId, limit: int = Query(20, ge=1, le=50), offset: int = Query(0, ge=0),
             user: dict = Depends(require_roles('DOCTOR', 'NURSE', 'SUPERVISOR'))):
        connection = connection_factory()
        try:
            connection.execute('BEGIN')
            return notes.read(connection, episode_id, user, limit, offset)
        finally:
            connection.close()

    @router.post('/episodes/{episode_id}/nursing-notes', status_code=201)
    @write
    def create(episode_id: ResourceId, data: Create, expected: str | None = Header(None, alias='If-Match'),
               user: dict = Depends(require_roles('NURSE'))):
        connection = factory()
        current = notes.context(connection, episode_id)
        notes.require_active(current)
        if not notes.can_create(current, user):
            raise HTTPException(403, 'Solo enfermeria responsable confirmada puede registrar la evolucion; acepta el relevo primero')
        check(expected, notes.creation_version(current))
        connection.execute('INSERT INTO nursing_notes(episode_id,note,username,created_at) VALUES (?,?,?,?)',
                           (episode_id, data.note, user['username'], timestamp()))
        add_event(connection, episode_id, 'NURSING_NOTE_CREATED', user['username'], 'Evolucion de enfermeria registrada')
        return detail(connection, episode_id)

    @router.patch('/nursing-notes/{note_id}')
    @write
    def correct(note_id: ResourceId, data: Correct, expected: str | None = Header(None, alias='If-Match'),
                user: dict = Depends(require_roles('NURSE'))):
        connection = factory()
        row = connection.execute('SELECT * FROM nursing_notes WHERE id=?', (note_id,)).fetchone()
        if row is None:
            raise HTTPException(404, 'Evolucion no encontrada')
        current = notes.context(connection, row['episode_id'])
        notes.require_active(current)
        if row['username'] != user['username']:
            raise HTTPException(403, 'Solo quien registro la evolucion puede rectificar su propia nota')
        previous = notes.item(connection, row, current, user)
        check(expected, previous['version'])
        if data.value == previous['current_note']:
            raise HTTPException(409, 'El texto coincide con la nota vigente')
        connection.execute('INSERT INTO nursing_note_changes(note_id,old_value,new_value,reason,username,created_at) VALUES (?,?,?,?,?,?)',
                           (note_id, previous['current_note'], data.value, data.reason, user['username'], timestamp()))
        add_event(connection, row['episode_id'], 'NURSING_NOTE_CORRECTED', user['username'], 'Evolucion de enfermeria rectificada')
        return detail(connection, row['episode_id'])

    return router
