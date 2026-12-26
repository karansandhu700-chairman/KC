/* The owner's panel: customers (find, look, pause, gift, delete, download), the way of a card payment to the bank, costs, the
   history, where an account is signed in, and that a stolen sign-in can't touch any of it. Stripe is a stand-in here. */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { webcrypto as C, createHmac } from "node:crypto";
let good = 0,
  bad = 0;
const log = console.log,
  said = [];
const ok = (t, v, more) => {
  if (v) good++;
  else bad++;
  log((v ? "PASS " : "FAIL ") + t + (v || more === undefined ? "" : ": " + JSON.stringify(more).slice(0, 500)));
};
console.log = (...a) => {
  if (!String(a[0]).startsWith('{"at"')) log(...a);
};
console.error = (...a) => /Warning/.test(a.join(" ")) || said.push(a.join(" "));
const W = (await import(new URL("./worker.js", import.meta.url))).default,
  db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const st = (sql) => ({
  a: [],
  bind(...x) {
    this.a = x;
    return this;
  },
  async first() {
    return db.prepare(sql).get(...this.a) || null;
  },
  async run() {
    return { success: true, results: db.prepare(sql).all(...this.a) };
  },
  async all() {
    return { results: db.prepare(sql).all(...this.a) };
  },
});
const HOME = "https://kc-app.pages.dev",
  KEY = "sk_live_" + "a1B2".repeat(12),
  WH = "whsec_new",
  kp = await C.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const env = {
  DB: {
    prepare: st,
    batch: async (s) => {
      const r = [];
      for (const x of s) r.push(await x.run());
      return r;
    },
  },
  SECRET: "s",
  OWNER_EMAIL: "the_owner@example.com",
  OWNER_SIGNUP: "on",
  ORIGINS: HOME,
  LIC_PRIVATE_KEY: JSON.stringify(await C.subtle.exportKey("jwk", kp.privateKey)),
};
const soon = Math.floor(Date.now() / 1000) + 3 * 86400,
  past = Math.floor(Date.now() / 1000) - 86400;
let moves = [],
  lines = [];
const S = [];
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (!u.startsWith("https://api.stripe.com/v1/")) throw new Error("unexpected address " + u);
  const p = u.slice(26),
    b = o.body ? Object.fromEntries(new URLSearchParams(o.body)) : null,
    method = o.method || "GET";
  S.push([method, p, b, o.headers]);
  if (p === "account") return Response.json({ country: "HU", default_currency: "huf", charges_enabled: true, payouts_enabled: true, requirements: { currently_due: [] }, settings: { payouts: { schedule: { interval: "daily", delay_days: 7 } } }, external_accounts: { data: [{ bank_name: "Sample Bank", last4: "4321", currency: "huf", country: "HU", status: "verified" }] } });
  if (p === "balance") return Response.json({ available: [{ currency: "huf", amount: 0 }], pending: [{ currency: "huf", amount: 152300 }] });
  if (p.startsWith("payouts?")) return Response.json({ data: moves });
  if (p.startsWith("balance_transactions?")) return Response.json({ data: p.includes("payout=") ? lines.filter((x) => x.payout === /payout=(\w+)/.exec(p)[1]) : lines });
  if (p === "webhook_endpoints" && method === "POST") return Response.json({ id: "we_1", secret: WH });
  if (p.startsWith("webhook_endpoints")) return Response.json({ data: [] });
  if (p.startsWith("charges/")) return Response.json({ id: p.slice(8), invoice: "in_first" });
  if (p.startsWith("checkout/sessions/cs_")) return Response.json({ id: "cs_1", invoice: "in_first" });
  if (p.startsWith("invoices/")) return Response.json({ id: "in_first", payment_intent: "pi_1" });
  return Response.json({ id: "x_1", url: "https://checkout.stripe.com/x" });
};
let ip = 1;
const act = async (o) => {
  ip++;
  const r = await W.fetch(new Request("https://kc.test/", { method: "POST", headers: { Origin: HOME, "CF-Connecting-IP": "10.0." + (ip >> 8) + "." + (ip & 255), "CF-IPCountry": "DE" }, body: JSON.stringify(o) }), env, { waitUntil() {} });
  return { status: r.status, ...(await r.json()) };
};
let evn = 1;
const card = async (type, object, live = true) => {
  const body = JSON.stringify({ id: "evt_" + evn++, type, livemode: live, data: { object } }),
    t = Math.floor(Date.now() / 1000);
  return (await W.fetch(new Request("https://kc.test/stripe-webhook", { method: "POST", headers: { "Stripe-Signature": `t=${t},v1=${createHmac("sha256", WH).update(t + "." + body).digest("hex")}` }, body }), env, { waitUntil() {} })).status;
};
const row = (sql, ...a) => db.prepare(sql).get(...a),
  rows = (sql, ...a) => db.prepare(sql).all(...a),
  user = (e) => row("SELECT * FROM users WHERE email=?", e),
  join = (email, more) => act({ action: "signup", email, password: "Blue-river-77", dev: "Windows computer", ...more });
let r;

/* ---------- signing in, devices, news ---------- */
const owner = await join("the_owner@example.com", { name: "The Owner" }),
  anna = await join("anna@example.com", { name: "Anna 100%_Real", country: "Germany", news: true, dev: "Android phone <b>" }),
  bo = await join("bo@example.com", { name: "Bo", country: "Kenya" });
ok("who ticked the box for news is written down with the words, nobody else", rows("SELECT * FROM news").length === 1 && /by email/.test(row("SELECT words FROM news WHERE email='anna@example.com'").words));
r = await act({ action: "news", session: anna.session, yes: false });
ok("one tap and it is off", r.ok && r.yes === false && row("SELECT yes FROM news").yes === 0);
await act({ action: "news", session: anna.session, yes: true });
const anna2 = await act({ action: "login", email: "anna@example.com", password: "Blue-river-77", dev: "iPhone", short: true });
r = await act({ action: "devices", session: anna.session });
ok("both places are listed, this one marked, no address kept", r.rows.length === 2 && r.rows.some((d) => d.id === r.here) && r.rows.every((d) => d.country === "DE") && r.rows.some((d) => d.name === "Android phone b") && !JSON.stringify(rows("SELECT * FROM devices")).includes("10.0."), r);
const body = (s) => JSON.parse(atob(s.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")));
ok("on a shared computer the sign-in ends the same day", body(anna2.session).x - Date.now() < 13 * 36e5 && body(anna.session).x - Date.now() > 80 * 864e5);
r = await act({ action: "devices", session: bo.session, end: r.here });
ok("nobody can sign out somebody else", r.ok && (await act({ action: "ping", session: anna.session })).ok);
const other = (await act({ action: "devices", session: anna.session })).rows.find((d) => d.name === "iPhone").id;
await act({ action: "devices", session: anna.session, end: other });
ok("one place signed out, the other stays", (await act({ action: "ping", session: anna2.session })).status === 401 && (await act({ action: "ping", session: anna.session })).ok);
const anna3 = await act({ action: "login", email: "anna@example.com", password: "Blue-river-77", dev: "iPad" });
r = await act({ action: "devices", session: anna3.session, all: true, dev: "iPad" });
ok("signed out everywhere, except here", r.ok && (await act({ action: "ping", session: anna.session })).status === 401 && (await act({ action: "ping", session: anna3.session })).status === 401 && (await act({ action: "ping", session: r.session })).ok && (await act({ action: "devices", session: r.session })).rows.length === 1);
const annaS = r.session;

/* ---------- the owner's proof ---------- */
const boss0 = (o) => act({ session: owner.session, ...o });
ok("just signed in counts as proof", !!(await boss0({ action: "ownerProof", fresh: true })).proof);
/* the same sign-in a day later, as somebody who stole it would have it */
const p = body(owner.session);
p.m -= 864e5;
const b64 = btoa(JSON.stringify(p)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  old = b64 + "." + createHmac("sha256", "s").update(b64).digest("base64url");
r = await act({ action: "ownerProof", session: old, fresh: true });
ok("an old sign-in doesn't", !r.proof && r.can && r.can.fresh === false, r);
ok("and it can't add its own fingerprint", /Confirm it/.test((await act({ action: "passAdd", session: old })).error));
db.prepare("DELETE FROM passwords WHERE email='the_owner@example.com'").run();
ok("or set a password where there was none", /Confirm it/.test((await act({ action: "changePassword", session: old, password: "Stolen-river-99" })).error) && !row("SELECT 1 FROM passwords WHERE email='the_owner@example.com'"));
r = await boss0({ action: "changePassword", password: "Green-river-88", proof: (await boss0({ action: "ownerProof", fresh: true })).proof });
ok("the owner can", r.ok, r);
owner.session = r.session;
r = await boss0({ action: "ownerProof", password: "Green-river-88" });
const proof = r.proof,
  boss = (o) => boss0({ proof, ...o });
ok("the password is proof", !!proof, r);
ok("a proof with another end is refused", /Confirm it/.test((await boss0({ action: "shopSet", sale: "month:off", proof: proof.slice(0, -2) + "xx" })).error));
for (let i = 0; i < 5; i++) await boss0({ action: "ownerProof", password: "nope-nope-" + i });
ok("five wrong passwords close the door for a while", /Too many wrong tries/.test((await boss0({ action: "ownerProof", password: "Green-river-88" })).error));

/* ---------- cards ---------- */
r = await boss({ action: "payConnect", way: "card", secret: KEY });
ok("Stripe connected from the panel", r.ok && r.ways.find((w) => w.id === "card").works && r.ways.find((w) => w.id === "card").says.bank.last4 === "4321", r.ways);
r = await act({ action: "checkout", session: bo.session, plan: "month", cur: "usd", shown: 500, agreed: true, origin: HOME });
ok("a card payment page", r.ok && r.url.includes("stripe"), r);
await card("checkout.session.completed", { id: "cs_1", payment_status: "paid", mode: "subscription", customer: "cus_1", subscription: "sub_1", invoice: "in_first", amount_total: 500, currency: "usd", metadata: { email: "bo@example.com", plan: "month" } });
ok("Pro is on", user("bo@example.com").plan === "Pro monthly");
r = await boss({ action: "earned" });
ok("paid, and nothing more is claimed about it", r.rows[0].stage === "paid" && r.rows[0].fee === null && r.sums[0].paid === 500 && r.sums[0].feeKnown === 0, r.rows[0]);
lines = [{ type: "charge", net: 152300, fee: 18200, amount: 170500, currency: "huf", exchange_rate: 341, available_on: soon, source: { id: "ch_1", invoice: "in_first", payment_intent: "pi_1" } }];
await boss({ action: "settleNow", force: true });
r = await boss({ action: "earned" });
ok("Stripe says what it kept and when it is free", r.rows[0].stage === "soon" && r.rows[0].fee === 18200 && r.rows[0].fee_currency === "huf" && r.rows[0].net === 152300 && r.rows[0].rate === "341", r.rows[0]);
lines[0].available_on = past;
lines[0].payout = "po_1";
moves = [{ id: "po_1", created: past, arrival_date: past, amount: 152300, currency: "huf", status: "in_transit", automatic: true }];
await boss({ action: "settleNow", force: true });
r = await boss({ action: "earned" });
ok("on its way to the bank", r.rows[0].stage === "moving" && r.rows[0].payout === "po_1", r.rows[0]);
ok("the owner can't confirm what was not sent yet", /not marked as sent/.test((await boss({ action: "arrived", id: "po_1" })).error));
moves[0].status = "paid";
await boss({ action: "settleNow", force: true });
r = await boss({ action: "earned" });
ok("Stripe calls it paid: KC says 'sent', not 'in your bank'", r.rows[0].stage === "sent", r.rows[0]);
await boss({ action: "arrived", id: "po_1" });
r = await boss({ action: "earned" });
ok("after the owner looked at the bank it is", r.rows[0].stage === "bank", r.rows[0]);
await card("charge.dispute.created", { id: "dp_1", charge: "ch_1", amount: 500, currency: "usd", status: "needs_response" });
r = await boss({ action: "owner" });
ok("a dispute is on the first page", r.disputes === 1, r.disputes);
await card("charge.dispute.closed", { id: "dp_1", charge: "ch_1", amount: 500, currency: "usd", status: "won" });
ok("and gone when it is won", (await boss({ action: "owner" })).disputes === 0);
await card("customer.subscription.updated", { id: "sub_1", customer: "cus_1", status: "active", cancel_at_period_end: true });
ok("cancelled for the end of the month is known", row("SELECT status FROM stripe_subs WHERE email='bo@example.com'").status === "ending");
const di = await join("di@example.com");
S.length = 0;
r = await act({ action: "checkout", session: di.session, plan: "year", once: true, cur: "eur", shown: 4900, origin: HOME });
ok("a year once by card, no subscription", r.ok && S[0][2].mode === "payment" && !("line_items[0][price_data][recurring][interval]" in S[0][2]), S[0]);
await card("checkout.session.completed", { id: "cs_2", payment_status: "paid", mode: "payment", customer: "cus_2", payment_intent: "pi_2", amount_total: 4900, currency: "eur", metadata: { email: "di@example.com", plan: "year", once: "1" } });
ok("it gives a year and starts no subscription", user("di@example.com").plan === "Pro yearly" && !row("SELECT 1 FROM stripe_subs WHERE email='di@example.com'"));
await boss({ action: "shopSet", code: "HELLO20", offer: 20 });
S.length = 0;
const ed = await join("ed@example.com");
r = await act({ action: "checkout", session: ed.session, plan: "month", cur: "usd", code: "HELLO20", shown: 400, origin: HOME });
ok("a code takes its part off the first card payment only", r.ok && S[0][1] === "coupons" && S[0][2].amount_off === "100" && S[0][2].duration === "once" && S[1][2]["discounts[0][coupon]"] === S[0][2].id && S[1][2]["line_items[0][price_data][unit_amount]"] === "500", S.slice(0, 2));

/* ---------- customers ---------- */
r = await boss({ action: "people" });
ok("the list, newest first, with the countries to choose from", r.ok && r.total === 5 && r.rows.length === 5 && r.countries.length === 3, [r.total, r.countries]);
const boRow = r.rows.find((x) => x.email === "bo@example.com");
ok("what each one paid, by currency", boRow.bought === 1 && boRow.spent[0].sum === 500 && boRow.spent[0].currency === "usd" && boRow.pro === 1 && boRow.card === "ending", boRow);
ok("nothing secret in it", !/password|hash|salt|KC-|10\.0\./.test(JSON.stringify(r)), JSON.stringify(r).match(/password|hash|salt|KC-|10\.0\./));
ok("search by a part of the name, signs included", (await boss({ action: "people", find: "100%_r" })).rows.length === 1 && (await boss({ action: "people", find: "%" })).rows.length === 1);
ok("filters", (await boss({ action: "people", show: "paid" })).total === 2 && (await boss({ action: "people", show: "free" })).total === 3 && (await boss({ action: "people", show: "news" })).total === 1 && (await boss({ action: "people", country: "Kenya" })).total === 1 && (await boss({ action: "people", show: "' OR 1=1 --" })).total === 5);
ok("pages", (await boss({ action: "people", limit: 2, offset: 4 })).rows.length === 1);
r = await boss({ action: "person", who: "bo@example.com" });
ok("one customer: payments, sign-ins, what was agreed", r.ok && r.payments.length === 1 && r.devices.length === 1 && r.agreed.length === 1 && r.ways.password === true, r);
await boss({ action: "personDo", who: "bo@example.com", what: "note", text: "Asked how to export." });
ok("a note stays with them", (await boss({ action: "person", who: "bo@example.com" })).log[0].detail === "Asked how to export.");
r = await boss0({ action: "personDo", who: "bo@example.com", what: "pause" });
ok("pausing needs the proof", /Confirm it/.test(r.error), r);
r = await boss({ action: "personDo", who: "bo@example.com", what: "pause" });
ok("paused: out at once and no way back in", r.ok && (await act({ action: "ping", session: bo.session })).status === 401 && /paused/.test((await act({ action: "login", email: "bo@example.com", password: "Blue-river-77" })).error));
await boss({ action: "personDo", who: "bo@example.com", what: "restore" });
ok("restored", (await act({ action: "login", email: "bo@example.com", password: "Blue-river-77" })).ok && user("bo@example.com").plan === "Pro monthly");
ok("the owner can't pause or delete themselves here", /your own account/.test((await boss({ action: "personDo", who: "the_owner@example.com", what: "delete" })).error));
r = await boss({ action: "personDo", who: "anna@example.com", what: "gift", days: 30 });
ok("30 days of Pro as a gift, and it is not income", r.ok && user("anna@example.com").plan === "Pro monthly" && !row("SELECT 1 FROM money WHERE email='anna@example.com'"), r);
r = await act({ action: "getLicence", session: annaS });
ok("her app gets the code", /^KC-/.test(r.code || ""), r);
await boss({ action: "personDo", who: "anna@example.com", what: "endpro" });
ok("and ends when the owner ends it", user("anna@example.com").plan === "Free" && (await act({ action: "getLicence", session: annaS })).code === null);
S.length = 0;
r = await boss({ action: "personDo", who: "bo@example.com", what: "refund", id: "cs_1", part: "2.5" });
ok("a part of a card payment goes back through Stripe, once", r.ok && S.at(-1)[1] === "refunds" && S.at(-1)[2].payment_intent === "pi_1" && S.at(-1)[2].amount === "250" && S.at(-1)[3]["Idempotency-Key"].startsWith("kc-back-cs_1"), S.at(-1));
ok("the books wait for Stripe's own word", rows("SELECT 1 FROM money WHERE kind IN ('part','refund')").length === 0);
r = await boss({ action: "peopleFile" });
ok("the whole list for a file, and that is written down", r.rows.length === 5 && !!row("SELECT 1 FROM owner_log WHERE what='list downloaded'"));
await boss({ action: "personDo", who: "ed@example.com", what: "delete" });
ok("deleted: account, sign-ins and password are gone, the history holds no name", !user("ed@example.com") && !row("SELECT 1 FROM passwords WHERE email='ed@example.com'") && !JSON.stringify(rows("SELECT * FROM owner_log")).includes("ed@example.com"));
/* somebody wants their money back within 14 days */
const bo2 = await act({ action: "login", email: "bo@example.com", password: "Blue-river-77" });
S.length = 0;
r = await act({ action: "withdraw", session: bo2.session, name: "Bo", said: "KC Pro" });
ok("withdrawing stops the card at once", r.ok && r.ended && S.some((x) => x[0] === "DELETE" && x[1] === "subscriptions/sub_1"), r);
r = await boss({ action: "withdrawals", send: r.id });
ok("the owner sends the money back from KC and it is done", r.ok && r.rows[0].status === "done" && S.at(-1)[1] === "refunds" && user("bo@example.com").plan === "Free", [r, S.at(-1)]);

/* ---------- costs, limits, history ---------- */
r = await boss({ action: "cost", what: "Domain", amount: "11.90", cur: "eur", day: "2026-12-01" });
ok("a cost", r.costs[0].amount === 1190 && r.costs[0].what === "Domain", r);
ok("and off again", (await boss({ action: "cost", drop: r.costs[0].id })).costs.length === 0);
r = await boss({ action: "shopSet", limits: JSON.stringify({ free: 60, trial: 7 }) });
ok("limits change without code", r.limits.free === 60 && r.limits.trial === 7 && r.limits.pro === 300 && (await act({ action: "payConfig" })).limits.trial === 7, r.limits);
ok("not to nonsense", /out of range/.test((await boss({ action: "shopSet", limits: JSON.stringify({ free: 99999 }) })).error) && /fewer answers/.test((await boss({ action: "shopSet", limits: JSON.stringify({ pro: 20 }) })).error));
r = await boss({ action: "ownerLog", area: "customer", limit: 5 });
ok("the history, newest first, in pages", r.rows.length === 5 && r.more === true && r.rows[0].id > r.rows[4].id);
ok("nothing can delete from the history", !/DELETE FROM owner_log/.test(fs.readFileSync(new URL("./worker.js", import.meta.url), "utf8")));
await boss({ action: "payPrefer", way: "card", on: false });
ok("cards off for new customers", (await act({ action: "payConfig" })).card === false && /switched off/.test((await act({ action: "checkout", session: annaS, plan: "month" })).error));
const kept = await card("invoice.paid", { id: "in_2", billing_reason: "subscription_cycle", customer: "cus_1", subscription: "sub_1", amount_paid: 500, currency: "usd" });
ok("a renewal of an old customer still counts", kept === 200 && !!row("SELECT 1 FROM money WHERE id='in_2'"));
ok("no word of a computer in any answer", !said.length, said.slice(0, 3));
log(`${good} checks passed${bad ? ", " + bad + " failed" : ""}`);
process.exit(bad ? 1 : 0);
