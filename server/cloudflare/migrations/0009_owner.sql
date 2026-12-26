-- The owner's panel: payments by PayPal, where each payment is on its way to the bank, a history of what the owner changed,
-- where an account is signed in, and who said yes to news by email. Only adds tables; nothing that exists is changed.
-- 1. Every change of money, prices, customers or security, for good. detail is a short sentence and never holds a key.
CREATE TABLE IF NOT EXISTS owner_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, area TEXT NOT NULL, what TEXT NOT NULL, about TEXT, detail TEXT);
-- 2. Subscriptions that customers started at PayPal. account = which PayPal account of the owner takes the money.
CREATE TABLE IF NOT EXISTS paypal_subs (id TEXT PRIMARY KEY, email TEXT NOT NULL, account TEXT NOT NULL, plan TEXT, amount INTEGER, currency TEXT, status TEXT, next_at INTEGER, live INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS paypal_subs_email ON paypal_subs(email);
-- 3. What the payment company said about one line of "money": its number, what it kept, what is left, when it can go to the bank
CREATE TABLE IF NOT EXISTS money_more (id TEXT PRIMARY KEY, ref TEXT, method TEXT, net INTEGER, net_currency TEXT, rate TEXT, ready_at INTEGER, payout TEXT, hold TEXT, code TEXT, account TEXT, fee INTEGER, fee_currency TEXT);
CREATE INDEX IF NOT EXISTS money_more_ref ON money_more(ref);
-- 4. Transfers from PayPal or Stripe to the owner's bank. seen_at: the owner looked at the bank account and the money was there.
CREATE TABLE IF NOT EXISTS payouts (id TEXT PRIMARY KEY, way TEXT NOT NULL, at INTEGER NOT NULL, arrive INTEGER, amount INTEGER NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL, seen_at INTEGER);
-- 5. What the owner spent, typed in by the owner
CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, what TEXT NOT NULL, amount INTEGER NOT NULL, currency TEXT NOT NULL);
-- 6. Where an account is signed in: kind of phone or computer, country, when. No address.
CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT, country TEXT, way TEXT, first INTEGER NOT NULL, last INTEGER NOT NULL, ended INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS devices_user ON devices(user_id);
-- 7. Who said yes (or later no) to KC's news by email, when, and to which words
CREATE TABLE IF NOT EXISTS news (email TEXT PRIMARY KEY, yes INTEGER NOT NULL, at INTEGER NOT NULL, words TEXT NOT NULL);
