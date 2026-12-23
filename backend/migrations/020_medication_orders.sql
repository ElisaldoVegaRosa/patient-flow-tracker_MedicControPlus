-- Additive medication instructions, per-dose tracking and immutable change history.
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
