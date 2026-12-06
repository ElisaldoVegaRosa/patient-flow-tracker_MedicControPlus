"""Current reported home medications by explicit patient identity."""
import json
from .clinical_profiles import context, owns, version as profile_version

SCHEMA = """CREATE TABLE IF NOT EXISTS patient_medication_profiles (
 patient_id INTEGER PRIMARY KEY REFERENCES patients(id),
 status TEXT NOT NULL CHECK(status IN ('UNKNOWN','NONE_REPORTED','REPORTED')),
 items TEXT NOT NULL, source TEXT NOT NULL,
 reviewed_by TEXT NOT NULL REFERENCES users(username), reviewed_at TEXT NOT NULL,
 episode_id INTEGER NOT NULL REFERENCES episodes(id), revision INTEGER NOT NULL CHECK(revision>0)
);
CREATE TABLE IF NOT EXISTS patient_medication_changes (
 id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INTEGER NOT NULL REFERENCES patients(id),
 episode_id INTEGER NOT NULL REFERENCES episodes(id), username TEXT NOT NULL REFERENCES users(username),
 created_at TEXT NOT NULL, reason TEXT NOT NULL, old_value TEXT NOT NULL, new_value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_patient_medication_changes ON patient_medication_changes(patient_id,id DESC);
"""


def migrate_medications(connection):
    connection.executescript(SCHEMA)


def profile(connection,patient_id):
    row=connection.execute('SELECT * FROM patient_medication_profiles WHERE patient_id=?',(patient_id,)).fetchone()
    if not row:return dict(status='UNKNOWN',items=[],source='',reviewed_by=None,reviewed_at=None,episode_id=None,revision=0)
    result=dict(row);result['items']=json.loads(result['items']);return result


def version(connection,current,record):
    return profile_version(connection,current,record,'home-medications')


def snapshot(record):
    return {key:record[key] for key in ('status','items','source')}


def read(connection,episode_id,user,limit=10,offset=0):
    current=context(connection,episode_id);record=profile(connection,current['patient_id'])
    total=connection.execute('SELECT COUNT(*) FROM patient_medication_changes WHERE patient_id=?',(current['patient_id'],)).fetchone()[0]
    history=[]
    for row in connection.execute('SELECT * FROM patient_medication_changes WHERE patient_id=? ORDER BY id DESC LIMIT ? OFFSET ?',(current['patient_id'],limit,offset)):
        item=dict(row);item['before']=json.loads(item.pop('old_value'));item['after']=json.loads(item.pop('new_value'));history.append(item)
    return dict(episode_id=episode_id,patient_id=current['patient_id'],profile=record,version=version(connection,current,record),
                can_edit=owns(current,user),responsible=current['owner_name'] or current['owner_username'],history=history,total=total,limit=limit,offset=offset)
