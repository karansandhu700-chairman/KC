-- Reminders while KC is closed: only when, never what (function remindTick). remind_told: when this person was last woken for one.
CREATE TABLE IF NOT EXISTS reminders (user_id TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL, r TEXT NOT NULL DEFAULT '', dom INTEGER NOT NULL DEFAULT 0, tz TEXT NOT NULL DEFAULT 'UTC', PRIMARY KEY (user_id, id));
CREATE INDEX IF NOT EXISTS reminders_at ON reminders(at);
CREATE TABLE IF NOT EXISTS remind_told (user_id TEXT PRIMARY KEY, at INTEGER NOT NULL);
