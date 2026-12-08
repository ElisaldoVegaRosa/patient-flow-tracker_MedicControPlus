from ..input_validation import TaskTitle, TaskResult, ClinicalNote
from ..write_operations import atomic_write, transaction_factory
from ..laboratory_queue import read as read_laboratory_queue
from collections.abc import Callable
import sqlite3
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from .. import general_tasks


class TaskCreateRequest(BaseModel):
    title: TaskTitle
    service: Literal["NURSING", "LAB", "MEDICAL"]


class TaskResultRequest(BaseModel):
    result: TaskResult


class TaskCancellationRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    reason: ClinicalNote


class TaskNoteCorrectionRequest(TaskCancellationRequest):
    value: TaskResult


def create_router(
    connection_factory: Callable[[], sqlite3.Connection],
    timestamp: Callable[[], str],
    detail: Callable[[sqlite3.Connection, int], dict],
    add_event: Callable[..., int],
    require_active_episode: Callable[[sqlite3.Connection, int], None],
    require_roles: Callable[..., Callable[..., dict[str, str]]],
) -> APIRouter:
    connection_factory = transaction_factory(connection_factory)
    router = APIRouter()

    @router.post("/episodes/{episode_id}/tasks", status_code=201)
    @atomic_write(connection_factory, detail)
    def create_task(
        episode_id: int,
        data: TaskCreateRequest,
        user: dict[str, str] = Depends(require_roles("DOCTOR")),
    ) -> dict:
        connection = connection_factory()
        require_active_episode(connection, episode_id)

        connection.execute(
            """
            INSERT INTO tasks (
                episode_id,
                title,
                service,
                status,
                created_at
            )
            VALUES (?, ?, ?, 'PENDING', ?)
            """,
            (
                episode_id,
                data.title,
                data.service,
                timestamp(),
            ),
        )

        add_event(
            connection,
            episode_id,
            "TASK_CREATED",
            user["username"],
            data.title,
        )

        connection.commit()
        result = detail(connection, episode_id)
        connection.close()

        return result

    # ---------------------------------------------------------------------------
    # BANDEJA DE LABORATORIO
    # ---------------------------------------------------------------------------
    # Devuelve las órdenes asignadas a laboratorio junto con los datos operativos
    # del episodio. No expone el token QR ni datos clínicos adicionales.
    # Solo laboratorio y supervisor pueden consultar esta bandeja.
    # ---------------------------------------------------------------------------

    @router.get("/lab/orders")
    def laboratory_orders(
        status: Literal["PENDING", "COMPLETED", "ALL"] = "PENDING",
        user: dict[str, str] = Depends(
            require_roles("LAB", "SUPERVISOR")
        ),
    ) -> dict:
        connection = connection_factory()

        try:
            connection.execute('BEGIN')
            return read_laboratory_queue(connection, status, user['username'])
        finally:
            connection.close()

    @router.patch("/tasks/{task_id}/complete")
    @atomic_write(connection_factory, detail)
    def complete_task(
        task_id: int,
        data: TaskResultRequest,
        user: dict[str, str] = Depends(
            require_roles("NURSE", "LAB", "DOCTOR")
        ),
    ) -> dict:
        connection = connection_factory()

        task = connection.execute(
            """
            SELECT *
            FROM tasks
            WHERE id = ?
            """,
            (task_id,),
        ).fetchone()

        if task is None:
            connection.close()
            raise HTTPException(status_code=404, detail="Tarea no encontrada")

        try:
            require_active_episode(
                connection,
                task["episode_id"],
            )
        except HTTPException:
            connection.close()
            raise

        if connection.execute("SELECT 1 FROM reevaluation_actions WHERE task_id=?", (task_id,)).fetchone():
            raise HTTPException(409, "Completa esta accion desde Reevaluaciones programadas, con responsable y nota")

        if task["status"] == "COMPLETED":
            connection.close()
            raise HTTPException(
                status_code=409,
                detail="La tarea ya está completada",
            )

        if task["service"] == "LAB" and user["role"] != "LAB":
            connection.close()
            raise HTTPException(
                status_code=403,
                detail="Esta tarea está asignada a laboratorio",
            )

        before = general_tasks.require_completion(connection,task,user) if task['service'] in {'MEDICAL','NURSING'} else None
        note=data.result.strip() if before is not None else data.result
        connection.execute(
            """
            UPDATE tasks
            SET status = 'COMPLETED',
                result = ?
            WHERE id = ?
            """,
            (
                note,
                task_id,
            ),
        )

        event_id = add_event(
            connection,
            task["episode_id"],
            "TASK_COMPLETED",
            user["username"],
            note,
        )

        if before is not None:
            general_tasks.audit(connection,before,event_id)
        return detail(connection,task['episode_id'])

    def manage_task(task_id, data, user, action):
        connection=connection_factory()
        task=connection.execute('SELECT * FROM tasks WHERE id=?',(task_id,)).fetchone()
        if task is None:
            raise HTTPException(404,'Orden no encontrada')
        general_tasks.require_management(connection,task,user,action)
        reason=data.reason.strip()
        if action=='cancel':
            old_value,new_value,change,event_type=task['status'],'CANCELLED','CANCEL_GENERAL_TASK','TASK_CANCELLED'
            connection.execute("UPDATE tasks SET status='CANCELLED' WHERE id=?",(task_id,))
            note=f"Orden #{task_id}: {reason}"
        else:
            old_value,new_value,change,event_type=task['result'],data.value.strip(),'CORRECT_TASK_NOTE','TASK_NOTE_CORRECTED'
            if old_value==new_value:
                raise HTTPException(409,'La nota rectificada coincide con la vigente')
            connection.execute('UPDATE tasks SET result=? WHERE id=?',(new_value,task_id))
            note=f"Orden #{task_id}: {new_value}. Motivo: {reason}"
        connection.execute("""INSERT INTO record_changes(episode_id,target_type,target_id,action,old_value,new_value,reason,username,created_at)
            VALUES (?,'TASK',?,?,?,?,?,?,?)""",(task['episode_id'],task_id,change,old_value,new_value,reason,user['username'],timestamp()))
        add_event(connection,task['episode_id'],event_type,user['username'],note)
        return detail(connection,task['episode_id'])

    @router.patch('/tasks/{task_id}/cancel')
    @atomic_write(connection_factory,detail,require_key=True)
    def cancel_task(task_id: int,data: TaskCancellationRequest,user: dict[str,str]=Depends(require_roles('DOCTOR'))) -> dict:
        return manage_task(task_id,data,user,'cancel')

    @router.patch('/tasks/{task_id}/completion-note')
    @atomic_write(connection_factory,detail,require_key=True)
    def correct_task_note(task_id: int,data: TaskNoteCorrectionRequest,user: dict[str,str]=Depends(require_roles('DOCTOR','NURSE'))) -> dict:
        return manage_task(task_id,data,user,'completion-note')

    return router
