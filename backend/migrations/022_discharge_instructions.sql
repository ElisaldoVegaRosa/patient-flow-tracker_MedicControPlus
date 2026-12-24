-- Append-only patient instructions and immutable discharge linkage.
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
