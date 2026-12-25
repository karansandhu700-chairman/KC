-- every payment, refund and failed card, written once, so the owner's Money page shows what really happened (worker.js, moneyAdd)
-- amount is in hundredths of the currency. way: card, revolut, apple, google. kind: paid, refund (all of it), part (some of it), failed, void (never arrived)
CREATE TABLE IF NOT EXISTS money (id TEXT PRIMARY KEY, at INTEGER NOT NULL, email TEXT, way TEXT NOT NULL, kind TEXT NOT NULL, plan TEXT, amount INTEGER NOT NULL DEFAULT 0, currency TEXT, fee INTEGER);
CREATE INDEX IF NOT EXISTS money_at ON money(at);
CREATE INDEX IF NOT EXISTS money_email ON money(email, at);
-- where a new customer came from: a website's name or the word behind ?from= in a link, never a full address
CREATE TABLE IF NOT EXISTS came_from (email TEXT PRIMARY KEY, src TEXT NOT NULL, at INTEGER NOT NULL);
