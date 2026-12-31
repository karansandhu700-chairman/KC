-- Lists shared by link: locked on the person's device, the key is only in the link. Only adds a table.
CREATE TABLE IF NOT EXISTS shared_lists (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, proof TEXT NOT NULL, body TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL);
