"""A verified backup can be restored without changing the live source."""

import sqlite3

import pytest

from app.database import get_connection, initialize_database
from scripts.demo_db_backup import BackupError, create_backup, restore_backup, verify_backup


def test_backup_requires_identity_audit_for_new_patient_schema(tmp_path):
    source = tmp_path / "identity.db"
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute("DROP TABLE patient_identity_changes")
    with pytest.raises(BackupError, match="patient_identity_changes"):
        create_backup(source, tmp_path / "missing-audit.sqlite3")


def demo_database(path):
    initialize_database(get_connection(path), {}, lambda _: ("salt", "hash"), lambda: "2026-10-17T00:00:00Z")
    connection = get_connection(path)
    connection.execute(
        "INSERT INTO patients (name, birth_date, document) VALUES (?, ?, ?)",
        ("Paciente Ficticio", "1990-01-01", "DEMO-BACKUP"),
    )
    connection.execute(
        "INSERT INTO episodes (patient_id, qr_token, status, priority, location, started_at) "
        "VALUES (1, 'backup-qr', 'ACTIVE', 3, 'Recepcion', '2026-10-17T00:00:00Z')"
    )
    connection.execute(
        "INSERT INTO events (episode_id, type, username, created_at, note) "
        "VALUES (1, 'EPISODE_CREATED', 'recepcion', '2026-10-17T00:00:00Z', 'Ingreso ficticio')"
    )
    connection.commit()
    connection.close()


@pytest.mark.parametrize('table', ['care_schema', 'care_episodes', 'care_slots', 'care_changes'])
def test_care_schema_requires_all_responsibility_tables(tmp_path, table):
    source = tmp_path / 'care-incomplete.db'
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute(f'DROP TABLE {table}')
    with pytest.raises(BackupError, match=table):
        create_backup(source, tmp_path / 'incomplete.sqlite3')


@pytest.mark.parametrize('table', ['reevaluation_groups', 'reevaluation_actions', 'reevaluation_changes'])
def test_reevaluation_backup_requires_the_complete_audit_schema(tmp_path, table):
    source = tmp_path / 'reevaluation-incomplete.db'
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute(f'DROP TABLE {table}')
    with pytest.raises(BackupError, match=table):
        create_backup(source, tmp_path / 'incomplete-reevaluation.sqlite3')


def test_backup_and_isolated_restore_preserve_snapshot(tmp_path):
    source = tmp_path / "clinical.db"
    backup = tmp_path / "backup.sqlite3"
    restored = tmp_path / "restored.sqlite3"
    demo_database(source)

    assert create_backup(source, backup) == backup
    assert (tmp_path / "backup.sqlite3.sha256").is_file()
    digest, counts = verify_backup(backup, require_checksum=True)
    assert len(digest) == 64
    assert counts == {"patients": 1, "episodes": 1}

    with sqlite3.connect(source) as connection:
        connection.execute("UPDATE patients SET name = 'Edicion posterior'")
    assert restore_backup(backup, restored) == restored
    assert restored.read_bytes() == backup.read_bytes()
    with sqlite3.connect(restored) as connection:
        assert connection.execute("SELECT name FROM patients").fetchone()[0] == "Paciente Ficticio"
    with sqlite3.connect(source) as connection:
        assert connection.execute("SELECT name FROM patients").fetchone()[0] == "Edicion posterior"


def test_modified_backup_fails_checksum_and_cannot_restore(tmp_path):
    source = tmp_path / "clinical.db"
    backup = tmp_path / "backup.sqlite3"
    demo_database(source)
    create_backup(source, backup)
    with backup.open("ab") as output:
        output.write(b"modified")

    with pytest.raises(BackupError, match="SHA-256"):
        verify_backup(backup, require_checksum=True)
    with pytest.raises(BackupError, match="SHA-256"):
        restore_backup(backup, tmp_path / "restored.sqlite3")
    assert not (tmp_path / "restored.sqlite3").exists()


def test_restore_requires_checksum_and_refuses_existing_target(tmp_path):
    source = tmp_path / "clinical.db"
    backup = tmp_path / "backup.sqlite3"
    target = tmp_path / "existing.sqlite3"
    demo_database(source)
    create_backup(source, backup)
    original_backup = backup.read_bytes()
    with pytest.raises(BackupError, match="ya existe"):
        create_backup(source, backup)
    assert backup.read_bytes() == original_backup
    target.write_bytes(b"keep this file")

    with pytest.raises(BackupError, match="ya existe"):
        restore_backup(backup, target)
    assert target.read_bytes() == b"keep this file"

    (tmp_path / "backup.sqlite3.sha256").unlink()
    with pytest.raises(BackupError, match="Falta el archivo"):
        restore_backup(backup, tmp_path / "new.sqlite3")


def test_invalid_schema_is_not_accepted_as_demo_backup(tmp_path):
    source = tmp_path / "empty.db"
    sqlite3.connect(source).close()
    with pytest.raises(BackupError, match="Faltan tablas"):
        create_backup(source, tmp_path / "backup.sqlite3")
    assert not (tmp_path / "backup.sqlite3").exists()


def test_account_schema_requires_its_audit_table(tmp_path):
    source = tmp_path / "accounts-incomplete.db"
    demo_database(source)
    with sqlite3.connect(source) as connection:
        columns = {row[1] for row in connection.execute("PRAGMA table_info(users)")}
        if "account_revision" not in columns:
            connection.execute("ALTER TABLE users ADD COLUMN account_revision INTEGER NOT NULL DEFAULT 0")
        connection.execute("DROP TABLE IF EXISTS account_changes")
    with pytest.raises(BackupError, match="account_changes"):
        create_backup(source, tmp_path / "backup-accounts.sqlite3")


@pytest.mark.parametrize("table", ["staff_areas", "staff_shifts", "staff_assignments", "staff_changes"])
def test_staff_schema_requires_all_operational_tables(tmp_path, table):
    source = tmp_path / "staff-incomplete.db"
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute(f"DROP TABLE {table}")
    with pytest.raises(BackupError, match=table):
        create_backup(source, tmp_path / "incomplete.sqlite3")


def test_broken_foreign_key_is_not_backed_up(tmp_path):
    source = tmp_path / "clinical.db"
    output = tmp_path / "backup.sqlite3"
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute(
            "INSERT INTO tasks (episode_id, title, service, status, created_at) "
            "VALUES (999, 'Orden ficticia', 'LAB', 'PENDING', '2026-10-17T00:00:00Z')"
        )

    with pytest.raises(BackupError, match="referencias"):
        create_backup(source, output)
    assert not output.exists()


@pytest.mark.parametrize('table', ['patient_allergy_profiles', 'patient_allergy_changes'])
def test_allergy_backup_requires_profile_and_audit(tmp_path, table):
    source = tmp_path / 'allergy-incomplete.db'
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute(f'DROP TABLE {table}')
    with pytest.raises(BackupError, match=table):
        create_backup(source, tmp_path / 'incomplete-allergies.sqlite3')


def test_allergy_backup_restore_keeps_profile_and_history(tmp_path):
    source = tmp_path / 'allergy.db'
    demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at) VALUES ('medico','hash','salt','DOCTOR',1,'2026-11-25T12:00:00Z')")
        connection.execute("INSERT INTO patient_allergy_profiles VALUES (1,'REPORTED','Reaccion ficticia','Paciente ficticio','medico','2026-11-25T12:00:00Z',1,1)")
        connection.execute("INSERT INTO patient_allergy_changes(patient_id,episode_id,username,created_at,reason,old_value,new_value) VALUES (1,1,'medico','2026-11-25T12:00:00Z','Motivo ficticio','{}','{}')")
    backup=create_backup(source,tmp_path/'backup-allergies.sqlite3')
    restored=restore_backup(backup,tmp_path/'restored-allergies.sqlite3')
    with sqlite3.connect(restored) as connection:
        assert connection.execute('SELECT description,reviewed_by,revision FROM patient_allergy_profiles').fetchall()==[('Reaccion ficticia','medico',1)]
        assert connection.execute('SELECT reason FROM patient_allergy_changes').fetchall()==[('Motivo ficticio',)]


@pytest.mark.parametrize('table',['patient_background_profiles','patient_background_changes'])
def test_background_backup_requires_both_tables(tmp_path,table):
    source=tmp_path/'background-incomplete.db';demo_database(source)
    with sqlite3.connect(source) as connection:connection.execute(f'DROP TABLE {table}')
    with pytest.raises(BackupError,match=table):create_backup(source,tmp_path/'incomplete-background.sqlite3')


def test_background_backup_preserves_both_sections_and_history(tmp_path):
    source=tmp_path/'background.db';demo_database(source)
    with sqlite3.connect(source) as connection:
        connection.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at) VALUES ('medico','hash','salt','DOCTOR',1,'2026-11-26T12:00:00Z')")
        for category in ['MEDICAL','SURGICAL']:
            connection.execute("INSERT INTO patient_background_profiles VALUES (1,?,'REPORTED','Texto ficticio','Paciente ficticio','medico','2026-11-26T12:00:00Z',1,1)",(category,))
            connection.execute("INSERT INTO patient_background_changes(patient_id,category,episode_id,username,created_at,reason,old_value,new_value) VALUES (1,?,1,'medico','2026-11-26T12:00:00Z','Revision ficticia','{}','{}')",(category,))
    backup=create_backup(source,tmp_path/'background-copy.sqlite3')
    restored=restore_backup(backup,tmp_path/'background-restored.sqlite3')
    with sqlite3.connect(restored) as connection:
        assert connection.execute('SELECT category,description FROM patient_background_profiles ORDER BY category').fetchall()==[('MEDICAL','Texto ficticio'),('SURGICAL','Texto ficticio')]
        assert connection.execute('SELECT COUNT(*) FROM patient_background_changes').fetchone()[0]==2


@pytest.mark.parametrize('table',['patient_medication_profiles','patient_medication_changes'])
def test_medication_backup_requires_both_tables(tmp_path,table):
    source=tmp_path/'medications-incomplete.db';demo_database(source)
    with sqlite3.connect(source) as connection:connection.execute(f'DROP TABLE {table}')
    with pytest.raises(BackupError,match=table):create_backup(source,tmp_path/'incomplete-medications.sqlite3')


def test_medication_backup_keeps_items_and_audit(tmp_path):
    source=tmp_path/'medications.db';demo_database(source)
    with sqlite3.connect(source) as c:
        c.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at) VALUES ('medico','hash','salt','DOCTOR',1,'2026-12-06T12:00:00Z')")
        c.execute("INSERT INTO patient_medication_profiles VALUES (1,'REPORTED','[{\"name\":\"Ficticio\",\"amount\":\"\",\"frequency\":\"\",\"note\":\"\"}]','Paciente ficticio','medico','2026-12-06T12:00:00Z',1,1)")
        c.execute("INSERT INTO patient_medication_changes(patient_id,episode_id,username,created_at,reason,old_value,new_value) VALUES (1,1,'medico','2026-12-06T12:00:00Z','Revision ficticia','{}','{}')")
    backup=create_backup(source,tmp_path/'medications-copy.sqlite3');restored=restore_backup(backup,tmp_path/'medications-restored.sqlite3')
    with sqlite3.connect(restored) as c:
        assert 'Ficticio' in c.execute('SELECT items FROM patient_medication_profiles').fetchone()[0]
        assert c.execute('SELECT COUNT(*) FROM patient_medication_changes').fetchone()[0]==1


def test_general_task_completion_backup_keeps_event_and_evidence(tmp_path):
    source=tmp_path/'task-evidence.db';demo_database(source)
    with sqlite3.connect(source) as c:
        c.execute("INSERT INTO users(username,password_hash,password_salt,role,active,created_at) VALUES ('enfermeria','hash','salt','NURSE',1,'2026-12-07T12:00:00Z')")
        task_id=c.execute("INSERT INTO tasks(episode_id,title,service,status,result,created_at) VALUES (1,'Orden ficticia','NURSING','COMPLETED','Nota real ficticia','2026-12-07T12:00:00Z')").lastrowid
        event_id=c.execute("INSERT INTO events(episode_id,type,username,created_at,note) VALUES (1,'TASK_COMPLETED','enfermeria','2026-12-07T12:00:00Z','Nota real ficticia')").lastrowid
        c.execute("INSERT INTO task_completions VALUES (?,?,?,?)",(task_id,event_id,'{\"status\":\"PENDING\"}','{\"status\":\"COMPLETED\"}'))
    backup=create_backup(source,tmp_path/'task-evidence-copy.sqlite3');restored=restore_backup(backup,tmp_path/'task-evidence-restored.sqlite3')
    with sqlite3.connect(restored) as c:
        assert c.execute('SELECT e.username,e.note,t.new_value FROM task_completions t JOIN events e ON e.id=t.event_id').fetchall()==[('enfermeria','Nota real ficticia','{\"status\":\"COMPLETED\"}')]
