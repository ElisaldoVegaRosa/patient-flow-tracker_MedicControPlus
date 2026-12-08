-- General-task completion evidence; historical completions are not inferred.
CREATE TABLE IF NOT EXISTS task_completions (
 task_id INTEGER PRIMARY KEY REFERENCES tasks(id),
 event_id INTEGER NOT NULL UNIQUE REFERENCES events(id),
 old_value TEXT NOT NULL, new_value TEXT NOT NULL
);
