"""Private, append-only patient instructions, tied to the actual discharge."""
import json

from fastapi import HTTPException

from .concurrency import etag


SCHEMA = """
CREATE TABLE IF NOT EXISTS discharge_instruction_versions (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 episode_id INTEGER NOT NULL REFERENCES episodes(id),
 cycle_id INTEGER NOT NULL,
 previous_id INTEGER REFERENCES discharge_instruction_versions(id),
 care_instructions TEXT NOT NULL, followup_instructions TEXT NOT NULL,
 return_instructions TEXT NOT NULL,
 identity_revision INTEGER NOT NULL, patient_snapshot TEXT NOT NULL,
 username TEXT NOT NULL REFERENCES users(username), author_name TEXT NOT NULL,
 created_at TEXT NOT NULL, reason TEXT,
 after_discharge INTEGER NOT NULL CHECK(after_discharge IN (0,1))
);
CREATE INDEX IF NOT EXISTS idx_discharge_instruction_cycle
 ON discharge_instruction_versions(episode_id,cycle_id,id);
CREATE TABLE IF NOT EXISTS discharge_instruction_issues (
 discharge_event_id INTEGER PRIMARY KEY REFERENCES events(id),
 episode_id INTEGER NOT NULL REFERENCES episodes(id),
 version_id INTEGER REFERENCES discharge_instruction_versions(id)
);
"""


def migrate(connection):
    connection.executescript(SCHEMA)


def context(connection, episode_id):
    row = connection.execute("""SELECT e.id,e.patient_id,e.status,e.closed_at,
        p.name,p.birth_date,p.document,p.identity_revision,
        s.user_id,s.revision AS owner_revision,u.username,u.display_name,u.active,u.role,
        (SELECT COALESCE(MAX(id),0) FROM events WHERE episode_id=e.id
          AND type='EPISODE_REOPENED') AS cycle_id,
        (SELECT COALESCE(MAX(id),0) FROM events WHERE episode_id=e.id
          AND type IN ('DISCHARGE','EPISODE_REOPENED','ARRIVAL_ANNULLED')) AS lifecycle
        FROM episodes e JOIN patients p ON p.id=e.patient_id
        LEFT JOIN care_slots s ON s.episode_id=e.id AND s.discipline='DOCTOR'
        LEFT JOIN users u ON u.id=s.user_id WHERE e.id=?""", (episode_id,)).fetchone()
    if row is None:
        raise HTTPException(404, 'Episodio no encontrado')
    return dict(row)


def latest(connection, current):
    return connection.execute('SELECT * FROM discharge_instruction_versions WHERE episode_id=? AND cycle_id=? ORDER BY id DESC LIMIT 1',
                              (current['id'], current['cycle_id'])).fetchone()


def can_write(current, user):
    return (current['status'] in ('ACTIVE', 'CLOSED') and user['role'] == 'DOCTOR'
            and current['username'] == user['username'] and current['active'] == 1
            and current['role'] == 'DOCTOR')


def version(current, row):
    return etag([current, row['id'] if row else None])


def item(row):
    if row is None:
        return None
    value = dict(row)
    value['patient'] = json.loads(value.pop('patient_snapshot'))
    value['after_discharge'] = bool(value['after_discharge'])
    return value


def read(connection, episode_id, user):
    current = context(connection, episode_id)
    row = latest(connection, current)
    issue = connection.execute('SELECT i.*,e.created_at AS discharged_at FROM discharge_instruction_issues i JOIN events e ON e.id=i.discharge_event_id WHERE i.episode_id=? AND i.discharge_event_id>? ORDER BY i.discharge_event_id DESC LIMIT 1',
                               (episode_id, current['cycle_id'])).fetchone()
    history = connection.execute('SELECT * FROM discharge_instruction_versions WHERE episode_id=? ORDER BY id DESC', (episode_id,)).fetchall()
    return dict(episode_id=episode_id, status=current['status'], version=version(current, row),
                can_write=can_write(current, user), current=item(row),
                identity_matches=bool(row and row['identity_revision'] == current['identity_revision']),
                issue=dict(issue) if issue else None, history=[item(value) for value in history],
                owner=current['display_name'] or current['username'])


def bind_discharge(connection, episode_id, event_id):
    """Link only a reviewed identity; optional instructions never block discharge."""
    current = context(connection, episode_id)
    row = latest(connection, current)
    usable = row is not None and row['identity_revision'] == current['identity_revision']
    connection.execute('INSERT INTO discharge_instruction_issues(discharge_event_id,episode_id,version_id) VALUES (?,?,?)',
                       (event_id, episode_id, row['id'] if usable else None))
