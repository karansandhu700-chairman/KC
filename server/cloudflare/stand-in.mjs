/* The companies KC talks to, as small stand-ins for the tests: they remember what they were asked and answer in the form PayPal
   and Stripe publish. And one whole KC server with its own database in memory, for tests that need a business with customers.
   Nothing here ever reaches a real company. */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { webcrypto as C, createHmac } from "node:crypto";

/* ---------- a small PayPal ---------- */
export const PP = { calls: [], once: new Map(), n: 1, live: true, down: false, noBalance: false };
export const LIVE = { id: "AliveClientId".padEnd(60, "x"), secret: "ELiveSecret".padEnd(60, "y") },
  NEXT = { id: "AotherClientId".padEnd(60, "x"), secret: "EOtherSecret".padEnd(60, "y") },
  TEST = { id: "AtestClientId".padEnd(60, "x"), secret: "ETestSecret".padEnd(60, "y") };
export const accounts = {
  [LIVE.id]: { ...LIVE, live: true, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
  [NEXT.id]: { ...NEXT, live: true, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
  [TEST.id]: { ...TEST, live: false, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
};
export const code = (p) => (p + (PP.n++).toString(36).toUpperCase().padStart(16, "0")).slice(-17),
  iso = (t) => new Date(t).toISOString().replace(/\.\d+/, ""),
  usd = (v, c = "USD") => ({ value: v, currency_code: c });
const no = (status, issue, description) => Response.json({ name: status === 403 ? "NOT_AUTHORIZED" : "UNPROCESSABLE_ENTITY", message: "The request failed", details: [{ issue, description }] }, { status });
export function capture(a, order) {
  const u = order.purchase_units[0],
    c = { id: code("C"), status: PP.hold ? "PENDING" : "COMPLETED", ...(PP.hold ? { status_details: { reason: "RECEIVING_PREFERENCE_MANDATES_MANUAL_ACTION" } } : {}), amount: u.amount, custom_id: u.custom_id, create_time: iso(Date.now()) };
  const g = Number(u.amount.value),
    fee = +(g * 0.0539 + 0.3).toFixed(2);
  if (!PP.hold) c.seller_receivable_breakdown = { gross_amount: u.amount, paypal_fee: usd(fee.toFixed(2), u.amount.currency_code), net_amount: usd((g - fee).toFixed(2), u.amount.currency_code) };
  a.caps[c.id] = c;
  u.payments = { captures: [c] };
  order.status = "COMPLETED";
  return c;
}
/* one charge of a subscription, as PayPal lists it */
export function charge(a, s, value) {
  const p = a.plans[s.plan_id],
    cur = p.billing_cycles[0].pricing_scheme.fixed_price.currency_code,
    g = Number(value ?? p.billing_cycles.at(-1).pricing_scheme.fixed_price.value),
    fee = +(g * 0.0539 + 0.3).toFixed(2);
  const t = { id: code("T"), status: "COMPLETED", amount_with_breakdown: { gross_amount: usd(g.toFixed(2), cur), fee_amount: usd(fee.toFixed(2), cur), net_amount: usd((g - fee).toFixed(2), cur) }, time: iso(Date.now()) };
  s.tx.push(t);
  a.caps[t.id] = { id: t.id, status: "COMPLETED", amount: t.amount_with_breakdown.gross_amount };
  s.billing_info = { next_billing_time: iso(Date.now() + 30 * 864e5) };
  return t;
}
/* true when the address is PayPal's: then the answer comes from here */
export const isPayPal = (u) => /^https:\/\/api-m\.(sandbox\.)?paypal\.com\//.test(u);
export async function paypal(u, o = {}) {
  const method = o.method || "GET";
  const m = /^https:\/\/api-m\.(sandbox\.)?paypal\.com(\/[^?]*)(\?.*)?$/.exec(u);
  if (!m) throw new Error("unexpected address " + u);
  if (PP.down) throw new TypeError("fetch failed");
  const live = !m[1],
    path = m[2],
    auth = String(o.headers.Authorization || "");
  if (path === "/v1/oauth2/token") {
    const [id, secret] = atob(auth.replace("Basic ", "")).split(":"),
      a = accounts[id];
    if (!a || a.secret !== secret || a.live !== live) return Response.json({ error: "invalid_client", error_description: "Client Authentication failed" }, { status: 401 });
    return Response.json({ access_token: "tok:" + id, expires_in: 32400 });
  }
  const a = accounts[auth.replace("Bearer tok:", "")];
  if (!a || a.live !== live) return Response.json({ error: "invalid_token" }, { status: 401 });
  const body = o.body ? JSON.parse(o.body) : null,
    id = o.headers["PayPal-Request-Id"];
  PP.calls.push({ method, path, body, id, a, raw: o.body, q: m[3] });
  if (PP.check) PP.check(method, path, body); /* each request held against PayPal's own description */
  if (PP.fail && PP.fail(method, path)) return no(422, "SUBSCRIPTION_CANNOT_BE_CANCELLED", "PayPal can't do this now.");
  if (id && PP.once.has(a.id + id)) return Response.json(PP.once.get(a.id + id));
  const keep = (x) => {
    if (id) PP.once.set(a.id + id, structuredClone(x));
    return Response.json(x, { status: 201 });
  };
  let r;
  if (path === "/v1/catalogs/products") return keep({ id: "PROD-" + code("P"), ...body });
  if (path === "/v1/billing/plans") {
    if (PP.personal) return no(403, "PERMISSION_DENIED", "You do not have permission to access or perform operations on this resource.");
    const x = { id: "P-" + code("L").padEnd(24, "0"), status: "ACTIVE", ...body };
    a.plans[x.id] = x;
    return keep(x);
  }
  if (path === "/v1/notifications/webhooks") {
    if (method === "GET") return Response.json({ webhooks: Object.values(a.hooks) });
    if (Object.values(a.hooks).some((h) => h.url === body.url)) return no(400, "WEBHOOK_URL_ALREADY_EXISTS", "Webhook URL already exists.");
    const x = { id: code("H"), ...body };
    a.hooks[x.id] = x;
    return Response.json(x, { status: 201 });
  }
  if ((r = /^\/v1\/notifications\/webhooks\/(\w+)$/.exec(path))) {
    delete a.hooks[r[1]];
    return new Response(null, { status: 204 });
  }
  if (path === "/v1/notifications/verify-webhook-signature") {
    /* PayPal checks the letters it sent, so a message that was changed on the way fails */
    const exact = o.body.slice(o.body.indexOf('"webhook_event":') + 16, -1);
    return Response.json({ verification_status: a.hooks[body.webhook_id] && body.transmission_sig === "sig:" + exact.length + ":" + JSON.parse(exact).id ? "SUCCESS" : "FAILURE" });
  }
  if (path.startsWith("/v1/identity/oauth2/userinfo")) return Response.json({ payer_id: "PAYER123", verified_account: "true", emails: [{ value: "shop@example.com", primary: true }] });
  if (path === "/v1/billing/subscriptions") {
    const x = { id: "I-" + code("S").slice(5), status: "APPROVAL_PENDING", plan_id: body.plan_id, custom_id: body.custom_id, tx: [], links: [{ rel: "approve", href: "https://www.paypal.com/webapps/billing/subscriptions?ba_token=BA-1" }] };
    a.subs[x.id] = x;
    return keep(x);
  }
  if ((r = /^\/v1\/billing\/subscriptions\/([\w-]+)(\/\w+)?$/.exec(path))) {
    const s = a.subs[r[1]];
    if (!s) return no(404, "INVALID_RESOURCE_ID", "Requested resource ID was not found.");
    if (r[2] === "/transactions") return Response.json({ transactions: s.tx });
    if (r[2] === "/cancel") {
      if (s.status === "CANCELLED") return no(422, "SUBSCRIPTION_STATUS_INVALID", "Invalid subscription status for cancel action.");
      s.status = "CANCELLED";
      return new Response(null, { status: 204 });
    }
    return Response.json(s);
  }
  if (path === "/v2/checkout/orders") {
    const x = { id: code("O"), status: "PAYER_ACTION_REQUIRED", purchase_units: body.purchase_units, links: [] };
    x.links.push({ rel: "payer-action", href: "https://www.paypal.com/checkoutnow?token=" + x.id });
    a.orders[x.id] = x;
    return keep(x);
  }
  if ((r = /^\/v2\/checkout\/orders\/(\w+)(\/capture)?$/.exec(path))) {
    const x = a.orders[r[1]];
    if (!x) return no(404, "INVALID_RESOURCE_ID", "Specified resource ID does not exist.");
    if (!r[2]) return Response.json(x);
    if (x.status === "COMPLETED") return no(422, "ORDER_ALREADY_CAPTURED", "Order already captured.");
    if (x.status !== "APPROVED") return no(422, "ORDER_NOT_APPROVED", "Payer has not yet approved the Order for payment.");
    capture(a, x);
    const said = keep(x);
    if (!PP.live) await new Promise((f) => setTimeout(f, 5)); /* the answer takes a moment, so both hear "paid" together */
    return said;
  }
  if ((r = /^\/v2\/payments\/captures\/(\w+)\/refund$/.exec(path))) {
    const c = a.caps[r[1]];
    if (!c) return no(404, "INVALID_RESOURCE_ID", "Specified resource ID does not exist.");
    const v = Number(body.amount?.value || c.amount.value);
    c.back = (c.back || 0) + v;
    if (c.back > Number(c.amount.value) + 0.001) return no(422, "REFUND_AMOUNT_EXCEEDED", "The refund amount must be less than or equal to the capture amount.");
    c.status = c.back + 0.001 > Number(c.amount.value) ? "REFUNDED" : "PARTIALLY_REFUNDED";
    return keep({ id: code("R"), status: "COMPLETED", amount: usd(v.toFixed(2), c.amount.currency_code), create_time: iso(Date.now()) });
  }
  if (path === "/v1/reporting/balances") return PP.noBalance ? no(403, "PERMISSION_DENIED", "Not allowed") : Response.json({ balances: [{ currency: "USD", primary: true, total_balance: usd("52.10"), available_balance: usd("43.20"), withheld_balance: usd("8.90") }] });
  if (path === "/v1/reporting/transactions") return Response.json({ transaction_details: [{ transaction_info: { transaction_id: "BANK1", transaction_event_code: "T0403", transaction_initiation_date: iso(Date.now() - 864e5), transaction_amount: usd("-40.00"), transaction_status: "S" } }, { transaction_info: { transaction_id: "PAY1", transaction_event_code: "T0002", transaction_amount: usd("5.00"), transaction_status: "S" } }] });
  throw new Error("unexpected PayPal address " + method + " " + path);
}

/* ---------- a whole KC server with a business in it ----------
   The real worker.js, its real tables, and the stand-ins above. The people are invented. */
export async function town(origin = "https://kc-app.pages.dev") {
  const W = (await import(new URL("./worker.js", import.meta.url))).default,
    db = new DatabaseSync(":memory:"),
    kp = await C.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]),
    HOOK = "whsec_town";
  db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const st = (sql) => ({
    a: [],
    bind(...x) {
      this.a = x;
      return this;
    },
    first: async function () {
      return db.prepare(sql).get(...this.a) || null;
    },
    all: async function () {
      return { success: true, results: db.prepare(sql).all(...this.a) };
    },
    run: async function () {
      return this.all();
    },
  });
  const env = { DB: { prepare: st, batch: async (l) => Promise.all(l.map((x) => x.run())) }, AI: { run: async () => ({ response: "ok" }) }, SECRET: "town", OWNER_EMAIL: "owner@example.com", OWNER_SIGNUP: "on", ORIGINS: origin, LIC_PRIVATE_KEY: JSON.stringify(await C.subtle.exportKey("jwk", kp.privateKey)) };
  const T = { env, db, W, stripe: { moves: [], lines: [], needs: [], asked: [] }, letters: [], brevo: "xkeysib-" + "a1b2".repeat(16) + "-Test", senders: [{ id: 1, email: "owner@example.com", active: true }], texts: [], credits: 0, bot: "1234567890:AAE" + "x9Y_".repeat(8), tele: [] };
  const soon = (d) => Math.floor(Date.now() / 1000) + d * 86400;
  globalThis.fetch = async (u, o = {}) => {
    u = String(u);
    if (isPayPal(u)) return paypal(u, o);
    if (u.startsWith("https://api.brevo.com/v3/")) {
      if (o.headers["api-key"] !== T.brevo) return Response.json({ code: "unauthorized", message: "Key not found" }, { status: 401 });
      if (u.endsWith("/senders")) return Response.json({ senders: T.senders });
      if (u.endsWith("/account")) return Response.json({ email: "owner@example.com", plan: [{ type: "free", credits: 300 }, { type: "sms", credits: T.credits }] });
      if (T.refuse) return Response.json({ code: "bad_request", message: T.refuse }, { status: 400 });
      const m = JSON.parse(o.body);
      if (u.endsWith("/transactionalSMS/send")) {
        if (!/^\d{6,15}$/.test(m.recipient) || !/^[A-Za-z0-9]{1,11}$/.test(m.sender) || m.content.length > 160) return Response.json({ code: "invalid_parameter", message: "Bad message" }, { status: 400 });
        T.texts.push(m);
        return Response.json({ messageId: 1 }, { status: 201 });
      }
      T.letters.push({ from: m.sender.email, to: m.to[0].email, subject: m.subject, text: m.textContent });
      return Response.json({ messageId: "<1@brevo>" }, { status: 201 });
    }
    if (u.startsWith("https://api.telegram.org/bot")) {
      const [key, what] = u.slice(28).split("/"),
        m = JSON.parse(o.body);
      if (key !== T.bot) return Response.json({ ok: false, error_code: 401, description: "Unauthorized" }, { status: 401 });
      T.tele.push({ what, ...m });
      return Response.json({ ok: true, result: what === "getMe" ? { id: 1234567890, is_bot: true, username: "KcCodesBot" } : what === "sendMessage" ? { message_id: T.tele.length } : true });
    }
    if (!u.startsWith("https://api.stripe.com/v1/")) throw new TypeError("no way out of the test: " + u);
    const p = u.slice(26),
      s = T.stripe;
    s.asked.push([o.method || "GET", p]);
    if (p === "account") return Response.json({ country: "HU", default_currency: "eur", charges_enabled: true, payouts_enabled: true, requirements: { currently_due: s.needs }, settings: { payouts: { schedule: { interval: "daily", delay_days: 7 } } }, external_accounts: { data: [{ bank_name: "Sample Bank", last4: "4321", currency: "eur", country: "HU", status: "verified" }] } });
    if (p === "balance") return Response.json({ available: [{ currency: "eur", amount: 0 }], pending: [{ currency: "eur", amount: 452 }] });
    if (p.startsWith("payouts?")) return Response.json({ data: s.moves });
    if (p.startsWith("balance_transactions?")) return Response.json({ data: p.includes("payout=") ? s.lines.filter((x) => x.payout === /payout=(\w+)/.exec(p)[1]) : s.lines });
    if (p === "webhook_endpoints" && o.method === "POST") return Response.json({ id: "we_1", secret: HOOK });
    if (p.startsWith("webhook_endpoints")) return Response.json({ data: [] });
    if (p.startsWith("invoices/")) return Response.json({ id: p.slice(9), payment_intent: "pi_" + p.slice(9) });
    return Response.json({ id: "x_1", status: "succeeded", url: "https://checkout.stripe.com/x" });
  };
  let ip = 1,
    ev = 1;
  T.raw = (req) => W.fetch(req, env, { waitUntil: (x) => x && x.catch && x.catch(() => {}) });
  T.act = async (o, country = "DE") => {
    ip++;
    return (await T.raw(new Request("https://kc.test/", { method: "POST", headers: { Origin: origin, "CF-Connecting-IP": "10.1." + (ip >> 8) + "." + (ip & 255), "CF-IPCountry": country }, body: JSON.stringify(o) }))).json();
  };
  T.card = async (type, object) => {
    const body = JSON.stringify({ id: "evt_" + ev++, type, livemode: true, data: { object } }),
      t = Math.floor(Date.now() / 1000);
    return (await T.raw(new Request("https://kc.test/stripe-webhook", { method: "POST", headers: { "Stripe-Signature": `t=${t},v1=${createHmac("sha256", HOOK).update(t + "." + body).digest("hex")}` }, body }))).status;
  };
  T.join = (email, more = {}, country) => T.act({ action: "signup", email, password: "Blue-river-77", dev: "Android phone", lang: "en", ...more }, country);
  T.owner = await T.join("owner@example.com", { name: "The Owner", dev: "Windows computer" });
  T.boss = async (o) => T.act({ session: T.owner.session, proof: T.proof || (T.proof = (await T.act({ action: "ownerProof", session: T.owner.session, password: "Blue-river-77" })).proof), ...o });
  /* time passes: a payment, a person or a transfer is moved into the past */
  T.back = (days, email) => {
    const ms = days * 864e5;
    db.prepare("UPDATE money SET at=at-? WHERE email=?").run(ms, email);
    db.prepare("UPDATE withdrawals SET paid_at=paid_at-? WHERE email=?").run(ms, email);
    db.prepare("UPDATE users SET created_at=? WHERE email=?").run(new Date(Date.now() - ms - 864e5).toISOString().slice(0, 16).replace("T", " ") + " UTC", email);
  };
  /* a business that has run for some weeks */
  T.live = async () => {
    const L = accounts[LIVE.id];
    await T.boss({ action: "payConnect", way: "paypal", id: LIVE.id, secret: LIVE.secret });
    await T.boss({ action: "payConnect", way: "card", secret: "sk_live_" + "a1B2".repeat(12) });
    const people = [["anna@example.com", "Anna Weiss", "Germany", "DE", "youtube", 41], ["bo@example.com", "Bo Kimani", "Kenya", "KE", "direct", 33], ["chen@example.com", "Chen Li", "Singapore", "SG", "direct", 26], ["dara@example.com", "Dara O'Neill", "Ireland", "IE", "instagram", 19], ["elif@example.com", "Elif Demir", "Türkiye", "TR", "youtube", 12], ["farid@example.com", "", "India", "IN", "direct", 6], ["gita@example.com", "=2+5 Gita", "India", "IN", "direct", 3], ["hugo@example.com", "Hugo Lind", "Sweden", "SE", "youtube", 1]],
      S = {};
    for (const [mail, name, country, cc, from] of people) S[mail[0]] = (await T.join(mail, { name, country, from, news: mail[0] === "a" || mail[0] === "d" }, cc)).session;
    const monthly = async (k, mail) => {
      await T.act({ action: "payPal", session: S[k], plan: "month", cur: "usd", shown: 500, agreed: true, origin });
      const s = Object.values(L.subs).at(-1);
      s.status = "ACTIVE";
      charge(L, s);
      const r = await T.act({ action: "payPalDone", session: S[k], sub: s.id });
      if (!r.paid) throw new Error("the test business could not sell: " + JSON.stringify(r) + mail);
      return s;
    };
    const once = async (k, plan, cur) => {
      await T.act({ action: "payPal", session: S[k], plan, once: true, cur, agreed: true, origin });
      const o = Object.values(L.orders).at(-1);
      o.status = "APPROVED";
      await T.act({ action: "payPalDone", session: S[k], order: o.id });
      return o;
    };
    await monthly("a", "anna@example.com");
    await once("b", "year", "usd");
    await T.act({ action: "checkout", session: S.c, plan: "month", cur: "eur", agreed: true, origin });
    await T.card("checkout.session.completed", { id: "cs_c", payment_status: "paid", mode: "subscription", customer: "cus_c", subscription: "sub_c", invoice: "in_c", amount_total: 500, currency: "eur", metadata: { email: "chen@example.com", plan: "month" } });
    await T.act({ action: "checkout", session: S.d, plan: "year", once: true, cur: "eur", agreed: true, origin });
    await T.card("checkout.session.completed", { id: "cs_d", payment_status: "paid", mode: "payment", customer: "cus_d", payment_intent: "pi_d", amount_total: 4900, currency: "eur", metadata: { email: "dara@example.com", plan: "year", once: "1" } });
    T.stripe.lines = [{ type: "charge", net: 4781, fee: 119, amount: 4900, currency: "eur", exchange_rate: null, available_on: soon(-9), payout: "po_1", source: { id: "ch_d", payment_intent: "pi_d" } }, { type: "charge", net: 452, fee: 48, amount: 500, currency: "eur", exchange_rate: null, available_on: soon(3), source: { id: "ch_c", invoice: "in_c", payment_intent: "pi_in_c" } }];
    T.stripe.moves = [{ id: "po_1", created: soon(-8), arrival_date: soon(-6), amount: 4781, currency: "eur", status: "paid", automatic: true }];
    await once("e", "month", "gbp");
    await T.act({ action: "claimPayment", session: S.f, plan: "month", cur: "inr" });
    await T.act({ action: "withdraw", session: S.b, name: "Bo Kimani", said: "KC Pro, yearly" });
    for (const [mail, , , , , days] of people) T.back(days, mail);
    await T.boss({ action: "settleNow", force: true });
    db.prepare("INSERT INTO app_errors(fp,message,source,stack,page,ua,app_ver,steps,count,users,first_at,last_at,status) VALUES('f1','Cannot read the picture','index.html:1','at show','chat','Android','181','Opened a photo',4,2,?,?,'open')").run(Date.now() - 9e6, Date.now() - 6e6);
    db.prepare("INSERT INTO copies(host,first,last,hits) VALUES('copy.example.net',?,?,12)").run(Date.now() - 9e8, Date.now() - 9e6);
    for (let i = 0; i < 28; i++) for (const [w, n] of [["open", 9], ["ask", 6], ["plans", 2], ["pay", 1]]) db.prepare("INSERT OR REPLACE INTO steps(day,what,n) VALUES(?,?,?)").run(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), w, n);
    await T.boss({ action: "cost", what: "Domain name", amount: "11.90", cur: "EUR", day: new Date(Date.now() - 20 * 864e5).toISOString().slice(0, 10) });
    await T.boss({ action: "shopSet", code: "WELCOME20", offer: 20 });
    T.people = S;
    return T;
  };
  return T;
}
