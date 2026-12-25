/* Tries KC's real payment code with the real Stripe in TEST mode: no money moves, a live key is refused. A pretend customer on a
   Stripe test clock buys KC Pro, a month passes, the card is charged again, the money goes back, the subscription ends. Every event
   is Stripe's own; only its delivery to KC's webhook is done here, signed the way Stripe signs. Paying goes through Stripe's API
   with its test card, because its payment page (rightly) refuses robots. Everything made in Stripe is deleted again at the end.
     STRIPE_KEY=sk_test_... node server/cloudflare/real-stripe.mjs [month|year] [usd|eur|inr|gbp|aed] */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { createHmac } from "node:crypto";
const [plan = "month", cur = "eur"] = process.argv.slice(2),
  KEY = process.env.STRIPE_KEY || "",
  HOOK = "whsec_only_for_this_try",
  MAIL = "owner+test@example.com",
  SITE = "https://kc-app.pages.dev";
if (!/^(sk|rk)_test_/.test(KEY)) {
  console.log("Use: STRIPE_KEY=sk_test_... node server/cloudflare/real-stripe.mjs month eur");
  process.exit(2);
}
const api = async (path, body, method = body ? "POST" : "GET") => {
  const r = await fetch("https://api.stripe.com/v1/" + path, {
      method,
      headers: { Authorization: "Bearer " + KEY },
      ...(body ? { body: new URLSearchParams(body) } : {}),
    }),
    j = await r.json();
  if (!r.ok) throw new Error(path.split("?")[0] + ": " + (j.error && j.error.message));
  return j;
};
const wait = (ms) => new Promise((z) => setTimeout(z, ms));
if ((await api("balance")).livemode !== false) {
  console.log("This is a live key: stopped, nothing was done.");
  process.exit(1);
}
const worker = (await import(new URL("./worker.js", import.meta.url))).default,
  db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const statement = (sql) => ({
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
const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const env = {
  DB: { prepare: statement, batch: async (s) => s.map((x) => x.run()) },
  SECRET: "only-for-this-try",
  OWNER_EMAIL: "owner@example.com",
  OWNER_SIGNUP: "on",
  GOOGLE_CLIENT_ID: "x",
  ORIGINS: SITE,
  ...(process.env.SETUP ? {} : { STRIPE_SECRET: KEY, STRIPE_WEBHOOK: HOOK }),
  LIC_PRIVATE_KEY: JSON.stringify(await crypto.subtle.exportKey("jwk", pair.privateKey)),
};
const post = (path, headers, body) => worker.fetch(new Request("https://w" + path, { method: "POST", headers, body }), env, { waitUntil() {} });
const call = async (o) => (await post("/", { Origin: SITE, "Content-Type": "application/json" }, JSON.stringify(o))).json();
const person = () => db.prepare("SELECT plan, pro_until FROM users WHERE email=?").get(MAIL);
let bad = 0,
  customer = "",
  clock = "";
const ok = (t, good, more) => {
  if (!good) bad++;
  console.log((good ? "ok   " : "FAIL ") + t + (more === undefined ? "" : ": " + (typeof more === "string" ? more : JSON.stringify(more))));
};
const told = new Set();
/* hands KC every event Stripe made for this customer since the last time, oldest first */
async function deliver() {
  const list = (await api("events?limit=80")).data.filter((e) => e.data.object.customer === customer && !told.has(e.id)).reverse(),
    seen = [];
  for (const e of list) {
    told.add(e.id);
    const body = JSON.stringify(e),
      t = Math.floor(Date.now() / 1000),
      sign = createHmac("sha256", HOOK).update(t + "." + body).digest("hex"),
      r = await post("/stripe-webhook", { "Stripe-Signature": `t=${t},v1=${sign}` }, body);
    if (!r.ok) ok("KC accepts " + e.type, false, (await r.text()).slice(0, 160));
    seen.push(e.type);
  }
  return seen;
}
const until = async (type, tries = 14) => {
  const all = [];
  for (let i = 0; i < tries; i++) {
    all.push(...(await deliver()));
    if (all.includes(type)) return true;
    await wait(1500);
  }
  return false;
};
try {
  const me = await call({ action: "signup", email: MAIL, password: "Blue-river-77", name: "Try", country: "Test" });
  await call({ action: "subscription", session: me.session });
  if (process.env.SETUP) {
    /* SETUP=1: the owner's page "Card payments" with the real Stripe. What it makes there is deleted again. */
    const boss = await call({ action: "signup", email: env.OWNER_EMAIL, password: "Blue-river-77", name: "Owner", country: "Test" });
    const on = await call({ action: "stripeSetup", session: boss.session, key: process.env.SETUP });
    ok("one key switches card payments on", on.ok && on.on, on);
    ok("KC's report address is at Stripe", (await api("webhook_endpoints?limit=100")).data.filter((h) => h.url === "https://w/stripe-webhook").length === 1);
    const again = await call({ action: "stripeSetup", session: boss.session, key: process.env.SETUP });
    ok("doing it twice leaves one", again.ok && (await api("webhook_endpoints?limit=100")).data.filter((h) => h.url === "https://w/stripe-webhook").length === 1, again.error);
    ok("the card button shows for the owner's test address", (await call({ action: "payConfig", session: me.session })).card === true);
    const off = await call({ action: "stripeSetup", session: boss.session, off: true });
    ok("and off again", off.ok && !off.on && !(await api("webhook_endpoints?limit=100")).data.some((h) => h.url === "https://w/stripe-webhook"), off.error);
    throw null;
  }
  clock = (await api("test_helpers/test_clocks", { frozen_time: String(Math.floor(Date.now() / 1000)), name: "KC try" })).id;
  customer = (await api("customers", { email: MAIL, test_clock: clock })).id;
  db.prepare("INSERT INTO stripe_subs(email,customer,status,updated_at) VALUES(?,?,'canceled',0)").run(MAIL, customer);
  const o = await call({ action: "checkout", session: me.session, plan, cur, origin: SITE });
  ok("KC opens Stripe's payment page", o.ok && new URL(o.url).host === "checkout.stripe.com", o.error);
  const id = o.url.match(/cs_test_\w+/)[0],
    s = await api("checkout/sessions/" + id);
  ok("with the price KC shows", s.currency === cur, s.amount_total / 100 + " " + s.currency.toUpperCase());
  ok("and no converted price", !(s.adaptive_pricing && s.adaptive_pricing.enabled));
  const card = (await api("payment_methods", { type: "card", "card[token]": "tok_visa", "billing_details[email]": MAIL, "billing_details[name]": "Test Person", "billing_details[address][country]": "HU" })).id;
  await api("payment_pages/" + id + "/confirm", { payment_method: card, expected_amount: String(s.amount_total) });
  ok("the payment reaches KC", await until("checkout.session.completed"));
  const first = person();
  ok("Pro is on", /^Pro/.test(first.plan), first);
  ok("with a licence code", !!(await call({ action: "getLicence", session: me.session })).code);
  const again = await call({ action: "checkout", session: me.session, plan, cur, origin: SITE });
  ok("a second purchase opens the customer's own page instead", again.portal === true, again.error);
  const sub = (await api("checkout/sessions/" + id)).subscription;
  await api("test_helpers/test_clocks/" + clock + "/advance", { frozen_time: String(Math.floor(Date.now() / 1000) + (plan === "year" ? 366 : 32) * 86400 + 7200) });
  let paid = false;
  const codes = () => db.prepare("SELECT COUNT(*) AS n FROM licences WHERE email=?").get(MAIL).n;
  for (let i = 0; i < 16 && !paid; i++) {
    await wait(2000);
    await deliver();
    paid = codes() > 1;
  }
  ok("after the first " + plan + " the renewal gives Pro again by itself", paid, codes() + " codes");
  const charges = (await api("charges?limit=5&customer=" + customer)).data.filter((c) => c.paid);
  ok("Stripe charged twice", charges.length === 2, charges.map((c) => c.amount / 100 + " " + c.currency).join(", "));
  await api("refunds", { charge: charges[0].id });
  ok("money given back reaches KC", await until("charge.refunded"));
  ok("and Pro is off", person().plan === "Free", person());
  await api("subscriptions/" + sub, null, "DELETE");
  ok("the cancellation reaches KC", await until("customer.subscription.deleted"));
  ok("and nothing more is charged", db.prepare("SELECT status FROM stripe_subs WHERE email=?").get(MAIL).status === "canceled");
} catch (e) {
  if (e) ok("no surprises", false, e.message);
} finally {
  if (clock) await api("test_helpers/test_clocks/" + clock, null, "DELETE").catch(() => {});
}
console.log(bad ? bad + " PROBLEMS" : "ALL PASS: KC's payments work with the real Stripe (test mode)");
process.exit(bad ? 1 : 0);
