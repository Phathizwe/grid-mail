-- The blog: articles, their pictures, and visits to the site.

CREATE TABLE posts (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  body_markdown TEXT NOT NULL,
  body_html TEXT NOT NULL,
  cover TEXT,
  cover_alt TEXT NOT NULL DEFAULT '',
  search TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE media (
  name TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  data TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  alt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL,
  referrer TEXT,
  from_search INTEGER NOT NULL DEFAULT 0,
  at TEXT NOT NULL
);

CREATE INDEX visits_path_at ON visits (path, at);
