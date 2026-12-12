CREATE TABLE form_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  name TEXT,
  email TEXT,
  message TEXT,
  fields TEXT,
  page TEXT,
  origin TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  notified INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_form_entries_kind ON form_entries(kind, created_at);
CREATE INDEX idx_form_entries_ip ON form_entries(ip_hash, created_at);
