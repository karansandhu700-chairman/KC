-- Fingerprint or face sign-in: one row per phone or computer, public keys only.
CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, email TEXT NOT NULL, pub TEXT NOT NULL, alg INTEGER NOT NULL, host TEXT NOT NULL, device TEXT, counter INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, used_at INTEGER);
-- Questions and tickets that work exactly once. Emptied by itself after an hour.
CREATE TABLE IF NOT EXISTS once (k TEXT PRIMARY KEY, v TEXT, at INTEGER NOT NULL);
-- Two-step sign-in: the authenticator key is locked with the server's own secret, so a copy of this table opens nothing.
CREATE TABLE IF NOT EXISTS two_step (email TEXT PRIMARY KEY, secret TEXT NOT NULL, on_at INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0);
-- How often one address tried to sign in this hour, and answers kept for a request that is sent twice.
CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, n INTEGER, t INTEGER);
CREATE TABLE IF NOT EXISTS idem (k TEXT PRIMARY KEY, res TEXT, at INTEGER NOT NULL);
