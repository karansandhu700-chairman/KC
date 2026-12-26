-- The 14 days in which a person may change their mind: what they agreed to when paying, and each withdrawal with what goes back
CREATE TABLE IF NOT EXISTS withdrawals (id TEXT PRIMARY KEY, at INTEGER NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, said TEXT NOT NULL, known INTEGER NOT NULL DEFAULT 0, way TEXT, plan TEXT, paid_at INTEGER, amount INTEGER, currency TEXT, back INTEGER, status TEXT NOT NULL DEFAULT 'new', done_at INTEGER);
CREATE TABLE IF NOT EXISTS consents (email TEXT NOT NULL, at INTEGER NOT NULL, plan TEXT, words TEXT NOT NULL, PRIMARY KEY (email, at));
