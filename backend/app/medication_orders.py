"""Fixed medication instructions and independently tracked administrations."""
import json
from datetime import datetime, timezone

from fastapi import HTTPException

from .concurrency import etag


SCHEMA = """
CREATE TABLE IF NOT EXISTS medication_orders (
 id INTEGER PRIMARY KEY AUTOINCREMENT, episode_id INTEGER NOT NULL REFERENCES episodes(id),
 medication TEXT NOT NULL, dose TEXT NOT NULL, route TEXT NOT NULL, instructions TEXT NOT NULL,
 created_by TEXT NOT NULL REFERENCES users(username), created_at TEXT NOT NULL,
 stopped_by TEXT REFERENCES users(username), stopped_at TEXT, stop_reason TEXT,
 revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS medication_doses (
 task_id INTEGER PRIMARY KEY REFERENCES tasks(id), order_id INTEGER NOT NULL REFERENCES medication_orders(id),
 position INTEGER NOT NULL CHECK(position>0), due_at TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','REVIEW_REQUIRED','ADMINISTERED','CANCELLED')),
 actual_at TEXT, recorded_at TEXT, recorded_by TEXT REFERENCES users(username), note TEXT,
 revision INTEGER NOT NULL DEFAULT 0, UNIQUE(order_id,position)
);
CREATE TABLE IF NOT EXISTS medication_changes (
 id INTEGER PRIMARY KEY AUTOINCREMENT, episode_id INTEGER NOT NULL REFERENCES episodes(id),
 order_id INTEGER NOT NULL REFERENCES medication_orders(id), dose_id INTEGER REFERENCES medication_doses(task_id),
 action TEXT NOT NULL, actor TEXT NOT NULL REFERENCES users(username), reason TEXT NOT NULL,
 created_at TEXT NOT NULL, old_value TEXT NOT NULL, new_value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_medication_orders_episode ON medication_orders(episode_id,id);
CREATE INDEX IF NOT EXISTS idx_medication_doses_order ON medication_doses(order_id,position);
CREATE INDEX IF NOT EXISTS idx_medication_changes_episode ON medication_changes(episode_id,id);
"""


def migrate(connection):
    connection.executescript(SCHEMA)


def available(connection):
    return connection.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='medication_doses'").fetchone() is not None


def is_dose(connection, task_id):
    return available(connection) and connection.execute('SELECT 1 FROM medication_doses WHERE task_id=?', (task_id,)).fetchone() is not None


def context(connection, episode_id):
    row = connection.execute("""SELECT e.id,e.patient_id,e.status,e.closed_at,e.started_at,p.identity_revision,
        (SELECT COALESCE(MAX(id),0) FROM events WHERE episode_id=e.id
          AND type IN ('DISCHARGE','EPISODE_REOPENED','ARRIVAL_ANNULLED')) AS lifecycle
        FROM episodes e JOIN patients p ON p.id=e.patient_id WHERE e.id=?""", (episode_id,)).fetchone()
    if row is None:
        raise HTTPException(404, 'Episodio no encontrado')
    result = dict(row)
    for role in ('DOCTOR', 'NURSE'):
        owner = connection.execute("""SELECT s.user_id,s.revision,u.username,u.display_name,u.active,u.role
            FROM care_slots s LEFT JOIN users u ON u.id=s.user_id WHERE s.episode_id=? AND s.discipline=?""",
            (episode_id, role)).fetchone()
        result[role.lower()] = dict(owner) if owner else None
    result['allergy_revision'] = connection.execute('SELECT COALESCE((SELECT revision FROM patient_allergy_profiles WHERE patient_id=?),0)', (result['patient_id'],)).fetchone()[0]
    result['home_medication_revision'] = connection.execute('SELECT COALESCE((SELECT revision FROM patient_medication_profiles WHERE patient_id=?),0)', (result['patient_id'],)).fetchone()[0]
    return result


def owns(current, user, discipline):
    owner = current[discipline.lower()]
    return bool(current['status'] == 'ACTIVE' and user['role'] == discipline and owner and
                owner['active'] == 1 and owner['role'] == discipline and owner['username'] == user['username'])


def require_owner(current, user, discipline):
    if current['status'] != 'ACTIVE':
        raise HTTPException(409, 'Esta accion requiere un episodio activo')
    if not owns(current, user, discipline):
        raise HTTPException(403, 'Solo el responsable confirmado de esta disciplina puede realizar esta accion; acepta el relevo antes de sustituirlo')


def context_version(current):
    return etag(current)


def creation_version(connection, current):
    last = connection.execute('SELECT COALESCE(MAX(id),0) FROM medication_changes WHERE episode_id=?', (current['id'],)).fetchone()[0]
    return etag([context_version(current), last])


def orders(connection, episode_id, current=None):
    current = current or context(connection, episode_id)
    result = []
    for row in connection.execute('SELECT * FROM medication_orders WHERE episode_id=? ORDER BY id DESC', (episode_id,)):
        item = dict(row)
        item['doses'] = [dict(dose) for dose in connection.execute(
            'SELECT d.*,t.status AS task_status FROM medication_doses d JOIN tasks t ON t.id=d.task_id WHERE d.order_id=? ORDER BY position', (item['id'],))]
        cancellations = {row['dose_id']: dict(row) for row in connection.execute("SELECT dose_id,reason,actor,created_at FROM medication_changes WHERE order_id=? AND action='DOSE_CANCELLED' ORDER BY id", (item['id'],))} if any(d['state'] == 'CANCELLED' for d in item['doses']) else {}
        for dose in item['doses']:
            if dose['state'] == 'CANCELLED':
                dose['resolution'] = cancellations.get(dose['task_id'])
                if not dose['resolution'] and item['stopped_at']:
                    dose['resolution'] = {'reason': item['stop_reason'], 'actor': item['stopped_by'], 'created_at': item['stopped_at']}
            dose['version'] = etag([context_version(current), item['id'], item['revision'], dose['task_id'], dose['revision']])
        item['version'] = etag([context_version(current), item['id'], item['revision'], [(d['task_id'], d['revision']) for d in item['doses']]])
        item['pending_count'] = sum(d['task_status'] == 'PENDING' for d in item['doses'])
        result.append(item)
    return result


def history(connection, episode_id, limit=20, offset=0):
    changes = [dict(row) for row in connection.execute(
        'SELECT * FROM medication_changes WHERE episode_id=? ORDER BY id DESC LIMIT ? OFFSET ?', (episode_id, limit, offset))]
    for change in changes:
        for key in ('old_value', 'new_value'):
            change[key] = json.loads(change[key])
    total = connection.execute('SELECT COUNT(*) FROM medication_changes WHERE episode_id=?', (episode_id,)).fetchone()[0]
    return {'changes': changes, 'total': total, 'limit': limit, 'offset': offset}


def summary(connection, episode_id, now=None):
    now = now or datetime.now(timezone.utc).isoformat()
    if not available(connection):
        return {'pending': 0, 'review_required': 0, 'overdue': 0, 'next_due_at': None}
    row = connection.execute("""SELECT COUNT(*) AS pending,
        COALESCE(SUM(d.state='REVIEW_REQUIRED'),0) AS review_required,
        COALESCE(SUM(d.due_at<=?),0) AS overdue,MIN(d.due_at) AS next_due_at
        FROM medication_doses d JOIN tasks t ON t.id=d.task_id
        WHERE t.episode_id=? AND t.status='PENDING'""", (now, episode_id)).fetchone()
    return dict(row)


def enrich(connection, episode):
    if not available(connection):
        return episode
    current = context(connection, episode['id'])
    data = orders(connection, episode['id'], current)
    episode['medication_orders'] = {'context': {key: current[key] for key in ('doctor', 'nurse')}, 'version': creation_version(connection, current),
                                    'orders': data, **summary(connection, episode['id']), 'history': history(connection, episode['id'])}
    doses = {dose['task_id']: (order['id'], dose) for order in data for dose in order['doses']}
    for task in episode['tasks']:
        if task['id'] in doses:
            order_id, dose = doses[task['id']]
            task.update(medication_order_id=order_id, medication_state=dose['state'], due_at=dose['due_at'])
            task.pop('completion', None)
            task.pop('management', None)
    return episode


def audit(connection, episode_id, order_id, dose_id, action, user, reason, before, after, timestamp):
    connection.execute("""INSERT INTO medication_changes
        (episode_id,order_id,dose_id,action,actor,reason,created_at,old_value,new_value) VALUES (?,?,?,?,?,?,?,?,?)""",
        (episode_id, order_id, dose_id, action, user['username'], reason, timestamp(),
         json.dumps(before, ensure_ascii=False), json.dumps(after, ensure_ascii=False)))


def require_resolved(connection, episode_id):
    pending = summary(connection, episode_id)['pending']
    if pending:
        raise HTTPException(409, f'Hay {pending} dosis de medicamentos pendientes. Administra o resuelve cada dosis con el medico responsable antes del alta')
