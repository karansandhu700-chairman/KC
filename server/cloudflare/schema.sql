-- The whole database as it is today, for a brand-new server and for the tests.
-- To change it on the live server: add a numbered file to migrations/ AND make the same change here (front-test.mjs compares the two).
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, country TEXT, lang TEXT, tz TEXT, plan TEXT DEFAULT 'Free', pro_until TEXT, signin TEXT, created_at TEXT NOT NULL, last_active TEXT NOT NULL, status TEXT DEFAULT 'Active');
CREATE TABLE IF NOT EXISTS sync (user_id TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, k));
CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER DEFAULT 0, sent_count INTEGER DEFAULT 0, window_start INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS users_last_active ON users(last_active);
-- the owner's customer list and PDF sort by sign-up date
CREATE INDEX IF NOT EXISTS users_created ON users(created_at);

CREATE TABLE IF NOT EXISTS licences (
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  plan TEXT NOT NULL,
  stripe_session TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS licences_email ON licences(email);
-- "my latest licence": WHERE email=? ORDER BY created_at DESC LIMIT 1
CREATE INDEX IF NOT EXISTS licences_email_created ON licences(email, created_at);

CREATE TABLE IF NOT EXISTS passwords (
  email TEXT PRIMARY KEY,
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  rec_hash TEXT NOT NULL DEFAULT '',
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_usage (
  email TEXT NOT NULL,
  day TEXT NOT NULL,
  provider TEXT NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  tokens_in INTEGER NOT NULL DEFAULT 0,
  tokens_out INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (email, day, provider)
);
CREATE INDEX IF NOT EXISTS ai_usage_day ON ai_usage(day);

CREATE TABLE IF NOT EXISTS payment_claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  plan TEXT NOT NULL,
  amount TEXT NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  resolved_at INTEGER,
  resolved_by TEXT
);
CREATE INDEX IF NOT EXISTS pc_status ON payment_claims(status);
CREATE INDEX IF NOT EXISTS pc_email ON payment_claims(email);
-- owner's list (WHERE status=? ORDER BY created_at DESC) and the per-customer claim checks (WHERE email=? AND created_at>?)
CREATE INDEX IF NOT EXISTS pc_status_created ON payment_claims(status, created_at);
CREATE INDEX IF NOT EXISTS pc_email_created ON payment_claims(email, created_at);

CREATE TABLE IF NOT EXISTS app_errors (
  fp TEXT PRIMARY KEY,
  message TEXT NOT NULL,
  source TEXT,
  stack TEXT,
  page TEXT,
  ua TEXT,
  app_ver TEXT,
  steps TEXT,
  count INTEGER NOT NULL DEFAULT 1,
  users INTEGER NOT NULL DEFAULT 1,
  first_at INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
);
CREATE INDEX IF NOT EXISTS ae_status ON app_errors(status, last_at);

-- Stripe subscriptions: renew automatically each month or year; cancel any time in the billing page.
CREATE TABLE IF NOT EXISTS stripe_subs (email TEXT PRIMARY KEY, customer TEXT, subscription TEXT, plan TEXT, status TEXT, updated_at INTEGER);
CREATE INDEX IF NOT EXISTS stripe_subs_customer ON stripe_subs(customer);
CREATE TABLE IF NOT EXISTS stripe_events (id TEXT PRIMARY KEY, at INTEGER);
CREATE TABLE IF NOT EXISTS push_tokens (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL, platform TEXT, created_at INTEGER NOT NULL);
-- Per account (hashed id): when its email was proved, and the time before which every sign-in is void.
CREATE TABLE IF NOT EXISTS account_sec (user_id TEXT PRIMARY KEY, verified_at INTEGER, sessions_from INTEGER NOT NULL DEFAULT 0);
-- What KC keeps for itself: the AI models it uses now and what the daily check did (k = 'models').
CREATE TABLE IF NOT EXISTS kc_state (k TEXT PRIMARY KEY, v TEXT, at INTEGER);
-- Fingerprint or face sign-in: one row per phone or computer, public keys only.
CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, email TEXT NOT NULL, pub TEXT NOT NULL, alg INTEGER NOT NULL, host TEXT NOT NULL, device TEXT, counter INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, used_at INTEGER);
-- Questions and tickets that work exactly once. Emptied by itself after an hour.
CREATE TABLE IF NOT EXISTS once (k TEXT PRIMARY KEY, v TEXT, at INTEGER NOT NULL);
-- Two-step sign-in: the authenticator key is locked with the server's own secret, so a copy of this table opens nothing.
CREATE TABLE IF NOT EXISTS two_step (email TEXT PRIMARY KEY, secret TEXT NOT NULL, on_at INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0);
-- How often one address tried to sign in this hour, and answers kept for a request that is sent twice.
CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, n INTEGER, t INTEGER);
CREATE TABLE IF NOT EXISTS idem (k TEXT PRIMARY KEY, res TEXT, at INTEGER NOT NULL);
-- KC agent while KC is closed: the jobs a signed-in person asked to repeat, and what came out. The words (goal, notes, result)
-- are locked with the server's own secret, so a copy of these tables says nothing. Results are deleted after 14 days.
CREATE TABLE IF NOT EXISTS agent_jobs (user_id TEXT NOT NULL, id TEXT NOT NULL, email TEXT NOT NULL, body TEXT NOT NULL, tz TEXT, every INTEGER NOT NULL, next_at INTEGER NOT NULL, wait_until INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, seen_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id));
CREATE INDEX IF NOT EXISTS agent_jobs_next ON agent_jobs(next_at);
CREATE TABLE IF NOT EXISTS agent_results (user_id TEXT NOT NULL, job TEXT NOT NULL, at INTEGER NOT NULL, ok INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY (user_id, job, at));
-- addresses where a copy of KC was opened; only the address, never who (worker.js, copySeen)
CREATE TABLE IF NOT EXISTS copies (host TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 1, done INTEGER NOT NULL DEFAULT 0);
-- every payment, refund and failed card, written once, so the owner's Money page shows what really happened (worker.js, moneyAdd)
-- amount is in hundredths of the currency. way: card, paypal, revolut, apple, google. kind: paid, refund (all of it), part (some of it), wait (the company holds it), failed, void (never arrived)
CREATE TABLE IF NOT EXISTS money (id TEXT PRIMARY KEY, at INTEGER NOT NULL, email TEXT, way TEXT NOT NULL, kind TEXT NOT NULL, plan TEXT, amount INTEGER NOT NULL DEFAULT 0, currency TEXT, fee INTEGER);
CREATE INDEX IF NOT EXISTS money_at ON money(at);
CREATE INDEX IF NOT EXISTS money_email ON money(email, at);
-- where a new customer came from: a website's name or the word behind ?from= in a link, never a full address
CREATE TABLE IF NOT EXISTS came_from (email TEXT PRIMARY KEY, src TEXT NOT NULL, at INTEGER NOT NULL);
-- The 14 days in which a person may change their mind: what they agreed to when paying, and each withdrawal with what goes back
CREATE TABLE IF NOT EXISTS withdrawals (id TEXT PRIMARY KEY, at INTEGER NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, said TEXT NOT NULL, known INTEGER NOT NULL DEFAULT 0, way TEXT, plan TEXT, paid_at INTEGER, amount INTEGER, currency TEXT, back INTEGER, status TEXT NOT NULL DEFAULT 'new', done_at INTEGER);
CREATE TABLE IF NOT EXISTS consents (email TEXT NOT NULL, at INTEGER NOT NULL, plan TEXT, words TEXT NOT NULL, PRIMARY KEY (email, at));
-- How often a day KC was opened, something was asked, Plans was looked at and somebody went to pay. A number for each day, never who.
CREATE TABLE IF NOT EXISTS steps (day TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what));
-- Every change of money, prices, customers or security, for good. detail is a short sentence and never holds a key.
CREATE TABLE IF NOT EXISTS owner_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, area TEXT NOT NULL, what TEXT NOT NULL, about TEXT, detail TEXT);
-- Subscriptions that customers started at PayPal. account = which PayPal account of the owner takes the money.
CREATE TABLE IF NOT EXISTS paypal_subs (id TEXT PRIMARY KEY, email TEXT NOT NULL, account TEXT NOT NULL, plan TEXT, amount INTEGER, currency TEXT, status TEXT, next_at INTEGER, live INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS paypal_subs_email ON paypal_subs(email);
-- What the payment company said about one line of "money": its number, what it kept, what is left, when it can go to the bank
CREATE TABLE IF NOT EXISTS money_more (id TEXT PRIMARY KEY, ref TEXT, method TEXT, net INTEGER, net_currency TEXT, rate TEXT, ready_at INTEGER, payout TEXT, hold TEXT, code TEXT, account TEXT, fee INTEGER, fee_currency TEXT);
CREATE INDEX IF NOT EXISTS money_more_ref ON money_more(ref);
-- Transfers from PayPal or Stripe to the owner's bank. seen_at: the owner looked at the bank account and the money was there.
CREATE TABLE IF NOT EXISTS payouts (id TEXT PRIMARY KEY, way TEXT NOT NULL, at INTEGER NOT NULL, arrive INTEGER, amount INTEGER NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL, seen_at INTEGER);
-- What the owner spent, typed in by the owner
CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, what TEXT NOT NULL, amount INTEGER NOT NULL, currency TEXT NOT NULL);
-- Where an account is signed in: kind of phone or computer, country, when. No address.
CREATE TABLE IF NOT EXISTS devices (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT, country TEXT, way TEXT, first INTEGER NOT NULL, last INTEGER NOT NULL, ended INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS devices_user ON devices(user_id);
-- Who said yes (or later no) to KC's news by email, when, and to which words
CREATE TABLE IF NOT EXISTS news (email TEXT PRIMARY KEY, yes INTEGER NOT NULL, at INTEGER NOT NULL, words TEXT NOT NULL);
-- Phone numbers that people added to their account and proved with a code. With one they can sign in and set a new password.
-- An account made with a phone number has the number itself in users.email and needs no line here. Only adds a table.
CREATE TABLE IF NOT EXISTS phones (phone TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, at INTEGER NOT NULL);
-- Reminders while KC is closed: only when, never what (function remindTick). remind_told: when this person was last woken for one.
CREATE TABLE IF NOT EXISTS reminders (user_id TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL, r TEXT NOT NULL DEFAULT '', dom INTEGER NOT NULL DEFAULT 0, tz TEXT NOT NULL DEFAULT 'UTC', PRIMARY KEY (user_id, id));
CREATE INDEX IF NOT EXISTS reminders_at ON reminders(at);
CREATE TABLE IF NOT EXISTS remind_told (user_id TEXT PRIMARY KEY, at INTEGER NOT NULL);
-- Lists shared by link: locked on the person's device, the key is only in the link (functions listShare, listGet, listPut). Gone after 400 days without a change.
CREATE TABLE IF NOT EXISTS shared_lists (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, proof TEXT NOT NULL, body TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL);
