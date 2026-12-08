"""Confirmed-discipline completion for general medical/nursing tasks."""
import json
from fastapi import HTTPException
from .concurrency import etag,task_version

SCHEMA="""CREATE TABLE IF NOT EXISTS task_completions (
 task_id INTEGER PRIMARY KEY REFERENCES tasks(id),
 event_id INTEGER NOT NULL UNIQUE REFERENCES events(id),
 old_value TEXT NOT NULL, new_value TEXT NOT NULL
);
"""


def migrate(connection):
    connection.executescript(SCHEMA)


def contexts(connection,episode_id):
    return [dict(row) for row in connection.execute("""SELECT t.*,e.patient_id,e.status AS episode_status,e.closed_at,p.identity_revision,
        c.user_id AS owner_id,c.revision AS owner_revision,u.username AS owner_username,
        u.display_name AS owner_name,u.active AS owner_active,u.role AS owner_role,
        ev.username AS completed_by,ev.created_at AS completed_at,
        EXISTS(SELECT 1 FROM reevaluation_actions r WHERE r.task_id=t.id) AS is_reevaluation,
        (SELECT MAX(id) FROM record_changes rc WHERE rc.target_type='TASK' AND rc.target_id=t.id) AS last_change_id,
        (SELECT COALESCE(MAX(id),0) FROM events le WHERE le.episode_id=e.id AND le.type IN ('DISCHARGE','EPISODE_REOPENED','ARRIVAL_ANNULLED')) AS lifecycle
        FROM tasks t JOIN episodes e ON e.id=t.episode_id JOIN patients p ON p.id=e.patient_id
        LEFT JOIN care_slots c ON c.episode_id=e.id AND c.discipline=CASE t.service WHEN 'MEDICAL' THEN 'DOCTOR' ELSE 'NURSE' END
        LEFT JOIN users u ON u.id=c.user_id LEFT JOIN task_completions tc ON tc.task_id=t.id
        LEFT JOIN events ev ON ev.id=tc.event_id WHERE t.episode_id=? AND t.service IN ('MEDICAL','NURSING')""",(episode_id,))]


def version(item):
    return etag(['general-task-completion',task_version(item),item['episode_status'],item['closed_at'],
                 item['patient_id'],item['identity_revision'],item['lifecycle'],item['owner_id'],item['owner_revision'],item['owner_active'],item['owner_role']])


def require_completion(connection,task,user):
    item=next(row for row in contexts(connection,task['episode_id']) if row['id']==task['id'])
    if item['is_reevaluation']:
        raise HTTPException(409,'Completa esta accion desde Reevaluaciones programadas, con responsable y nota')
    if item['status']!='PENDING':raise HTTPException(409,'La tarea ya esta realizada o no esta pendiente')
    role='DOCTOR' if item['service']=='MEDICAL' else 'NURSE'
    if user['role']!=role or item['owner_role']!=role or item['owner_active']!=1 or item['owner_username']!=user['username']:
        raise HTTPException(403,'Solo el responsable confirmado de esta disciplina puede registrar la realizacion; acepta el relevo antes de sustituirlo')
    return item


def snapshot(item):
    return {key:item[key] for key in ('id','episode_id','patient_id','title','service','status','result','owner_id','owner_username','owner_revision')}


def audit(connection,before,event_id):
    after=next(row for row in contexts(connection,before['episode_id']) if row['id']==before['id'])
    connection.execute('INSERT INTO task_completions(task_id,event_id,old_value,new_value) VALUES (?,?,?,?)',
        (before['id'],event_id,json.dumps(snapshot(before),ensure_ascii=False),json.dumps(snapshot(after),ensure_ascii=False)))


def annotate(connection,episode):
    current={row['id']:row for row in contexts(connection,episode['id']) if not row['is_reevaluation']}
    for task in episode['tasks']:
        item=current.get(task['id'])
        if item is not None:
            task['completion']=dict(version=version(item),owner_username=item['owner_username'],owner_name=item['owner_name'],
                owner_active=item['owner_active']==1,owner_role=item['owner_role'],completed_by=item['completed_by'],completed_at=item['completed_at'])
    return episode
