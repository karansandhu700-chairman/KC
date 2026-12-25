/* The owner's Money page tells the truth: every payment, refund and failed card is written once, from cards, Revolut and the app stores;
   test payments and the owner's own accounts never count; nobody else can read it. Stripe and RevenueCat are stand-ins here. */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { webcrypto as C, createHmac } from "node:crypto";
let good = 0,
  bad = 0;
const ok = (t, v, more) => {
  if (v) {
    good++;
    console.log("PASS " + t);
  } else {
    bad++;
    console.log("FAIL " + t + (more === undefined ? "" : ": " + JSON.stringify(more).slice(0, 400)));
  }
};
const log = console.log;
console.log = (...a) => {
  if (!String(a[0]).startsWith('{"at"')) log(...a);
};
const W = (await import(new URL("./worker.js", import.meta.url))).default,
  db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const st = (sql) => ({
  a: [],
  bind(...x) {
    this.a = x;
    return this;
  },
  first() {
    return db.prepare(sql).get(...this.a) || null;
  },
  run() {
    return { success: true, results: db.prepare(sql).all(...this.a) };
  },
  all() {
    return { results: db.prepare(sql).all(...this.a) };
  },
});
const HOME = "https://kc-app.pages.dev",
  WH = "whsec_test123",
  RC = "Bearer rc-secret-0123456789",
  kp = await C.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const env = {
  DB: { prepare: st, batch: async (s) => s.map((x) => x.run()) },
  SECRET: "s",
  OWNER_EMAIL: "the_owner@example.com",
  OWNER_SIGNUP: "on",
  ORIGINS: HOME,
  LIC_PRIVATE_KEY: JSON.stringify(await C.subtle.exportKey("jwk", kp.privateKey)),
  RC_WEBHOOK_AUTH: RC,
};
let ip = 1,
  ev = 1,
  stripeDown = false;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (!u.startsWith("https://api.stripe.com/v1/") || (o.method && o.method !== "GET")) throw new Error("unexpected address " + u);
  if (stripeDown) return Response.json({ error: { message: "down" } }, { status: 500 });
  const p = u.slice(26);
  if (p === "balance")
    return Response.json({ available: [{ currency: "usd", amount: 1200 }], pending: [{ currency: "usd", amount: 465 }] });
  if (p.startsWith("payouts?"))
    return Response.json({ data: [{ amount: 900, currency: "usd", status: "paid", arrival_date: 1766000000 }] });
  if (p.startsWith("balance_transactions?"))
    return Response.json({
      data: [
        { fee: 35, currency: "usd" },
        { fee: 172, currency: "usd" },
        { fee: 0, currency: "usd" },
      ],
      has_more: false,
    });
  return Response.json({});
};
const act = async (o) => {
  ip++;
  return (
    await W.fetch(
      new Request("https://kc.test/", {
        method: "POST",
        headers: { Origin: HOME, "CF-Connecting-IP": "10.0." + (ip >> 8) + "." + (ip & 255) },
        body: JSON.stringify(o),
      }),
      env,
      { waitUntil() {} },
    )
  ).json();
};
const card = async (type, object, live = true) => {
  const body = JSON.stringify({ id: "evt_" + ev++, type, livemode: live, data: { object } }),
    t = Math.floor(Date.now() / 1000);
  const r = await W.fetch(
    new Request("https://kc.test/stripe-webhook", {
      method: "POST",
      headers: {
        "Stripe-Signature": `t=${t},v1=${createHmac("sha256", WH)
          .update(t + "." + body)
          .digest("hex")}`,
      },
      body,
    }),
    env,
    { waitUntil() {} },
  );
  return r.status;
};
const shop = async (e) =>
  (
    await W.fetch(
      new Request("https://kc.test/store-webhook", {
        method: "POST",
        headers: { Authorization: RC },
        body: JSON.stringify({ event: { id: "rc" + ev++, environment: "PRODUCTION", ...e } }),
      }),
      env,
      { waitUntil() {} },
    )
  ).status;
const join = (name, more) =>
  act({ action: "signup", email: name, password: "Blue-river-77", name, country: "Testland", ...more });

/* people */
const boss = await join("the_owner@example.com");
const a = await join("anna@x.com", { from: "instagram" }),
  b = await join("ben@x.com", { from: "www.News.example.com" }),
  c = await join("cem@x.com", { from: "https://evil.example/?email=cem@x.com" }),
  d = await join("dina@x.com", { from: "instagram" });
await join("the_owner+shop@example.com", { from: "instagram" });
await join("theXowner+shop@example.com"); /* a stranger whose name only looks like the owner's */
ok("everyone could sign up", [boss, a, b, c, d].every((x) => x.ok), [boss, a, b, c, d]);
ok("a customer can't read the money", (await act({ action: "money", session: a.session })).ok === false);
ok("nobody can without signing in", (await act({ action: "money" })).ok === false);
const money = (days, more) => act({ action: "money", session: boss.session, days, ...more });
let m = await money(30);
ok("an empty shop shows zeros, not guesses", m.ok && !m.money.length && !m.paying.length && !m.income.length && m.stripe.on === false, m);
ok("the owner's own accounts are not customers", m.people.total === 5 && m.people.fresh === 5, m.people);
ok("where they came from: a word or a website's name", JSON.stringify(m.sources) === JSON.stringify([{ src: "instagram", n: 2, paid: 0 }, { src: "news.example.com", n: 1, paid: 0 }]), m.sources);

/* cards */
env.STRIPE_SECRET = "sk_live_abc";
env.STRIPE_WEBHOOK = WH;
const paid = (id, email, plan, cents, cur, customer) => ({ id, mode: "subscription", payment_status: "paid", customer, subscription: "sub_" + customer, amount_total: cents, currency: cur, metadata: { email, plan } });
await card("checkout.session.completed", paid("cs_1", "anna@x.com", "month", 500, "usd", "cus_a"));
await card("checkout.session.completed", paid("cs_1", "anna@x.com", "month", 500, "usd", "cus_a")); /* the same payment told twice */
await card("invoice.paid", { id: "in_2", billing_reason: "subscription_cycle", customer: "cus_a", subscription: "sub_cus_a", amount_paid: 500, currency: "usd" });
await card("checkout.session.completed", paid("cs_3", "ben@x.com", "year", 4900, "eur", "cus_b"));
await card("invoice.payment_failed", { id: "in_f", customer: "cus_a", amount_due: 500, currency: "usd" });
await card("invoice.payment_failed", { id: "in_f", customer: "cus_a", amount_due: 500, currency: "usd" });
await card("checkout.session.completed", paid("cs_test", "the_owner+shop@example.com", "month", 500, "usd", "cus_t"), false);
m = await money(30);
const sum = (kind, way, cur) => (m.money.find((x) => x.kind === kind && x.way === way && x.currency === cur) || { n: 0, sum: 0 });
ok("first payment and renewal: 10 dollars from 2 payments", sum("paid", "card", "usd").sum === 1000 && sum("paid", "card", "usd").n === 2, m.money);
ok("the yearly customer paid 49 euros", sum("paid", "card", "eur").sum === 4900);
ok("a card that failed twice is one failed payment", sum("failed", "card", "usd").n === 1);
ok("a test payment is not money", m.money.reduce((n, x) => n + (x.kind === "paid" ? x.n : 0), 0) === 3);
ok("two people pay now", m.paying.reduce((n, x) => n + x.n, 0) === 2, m.paying);
ok("the source shows who paid", m.sources.find((x) => x.src === "instagram").paid === 1, m.sources);
ok("Stripe's own numbers: waiting, sent to the bank, kept as fees", m.stripe.on && m.stripe.balance.available[0].amount === 1200 && m.stripe.payouts[0].status === "paid" && m.stripe.fees[0].amount === 207, m.stripe);
stripeDown = true;
m = await money(30);
ok("Stripe not answering: the rest still shows, and nothing is invented", m.ok && m.stripe.on && !m.stripe.balance && !m.stripe.fees && m.people.total === 5, m.stripe);
stripeDown = false;

/* money given back */
await card("charge.refunded", { id: "ch_a", customer: "cus_a", refunded: false, amount_refunded: 100, currency: "usd" });
m = await money(30);
ok("a part refund is in the books and she keeps Pro", sum("part", "card", "usd").sum === 100 && m.paying.reduce((n, x) => n + x.n, 0) === 2 && /Pro/.test(db.prepare("SELECT plan FROM users WHERE email='anna@x.com'").get().plan), m);
await card("charge.refunded", { id: "ch_a", customer: "cus_a", refunded: true, amount_refunded: 500, currency: "usd" });
m = await money(30);
ok("the full refund replaces the part, never both", sum("refund", "card", "usd").sum === 500 && !sum("part", "card", "usd").n, m.money);
ok("and she no longer counts as paying", m.paying.reduce((n, x) => n + x.n, 0) === 1 && db.prepare("SELECT plan FROM users WHERE email='anna@x.com'").get().plan === "Free", m.paying);
ok("the days add up to paid minus given back", m.income.find((x) => x.currency === "usd").sum === 500 && m.income.find((x) => x.currency === "eur").sum === 4900, m.income);

/* Revolut */
const claim = await act({ action: "claimPayment", session: c.session, plan: "month", cur: "eur" });
m = await money(30);
ok("a Revolut payment nobody checked is shown as waiting, not as income", claim.ok && m.waiting[0].sum === 500 && !sum("paid", "revolut", "eur").n, m.waiting);
const id = (await act({ action: "pendingPayments", session: boss.session })).claims[0].id;
await act({ action: "approvePayment", session: boss.session, id });
m = await money(30);
ok("approved: it is income, once", sum("paid", "revolut", "eur").sum === 500 && sum("paid", "revolut", "eur").n === 1 && !m.waiting.length, m.money);
await act({ action: "rejectPayment", session: boss.session, id });
m = await money(30);
ok("taken back: it is gone, and stays gone", !sum("paid", "revolut", "eur").n && !(await money(30)).money.some((x) => x.way === "revolut" && x.kind === "paid"), m.money);

/* app stores */
const buyer = (await act({ action: "storeUser", session: d.session })).id,
  buy = { app_user_id: buyer, product_id: "kc_pro_monthly", transaction_id: "tx1", store: "PLAY_STORE", currency: "EUR" };
await shop({ ...buy, type: "INITIAL_PURCHASE", price_in_purchased_currency: 4.99, commission_percentage: 0.15, purchased_at_ms: Date.now(), expiration_at_ms: Date.now() + 30 * 864e5 });
await shop({ ...buy, type: "INITIAL_PURCHASE", transaction_id: "tx-s", environment: "SANDBOX", price_in_purchased_currency: 4.99, expiration_at_ms: Date.now() + 3e5 });
m = await money(30);
ok("a store purchase with the store's part written beside it", sum("paid", "google", "eur").sum === 499 && sum("paid", "google", "eur").fee === 75 && sum("paid", "google", "eur").n === 1, m.money);
await shop({ ...buy, type: "CANCELLATION", cancel_reason: "UNSUBSCRIBE", price_in_purchased_currency: 0, expiration_at_ms: Date.now() + 30 * 864e5 });
m = await money(30);
ok("cancelling is not a refund", !sum("refund", "google", "eur").n);
await shop({ ...buy, type: "CANCELLATION", cancel_reason: "CUSTOMER_SUPPORT", price_in_purchased_currency: 0, currency: null, expiration_at_ms: Date.now() + 30 * 864e5 });
m = await money(30);
ok("a store refund without a price takes back what was paid", sum("refund", "google", "eur").sum === 499, m.money);

/* time */
db.prepare("UPDATE money SET at=? WHERE id='cs_3'").run(Date.now() - 40 * 864e5);
db.prepare("INSERT INTO money(id,at,email,way,kind,plan,amount,currency) VALUES('old',?,'cem@x.com','card','paid','month',500,'usd')").run(Date.now() - 40 * 864e5);
m = await money(30);
ok("last month's yearly payment still pays for today, an old monthly one doesn't", m.paying.length === 1 && m.paying[0].plan === "year" && !sum("paid", "card", "eur").n, m.paying);
m = await money(90);
ok("90 days show both", sum("paid", "card", "eur").sum === 4900 && sum("paid", "card", "usd").sum === 1500 && m.days === 90, m.money);
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 16).replace("T", " ") + " UTC";
db.prepare("UPDATE users SET created_at=?, last_active=? WHERE email='anna@x.com'").run(day(20), day(1));
db.prepare("UPDATE users SET created_at=?, last_active=? WHERE email='ben@x.com'").run(day(50), day(49));
m = await money(30);
ok("came back after a week: 1 of the 2 who could", m.people.older === 2 && m.people.back === 1 && m.people.before === 1 && m.people.active === 4, m.people);
ok("a year is counted by month", (await money(365)).signups.every((x) => /^\d{4}-\d\d$/.test(x.d)));
ok("a strange period becomes 30 days", (await money("9; DROP TABLE users")).days === 30);
const rows = (await money(90, { rows: 1 })).rows;
ok("the list for the accountant has every line", rows.length === db.prepare("SELECT COUNT(*) AS n FROM money").get().n && rows.every((x) => x.id && x.at && x.way && x.kind), rows.length);
await act({ action: "deleteAccount", session: d.session });
ok("a deleted account: where they came from is forgotten, the payment stays in the books", !db.prepare("SELECT 1 FROM came_from WHERE email='dina@x.com'").get() && db.prepare("SELECT COUNT(*) AS n FROM money WHERE way='google'").get().n === 2);
console.log(`\n${good} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
