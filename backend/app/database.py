from collections.abc import Callable, Mapping
import sqlite3
from pathlib import Path
from .patient_identity import migrate_patients
from .accounts import migrate_accounts
from .staffing import migrate_staffing
from .care import migrate_care
from .reevaluations import migrate_reevaluations
from .patient_allergies import migrate_allergies
from .patient_background import migrate_background
from .patient_medications import migrate_medications
from .general_tasks import migrate as migrate_task_completions
from .medication_orders import migrate as migrate_medication_orders
from .discharge_instructions import migrate as migrate_discharge_instructions
from .nursing_notes import migrate as migrate_nursing_notes


def get_connection(database_path: Path) -> sqlite3.Connection:
    connection = sqlite3.connect(database_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database(
    connection: sqlite3.Connection,
    demo_users: Mapping[str, Mapping[str, str]],
    hash_password: Callable[[str], tuple[str, str]],
    utc_now: Callable[[], str],
) -> None:
    connection.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            password_salt TEXT NOT NULL,
            role TEXT NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id),
            token_hash TEXT UNIQUE NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            revoked_at TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_token_hash
        ON sessions (token_hash);

        CREATE INDEX IF NOT EXISTS idx_sessions_user_active
        ON sessions (user_id, revoked_at, expires_at);

        CREATE TABLE IF NOT EXISTS episode_presence (
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
            tab_id TEXT NOT NULL,
            mode TEXT NOT NULL CHECK (mode IN ('VIEW', 'EDIT')),
            sequence INTEGER NOT NULL,
            expires_at TEXT NOT NULL,
            PRIMARY KEY (episode_id, session_id, tab_id)
        );
        CREATE INDEX IF NOT EXISTS idx_episode_presence_expiry ON episode_presence(expires_at);

        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            birth_date TEXT,
            document TEXT,
            identity_status TEXT NOT NULL DEFAULT 'REGISTERED'
                CHECK (identity_status IN ('REGISTERED', 'PROVISIONAL', 'VERIFIED')),
            identity_revision INTEGER NOT NULL DEFAULT 0,
            CHECK (identity_status = 'PROVISIONAL' OR (birth_date IS NOT NULL AND document IS NOT NULL))
        );

        CREATE TABLE IF NOT EXISTS episodes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL REFERENCES patients(id),
            qr_token TEXT UNIQUE NOT NULL,
            status TEXT NOT NULL,
            priority INTEGER NOT NULL,
            location TEXT NOT NULL,
            assigned_to TEXT,
            consultation_reason TEXT,
            started_at TEXT NOT NULL,
            closed_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_episodes_patient_history
        ON episodes (patient_id, started_at DESC, id DESC);

        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            type TEXT NOT NULL,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL,
            note TEXT
        );

        CREATE TABLE IF NOT EXISTS vitals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            temperature REAL NOT NULL,
            heart_rate INTEGER NOT NULL,
            systolic INTEGER NOT NULL,
            diastolic INTEGER NOT NULL,
            spo2 INTEGER NOT NULL,
            respiratory_rate INTEGER NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            reason TEXT NOT NULL,
            severity TEXT NOT NULL,
            status TEXT NOT NULL,
            responsible TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS alert_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            alert_id INTEGER NOT NULL REFERENCES alerts(id),
            old_status TEXT,
            new_status TEXT NOT NULL,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS write_receipts (
            username TEXT NOT NULL,
            operation_key TEXT NOT NULL,
            role TEXT NOT NULL,
            scope TEXT NOT NULL,
            fingerprint TEXT NOT NULL,
            episode_id INTEGER REFERENCES episodes(id),
            summary TEXT,
            expires_at TEXT NOT NULL,
            PRIMARY KEY (username, operation_key)
        );

        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            title TEXT NOT NULL,
            service TEXT NOT NULL,
            status TEXT NOT NULL,
            result TEXT,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS record_changes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            target_type TEXT NOT NULL CHECK (target_type IN ('TASK', 'EVENT', 'EPISODE')),
            target_id INTEGER NOT NULL,
            action TEXT NOT NULL,
            old_value TEXT,
            new_value TEXT,
            reason TEXT NOT NULL,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_record_changes_episode
        ON record_changes (episode_id, id);
        CREATE INDEX IF NOT EXISTS idx_record_changes_target
        ON record_changes (target_type, target_id, id);

        CREATE TABLE IF NOT EXISTS patient_identity_changes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL REFERENCES patients(id),
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            old_value TEXT NOT NULL,
            new_value TEXT NOT NULL,
            reason TEXT NOT NULL,
            verification_source TEXT NOT NULL,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_patient_identity_changes ON patient_identity_changes(patient_id, id);
        CREATE TABLE IF NOT EXISTS patient_identity_reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_a_id INTEGER NOT NULL REFERENCES patients(id),
            patient_b_id INTEGER NOT NULL REFERENCES patients(id),
            episode_id INTEGER NOT NULL REFERENCES episodes(id),
            a_version TEXT NOT NULL,
            b_version TEXT NOT NULL,
            a_value TEXT NOT NULL,
            b_value TEXT NOT NULL,
            reason TEXT NOT NULL,
            verification_source TEXT NOT NULL,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL,
            CHECK (patient_a_id < patient_b_id)
        );
        CREATE INDEX IF NOT EXISTS idx_identity_reviews_pair
        ON patient_identity_reviews(patient_a_id, patient_b_id, id);
        """
    )

    # Additive upgrade: legacy episodes keep an unknown admission reason.
    if "consultation_reason" not in {row["name"] for row in connection.execute("PRAGMA table_info(episodes)")}:
        connection.execute("ALTER TABLE episodes ADD COLUMN consultation_reason TEXT")

    migrate_patients(connection)
    migrate_accounts(connection)
    migrate_staffing(connection)
    migrate_care(connection)
    migrate_reevaluations(connection)
    migrate_allergies(connection)
    migrate_background(connection)
    migrate_medications(connection)
    migrate_task_completions(connection)
    migrate_medication_orders(connection)
    migrate_nursing_notes(connection)
    migrate_discharge_instructions(connection)

    for username, demo_user in demo_users.items():
        existing_user = connection.execute(
            """
            SELECT id
            FROM users
            WHERE username = ?
            """,
            (username,),
        ).fetchone()

        if existing_user is not None:
            continue

        password_salt, password_hash = hash_password(
            demo_user["password"]
        )

        connection.execute(
            """
            INSERT INTO users (
                username,
                password_hash,
                password_salt,
                role,
                active,
                created_at
            )
            VALUES (?, ?, ?, ?, 1, ?)
            """,
            (
                username,
                password_hash,
                password_salt,
                demo_user["role"],
                utc_now(),
            ),
        )

    connection.commit()
    connection.close()
