"""Private, append-only nursing observations and their attributable corrections."""
from fastapi import HTTPException

from .concurrency import etag


SCHEMA = """
CREATE TABLE IF NOT EXISTS nursing_notes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 episode_id INTEGER NOT NULL REFERENCES episodes(id),
 note TEXT NOT NULL,
 username TEXT NOT NULL REFERENCES users(username),
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS nursing_note_changes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 note_id INTEGER NOT NULL REFERENCES nursing_notes(id),
 old_value TEXT NOT NULL, new_value TEXT NOT NULL, reason TEXT NOT NULL,
 username TEXT NOT NULL REFERENCES users(username), created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_nursing_notes_episode ON nursing_notes(episode_id,id);
CREATE INDEX IF NOT EXISTS idx_nursing_note_changes_note ON nursing_note_changes(note_id,id);
"""


def migrate(connection):
    connection.executescript(SCHEMA)


def context(connection, episode_id):
    row = connection.execute("""SELECT e.id,e.patient_id,e.status,e.closed_at,p.identity_revision,
        s.user_id,s.revision AS owner_revision,u.username,u.display_name,u.active,u.role,
        (SELECT COALESCE(MAX(id),0) FROM events v WHERE v.episode_id=e.id
         AND v.type IN ('DISCHARGE','EPISODE_REOPENED','ARRIVAL_ANNULLED')) AS lifecycle
        FROM episodes e JOIN patients p ON p.id=e.patient_id
        LEFT JOIN care_slots s ON s.episode_id=e.id AND s.discipline='NURSE'
        LEFT JOIN users u ON u.id=s.user_id WHERE e.id=?""", (episode_id,)).fetchone()
    if row is None:
        raise HTTPException(404, 'Episodio no encontrado')
    return dict(row)


def episode_state(current):
    return [current[key] for key in ('id', 'patient_id', 'identity_revision', 'status', 'closed_at', 'lifecycle')]


def creation_version(current):
    return etag([episode_state(current), *[current[key] for key in
        ('user_id', 'owner_revision', 'username', 'active', 'role')]])


def can_create(current, user):
    return (current['status'] == 'ACTIVE' and user['role'] == 'NURSE'
            and current['username'] == user['username'] and current['active'] == 1
            and current['role'] == 'NURSE')


def require_active(current):
    if current['status'] != 'ACTIVE':
        raise HTTPException(409, 'Las evoluciones solo se registran o rectifican en episodios activos')


def changes(connection, note_id):
    return [dict(row) for row in connection.execute(
        'SELECT * FROM nursing_note_changes WHERE note_id=? ORDER BY id', (note_id,))]


def item(connection, row, current, user):
    result = dict(row)
    history = changes(connection, result['id'])
    result['current_note'] = history[-1]['new_value'] if history else result['note']
    result['version'] = etag([episode_state(current), result['id'], result['note'],
        result['username'], result['created_at'], [change['id'] for change in history]])
    result['can_rectify'] = (current['status'] == 'ACTIVE' and user['role'] == 'NURSE'
                             and result['username'] == user['username'])
    result['changes'] = history
    return result


def read(connection, episode_id, user, limit=20, offset=0):
    current = context(connection, episode_id)
    rows = connection.execute('SELECT * FROM nursing_notes WHERE episode_id=? ORDER BY id DESC LIMIT ? OFFSET ?',
                              (episode_id, limit, offset)).fetchall()
    return dict(episode_id=episode_id, version=creation_version(current), can_create=can_create(current, user),
        owner=dict(username=current['username'], display_name=current['display_name'], active=current['active'] == 1,
                   role=current['role']),
        items=[item(connection, row, current, user) for row in rows],
        total=connection.execute('SELECT COUNT(*) FROM nursing_notes WHERE episode_id=?', (episode_id,)).fetchone()[0],
        limit=limit, offset=offset)
