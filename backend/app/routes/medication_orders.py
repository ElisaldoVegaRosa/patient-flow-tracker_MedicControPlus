"""Clinician-entered instructions; no drug selection or dose calculation."""
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Path, Query
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictBool, model_validator

from .. import medication_orders as medication
from ..input_validation import ClinicalNote
from ..write_operations import atomic_write, transaction_factory


ResourceId = Annotated[int, Path(ge=1, le=2**63-1)]


class Reason(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    reason: ClinicalNote


class Create(Reason):
    medication: Annotated[str, Field(min_length=1, max_length=200)]
    dose: Annotated[str, Field(min_length=1, max_length=100)]
    route: Annotated[str, Field(min_length=1, max_length=100)]
    instructions: Annotated[str, Field(max_length=2000)] = ''
    first_due_at: AwareDatetime
    dose_count: Annotated[int, Field(ge=1, le=100, strict=True)] = 1
    interval_minutes: Annotated[int, Field(ge=1, le=1_000_000, strict=True)] | None = None

    @model_validator(mode='after')
    def schedule(self):
        if self.dose_count > 1 and self.interval_minutes is None:
            raise ValueError('Indica el intervalo entre dosis repetidas')
        if self.dose_count == 1 and self.interval_minutes is not None:
            raise ValueError('Una dosis unica no requiere intervalo')
        return self


class Occurrence(Reason):
    actual_at: AwareDatetime


class Administration(Occurrence):
    confirmed: StrictBool

    @model_validator(mode='after')
    def confirm(self):
        if not self.confirmed:
            raise ValueError('Confirma la administracion del medicamento, dosis y via indicados')
        return self


class Schedule(Reason):
    due_at: AwareDatetime


class Note(Reason):
    value: ClinicalNote


def create_router(connection_factory, timestamp, detail, add_event, require_roles):
    factory = transaction_factory(connection_factory)
    router = APIRouter()
    write = atomic_write(factory, detail, require_key=True)

    def check(actual, expected):
        if not expected:
            raise HTTPException(428, 'Consulta la version actual antes de guardar')
        if actual != expected:
            raise HTTPException(409, {'code': 'version_conflict', 'message': 'Cambio la indicacion, dosis, identidad, informacion clinica o responsable. Revisa los datos actuales.'})

    def utc(value):
        try:
            return value.astimezone(timezone.utc)
        except (OverflowError, ValueError) as error:
            raise HTTPException(422, 'La fecha u hora excede el rango admitido') from error

    def arrival(current):
        try:
            value = datetime.fromisoformat(current['started_at'])
            if value.tzinfo is None:
                raise ValueError('Arrival has no timezone')
            return value.astimezone(timezone.utc).replace(second=0, microsecond=0)
        except (ValueError, TypeError, OverflowError) as error:
            raise HTTPException(409, 'No hay una hora de ingreso fiable; requiere revision') from error

    def order_context(connection, order_id):
        row = connection.execute('SELECT episode_id FROM medication_orders WHERE id=?', (order_id,)).fetchone()
        if not row:
            raise HTTPException(404, 'Indicacion no encontrada')
        current = medication.context(connection, row['episode_id'])
        order = next(item for item in medication.orders(connection, row['episode_id'], current) if item['id'] == order_id)
        return current, order

    def dose_context(connection, task_id):
        row = connection.execute('SELECT order_id FROM medication_doses WHERE task_id=?', (task_id,)).fetchone()
        if not row:
            raise HTTPException(404, 'Dosis no encontrada')
        current, order = order_context(connection, row['order_id'])
        return current, order, next(item for item in order['doses'] if item['task_id'] == task_id)

    def pending(order, dose):
        if order['stopped_at'] or dose['task_status'] != 'PENDING' or dose['state'] not in ('PENDING', 'REVIEW_REQUIRED'):
            raise HTTPException(409, 'Esta dosis ya esta administrada, cancelada o su indicacion finalizo')

    def finish(connection, current, order, task_id, action, user, reason, before):
        after = next(item for item in medication.orders(connection, current['id']) if item['id'] == order['id'])
        if task_id is not None:
            after = next(item for item in after['doses'] if item['task_id'] == task_id)
        medication.audit(connection, current['id'], order['id'], task_id, action, user, reason, before, after, timestamp)
        add_event(connection, current['id'], 'MEDICATION_' + action, user['username'],
                  f"{order['medication']} · {order['dose']} · {order['route']}. {reason}")
        return detail(connection, current['id'])

    @router.post('/episodes/{episode_id}/medication-orders', status_code=201)
    @write
    def create(episode_id: ResourceId, data: Create, expected: str | None = Header(None, alias='If-Match'),
               user: dict = Depends(require_roles('DOCTOR'))):
        connection = factory(); current = medication.context(connection, episode_id)
        medication.require_owner(current, user, 'DOCTOR')
        check(medication.creation_version(connection, current), expected)
        start = utc(data.first_due_at)
        if start < arrival(current):
            raise HTTPException(422, "La primera dosis no puede programarse antes del ingreso de este episodio")
        try:
            times = [(start + timedelta(minutes=(data.interval_minutes or 0) * index)).isoformat() for index in range(data.dose_count)]
        except OverflowError as error:
            raise HTTPException(422, 'La programacion excede las fechas admitidas') from error
        now = timestamp()
        order_id = connection.execute("""INSERT INTO medication_orders
            (episode_id,medication,dose,route,instructions,created_by,created_at) VALUES (?,?,?,?,?,?,?)""",
            (episode_id, data.medication, data.dose, data.route, data.instructions, user['username'], now)).lastrowid
        for position, due_at in enumerate(times, 1):
            task_id = connection.execute("""INSERT INTO tasks(episode_id,title,service,status,created_at)
                VALUES (?,?,'NURSING','PENDING',?)""", (episode_id, f'{data.medication} · {data.dose} · {data.route} · Dosis {position}', now)).lastrowid
            connection.execute('INSERT INTO medication_doses(task_id,order_id,position,due_at) VALUES (?,?,?,?)',
                               (task_id, order_id, position, due_at))
        order = next(item for item in medication.orders(connection, episode_id) if item['id'] == order_id)
        return finish(connection, current, order, None, 'ORDER_CREATED', user, data.reason, None)

    def record(task_id, data, user, administered, expected):
        connection = factory(); current, order, dose = dose_context(connection, task_id)
        medication.require_owner(current, user, 'NURSE'); check(dose['version'], expected); pending(order, dose)
        if dose['state'] == 'REVIEW_REQUIRED':
            raise HTTPException(409, 'La dosis requiere resolucion medica antes de registrar otro intento')
        actual = utc(data.actual_at)
        now = timestamp()
        if actual > datetime.fromisoformat(now):
            raise HTTPException(422, 'La hora real no puede ser futura')
        if actual < arrival(current):
            raise HTTPException(422, 'La hora real no puede ser anterior al ingreso de este episodio')
        state = 'ADMINISTERED' if administered else 'REVIEW_REQUIRED'
        connection.execute("""UPDATE medication_doses SET state=?,actual_at=?,recorded_at=?,recorded_by=?,note=?,revision=revision+1
            WHERE task_id=?""", (state, actual.isoformat(), now, user['username'], data.reason, task_id))
        connection.execute('UPDATE tasks SET status=?,result=? WHERE id=?',
                           ('COMPLETED' if administered else 'PENDING', data.reason if administered else None, task_id))
        return finish(connection, current, order, task_id, 'ADMINISTERED' if administered else 'NOT_ADMINISTERED', user, data.reason, dose)

    @router.post('/medication-doses/{task_id}/administer')
    @write
    def administer(task_id: ResourceId, data: Administration, expected: str | None = Header(None, alias='If-Match'),
                   user: dict = Depends(require_roles('NURSE'))):
        return record(task_id, data, user, True, expected)

    @router.post('/medication-doses/{task_id}/not-administered')
    @write
    def not_administered(task_id: ResourceId, data: Occurrence, expected: str | None = Header(None, alias='If-Match'),
                         user: dict = Depends(require_roles('NURSE'))):
        return record(task_id, data, user, False, expected)

    @router.post('/medication-doses/{task_id}/reschedule')
    @write
    def reschedule(task_id: ResourceId, data: Schedule, expected: str | None = Header(None, alias='If-Match'),
                   user: dict = Depends(require_roles('DOCTOR'))):
        connection = factory(); current, order, dose = dose_context(connection, task_id)
        medication.require_owner(current, user, 'DOCTOR'); check(dose['version'], expected); pending(order, dose)
        due = utc(data.due_at).isoformat()
        if utc(data.due_at) < arrival(current):
            raise HTTPException(422, 'La dosis no puede programarse antes del ingreso')
        if dose['state'] == 'PENDING' and due == dose['due_at']:
            raise HTTPException(409, 'La hora programada es la misma')
        connection.execute("UPDATE medication_doses SET due_at=?,state='PENDING',actual_at=NULL,recorded_at=NULL,recorded_by=NULL,note=NULL,revision=revision+1 WHERE task_id=?", (due, task_id))
        return finish(connection, current, order, task_id, 'RESCHEDULED', user, data.reason, dose)

    @router.post('/medication-doses/{task_id}/cancel')
    @write
    def cancel(task_id: ResourceId, data: Reason, expected: str | None = Header(None, alias='If-Match'),
               user: dict = Depends(require_roles('DOCTOR'))):
        connection = factory(); current, order, dose = dose_context(connection, task_id)
        medication.require_owner(current, user, 'DOCTOR'); check(dose['version'], expected); pending(order, dose)
        connection.execute("UPDATE medication_doses SET state='CANCELLED',revision=revision+1 WHERE task_id=?", (task_id,))
        connection.execute("UPDATE tasks SET status='CANCELLED' WHERE id=?", (task_id,))
        return finish(connection, current, order, task_id, 'DOSE_CANCELLED', user, data.reason, dose)

    @router.post('/medication-orders/{order_id}/stop')
    @write
    def stop(order_id: ResourceId, data: Reason, expected: str | None = Header(None, alias='If-Match'),
             user: dict = Depends(require_roles('DOCTOR'))):
        connection = factory(); current, order = order_context(connection, order_id)
        medication.require_owner(current, user, 'DOCTOR'); check(order['version'], expected)
        if order['stopped_at'] or not order['pending_count']:
            raise HTTPException(409, 'La indicacion ya finalizo o no tiene dosis pendientes')
        connection.execute('UPDATE medication_orders SET stopped_at=?,stopped_by=?,stop_reason=?,revision=revision+1 WHERE id=?',
                           (timestamp(), user['username'], data.reason, order_id))
        for dose in order['doses']:
            if dose['task_status'] == 'PENDING':
                connection.execute("UPDATE medication_doses SET state='CANCELLED',revision=revision+1 WHERE task_id=?", (dose['task_id'],))
                connection.execute("UPDATE tasks SET status='CANCELLED' WHERE id=?", (dose['task_id'],))
        return finish(connection, current, order, None, 'ORDER_STOPPED', user, data.reason, order)

    @router.post('/medication-doses/{task_id}/note')
    @write
    def correct_note(task_id: ResourceId, data: Note, expected: str | None = Header(None, alias='If-Match'),
                     user: dict = Depends(require_roles('NURSE'))):
        connection = factory(); current, order, dose = dose_context(connection, task_id)
        if current['status'] != 'ACTIVE':
            raise HTTPException(409, 'Solo se puede rectificar la nota en un episodio activo')
        if dose['state'] != 'ADMINISTERED' or dose['recorded_by'] != user['username']:
            raise HTTPException(403, 'Solo quien registro la administracion puede rectificar su propia nota')
        check(dose['version'], expected)
        if data.value == dose['note']:
            raise HTTPException(409, 'La nota coincide con la vigente')
        connection.execute('UPDATE medication_doses SET note=?,revision=revision+1 WHERE task_id=?', (data.value, task_id))
        connection.execute('UPDATE tasks SET result=? WHERE id=?', (data.value, task_id))
        return finish(connection, current, order, task_id, 'NOTE_CORRECTED', user, data.reason, dose)

    @router.get('/episodes/{episode_id}/medication-history')
    def changes(episode_id: ResourceId, limit: int = Query(20, ge=1, le=50), offset: int = Query(0, ge=0, le=2**31-1),
                user: dict = Depends(require_roles('DOCTOR', 'NURSE', 'SUPERVISOR'))):
        connection = factory()
        try:
            connection.execute('BEGIN'); medication.context(connection, episode_id)
            return medication.history(connection, episode_id, limit, offset)
        finally:
            connection.close()

    return router
