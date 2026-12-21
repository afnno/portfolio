-- Content documents: draft, published, last_published (for undo)
CREATE TABLE IF NOT EXISTS documents (
  name TEXT PRIMARY KEY,
  json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Failed login tracking for lockout
CREATE TABLE IF NOT EXISTS login_fails (
  ip TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  last_ts INTEGER NOT NULL
);
