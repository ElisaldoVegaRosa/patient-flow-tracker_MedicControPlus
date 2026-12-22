-- Additive only: no patient, episode or clinical record is moved.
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
