-- addresses where a copy of KC was opened; only the address, never who (worker.js, copySeen)
CREATE TABLE IF NOT EXISTS copies (host TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 1, done INTEGER NOT NULL DEFAULT 0);
