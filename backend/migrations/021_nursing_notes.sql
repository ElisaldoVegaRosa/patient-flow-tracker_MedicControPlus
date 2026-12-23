-- Separate nursing note text and append-only correction history.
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
