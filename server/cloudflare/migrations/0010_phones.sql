-- Phone numbers that people added to their account and proved with a code. With one they can sign in and set a new password.
-- An account made with a phone number has the number itself in users.email and needs no line here. Only adds a table.
CREATE TABLE IF NOT EXISTS phones (phone TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, at INTEGER NOT NULL);
