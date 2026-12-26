/* PayPal in KC: connecting, one payment, a payment every month, renewals, refunds, disputes, and changing to another account.
   PayPal is a stand-in here that remembers what it was asked. Each request is also held against PayPal's own published
   description when its files are on this computer: PAYPAL_SPECS=<folder> node server/cloudflare/paypal-test.mjs */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { webcrypto as C } from "node:crypto";
let good = 0,
  bad = 0;
const ok = (t, v, more) => {
  if (v) good++;
  else bad++;
  log((v ? "PASS " : "FAIL ") + t + (v || more === undefined ? "" : ": " + JSON.stringify(more).slice(0, 500)));
};
const log = console.log,
  said = [];
console.log = (...a) => {
  if (!String(a[0]).startsWith('{"at"')) log(...a);
};
console.error = (...a) => said.push(a.join(" "));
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
  kp = await C.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const DB = {
  prepare: st,
  batch: async (s) => {
    const r = [];
    for (const x of s) r.push(await x.run());
    return r;
  },
};
const env = {
  DB,
  SECRET: "s",
  AI: {},
  OWNER_EMAIL: "the_owner@example.com",
  OWNER_SIGNUP: "on",
  ORIGINS: HOME,
  LIC_PRIVATE_KEY: JSON.stringify(await C.subtle.exportKey("jwk", kp.privateKey)),
};

/* ---------- PayPal's own description of its requests ---------- */
const specs = [];
if (process.env.PAYPAL_SPECS) for (const f of fs.readdirSync(process.env.PAYPAL_SPECS)) if (f.endsWith(".json")) specs.push(JSON.parse(fs.readFileSync(process.env.PAYPAL_SPECS + "/" + f, "utf8")));
const real = (d, o) => {
  while (o && o.$ref) o = o.$ref.split("/").slice(1).reduce((x, k) => x[k.replace(/~1/g, "/")], d);
  return o;
};
function wrong(d, sch, v, at = "") {
  sch = real(d, sch);
  if (!sch) return [];
  let e = [];
  const alt = sch.oneOf || sch.anyOf;
  if (alt && !alt.some((x) => !wrong(d, x, v, at).length)) e.push(at + " fits none of the choices");
  for (const x of sch.allOf || []) e = e.concat(wrong(d, x, v, at));
  const t = Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
  if (sch.type && !(sch.type === t || (sch.type === "integer" && Number.isInteger(v)))) return e.concat(at + " is a " + t + ", wanted " + sch.type);
  if (t === "string") {
    if (sch.enum && !sch.enum.includes(v)) e.push(at + " is '" + v + "', not one of " + sch.enum.slice(0, 6));
    if (sch.maxLength && v.length > sch.maxLength) e.push(at + " is too long");
    if (sch.minLength && v.length < sch.minLength) e.push(at + " is too short");
    if (sch.pattern) {
      let p = null;
      try {
        p = new RegExp(sch.pattern, "u");
      } catch {
        try {
          p = new RegExp(sch.pattern);
        } catch {
          /* a pattern in another language */
        }
      }
      if (p && !p.test(v)) e.push(at + " '" + v + "' does not fit " + sch.pattern);
    }
  }
  if (t === "number" && ((sch.maximum !== undefined && v > sch.maximum) || (sch.minimum !== undefined && v < sch.minimum))) e.push(at + " is out of range");
  if (t === "array") v.forEach((x, i) => (e = e.concat(wrong(d, sch.items, x, at + "[" + i + "]"))));
  if (t === "object") {
    for (const k of sch.required || []) if (!(k in v)) e.push(at + "." + k + " is missing");
    for (const k in v) if (sch.properties && sch.properties[k]) e = e.concat(wrong(d, sch.properties[k], v[k], at + "." + k));
  }
  return e;
}
/* every field a schema knows, so a made-up name is found too */
function names(d, sch, out = new Set()) {
  sch = real(d, sch);
  if (!sch) return out;
  for (const x of [...(sch.allOf || []), ...(sch.oneOf || []), ...(sch.anyOf || [])]) names(d, x, out);
  for (const k in sch.properties || {}) out.add(k);
  return out;
}
const misfits = [];
let held = 0;
function hold(method, path, body) {
  for (const d of specs)
    for (const p in d.paths) {
      const m = d.paths[p][method.toLowerCase()];
      if (!m || !new RegExp("^" + p.replace(/\{\w+\}/g, "[^/]+") + "$").test(path)) continue;
      held++;
      const sch = m.requestBody && real(d, m.requestBody).content?.["application/json"]?.schema;
      if (!sch || !body) return;
      for (const x of wrong(d, sch, body)) misfits.push(method + " " + path + ": " + x);
      const know = names(d, sch);
      for (const k in body) if (know.size && !know.has(k)) misfits.push(method + " " + path + ": PayPal has no field " + k);
      return;
    }
  if (specs.length && !/^\/v1\/(oauth2|identity|payments\/sale)/.test(path)) misfits.push(method + " " + path + ": not in PayPal's description");
}

/* ---------- a small PayPal ---------- */
const PP = { calls: [], once: new Map(), n: 1, live: true, down: false, noBalance: false };
const LIVE = { id: "AliveClientId".padEnd(60, "x"), secret: "ELiveSecret".padEnd(60, "y") },
  NEXT = { id: "AotherClientId".padEnd(60, "x"), secret: "EOtherSecret".padEnd(60, "y") },
  TEST = { id: "AtestClientId".padEnd(60, "x"), secret: "ETestSecret".padEnd(60, "y") };
const accounts = {
  [LIVE.id]: { ...LIVE, live: true, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
  [NEXT.id]: { ...NEXT, live: true, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
  [TEST.id]: { ...TEST, live: false, hooks: {}, subs: {}, orders: {}, plans: {}, caps: {} },
};
const code = (p) => (p + (PP.n++).toString(36).toUpperCase().padStart(16, "0")).slice(-17),
  iso = (t) => new Date(t).toISOString().replace(/\.\d+/, ""),
  usd = (v, c = "USD") => ({ value: v, currency_code: c });
const no = (status, issue, description) => Response.json({ name: status === 403 ? "NOT_AUTHORIZED" : "UNPROCESSABLE_ENTITY", message: "The request failed", details: [{ issue, description }] }, { status });
function capture(a, order) {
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
function charge(a, s, value) {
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
const stripeCalls = [];
let stripeSays = null;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  const method = o.method || "GET";
  if (u.startsWith("https://api.stripe.com/v1/")) {
    const p = u.slice(26),
      b = o.body ? Object.fromEntries(new URLSearchParams(o.body)) : null;
    stripeCalls.push([method, p, b, o.headers]);
    return (stripeSays && stripeSays(p, b, method)) || Response.json({ id: "x", url: "https://checkout.stripe.com/x", data: [] });
  }
  if (u.startsWith("https://exp.host") || u.startsWith("https://push.example")) return Response.json({ data: [] });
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
  hold(method, path, body);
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
};

let ip = 1;
const act = async (o) => {
  ip++;
  return (await W.fetch(new Request("https://kc.test/", { method: "POST", headers: { Origin: HOME, "CF-Connecting-IP": "10.0." + (ip >> 8) + "." + (ip & 255), "CF-IPCountry": "DE" }, body: JSON.stringify(o) }), env, { waitUntil() {} })).json();
};
const join = async (email) => act({ action: "signup", email, password: "Blue-river-77", dev: "Android phone" });
const row = (sql, ...a) => db.prepare(sql).get(...a),
  rows = (sql, ...a) => db.prepare(sql).all(...a),
  user = (e) => row("SELECT * FROM users WHERE email=?", e);
let evn = 1;
/* PayPal reports something */
const tell = async (a, type, resource, { id = "WH-" + evn++, sig, change } = {}) => {
  const hook = Object.values(a.hooks)[0];
  let body = JSON.stringify({ id, event_type: type, resource, note: "Zoë  ✓" });
  const s = sig || "sig:" + body.length + ":" + id;
  if (change) body = change(body);
  return (await W.fetch(new Request(hook.url, { method: "POST", headers: { "paypal-transmission-id": "t1", "paypal-transmission-sig": s, "paypal-transmission-time": iso(Date.now()), "paypal-cert-url": "https://api.paypal.com/v1/notifications/certs/CERT-1", "paypal-auth-algo": "SHA256withRSA" }, body }), env, { waitUntil() {} })).status;
};
const sale = (s, t) => ({ id: t.id, state: "completed", amount: { total: t.amount_with_breakdown.gross_amount.value, currency: t.amount_with_breakdown.gross_amount.currency_code }, transaction_fee: { value: t.amount_with_breakdown.fee_amount.value, currency: "USD" }, billing_agreement_id: s.id, custom: s.custom_id, create_time: t.time });
const L = accounts[LIVE.id],
  N = accounts[NEXT.id],
  T = accounts[TEST.id];

/* ---------- connecting ---------- */
const owner = await join("the_owner@example.com"),
  anna = await join("anna@example.com"),
  bo = await join("bo@example.com");
let r = await act({ action: "payConnect", way: "paypal", ...LIVE, session: anna.session });
ok("a customer can't connect PayPal", /Only the owner/.test(r.error), r);
r = await act({ action: "payConnect", way: "paypal", ...LIVE, session: owner.session });
ok("the owner's sign-in alone is not enough", /Confirm it/.test(r.error), r);
r = await act({ action: "ownerProof", session: anna.session, password: "Blue-river-77" });
ok("a customer can't get the owner's proof", !r.proof && /Only the owner/.test(r.error), r);
r = await act({ action: "ownerProof", session: owner.session });
ok("KC says how the owner can prove it", r.ok && r.can.password && !r.can.code && r.can.fresh, r);
r = await act({ action: "ownerProof", session: owner.session, password: "wrong-wrong" });
ok("not with a wrong password", !r.ok && /Wrong/.test(r.error), r);
const proof = (await act({ action: "ownerProof", session: owner.session, password: "Blue-river-77" })).proof,
  boss = (o) => act({ session: owner.session, proof, ...o });
ok("with the right one", !!proof);
r = await act({ action: "payConnect", way: "paypal", ...LIVE, session: bo.session, proof });
ok("the owner's proof is worth nothing to somebody else", /Only the owner/.test(r.error), r);
r = await boss({ action: "payConnect", way: "paypal", id: "short", secret: "short" });
ok("half a key is said plainly", /both keys/.test(r.error), r);
r = await boss({ action: "payConnect", way: "paypal", id: LIVE.id, secret: "Ewrong".padEnd(60, "z") });
ok("wrong keys too", /does not know these two keys/.test(r.error) && !row("SELECT 1 FROM kc_state WHERE k='pay-paypal'"), r);
PP.personal = true;
r = await boss({ action: "payConnect", way: "paypal", ...LIVE });
PP.personal = false;
ok("a personal account is told it must be a Business account", /Business account/.test(r.error) && !row("SELECT 1 FROM kc_state WHERE k='pay-paypal'"), r);
ok("customers see no PayPal button yet", (await act({ action: "payConfig" })).paypal === false);
r = await boss({ action: "payConnect", way: "paypal", ...LIVE });
const way = (x, id) => x.ways.find((w) => w.id === id);
ok("connected", r.ok && way(r, "paypal").connected && way(r, "paypal").live && way(r, "paypal").verified === true, r);
ok("the account is shown without its full address", way(r, "paypal").mail === "sh…@example.com", way(r, "paypal"));
ok("PayPal reports to this server", Object.values(L.hooks).length === 1 && Object.values(L.hooks)[0].url.startsWith("https://kc.test/paypal-webhook?a=") && Object.values(L.hooks)[0].event_types.length > 15);
const stored = row("SELECT v FROM kc_state WHERE k='pay-paypal'").v;
ok("the secret is locked in the database and never sent back", !stored.includes(LIVE.secret) && !JSON.stringify(r).includes(LIVE.secret) && !JSON.stringify(r).includes(LIVE.id));
ok("it is in the history, without a key", rows("SELECT * FROM owner_log WHERE area='pay' AND what='PayPal connected'").length === 1 && !JSON.stringify(rows("SELECT * FROM owner_log")).includes("ELive"));
const conf = await act({ action: "payConfig" });
ok("customers see PayPal now, first, and the prices", conf.paypal === true && conf.order[0] === "paypal" && conf.month.usd === 500 && conf.limits.trial === 3, conf);

/* ---------- paying every month ---------- */
r = await act({ action: "payPal", session: anna.session, plan: "month", cur: "usd", shown: 400, agreed: true, origin: HOME });
ok("if the price on the screen is old, nobody is sent to pay", /price has changed/.test(r.error), r);
r = await act({ action: "payPal", session: anna.session, plan: "month", cur: "usd", shown: 500, agreed: true, origin: HOME, idem: "anna-month-0000001" });
ok("PayPal's page opens", r.ok && r.url.startsWith("https://www.paypal.com/"), r);
const made = PP.calls.filter((c) => c.path === "/v1/billing/subscriptions").at(-1).body,
  s1 = Object.values(L.subs)[0];
ok("no name or email goes along with it", !JSON.stringify(made).includes("anna@") && /^[a-f0-9]{32}\|month\|sub$/.test(made.custom_id), made);
ok("they come back to KC", made.application_context.return_url === HOME + "/?paid=paypal", made);
r = await act({ action: "payPal", session: anna.session, plan: "month", cur: "usd", shown: 500, agreed: true, origin: HOME, idem: "anna-month-0000001" });
ok("a double tap opens the same page, not a second subscription", r.ok && Object.keys(L.subs).length === 1);
r = await act({ action: "payPalDone", session: anna.session, sub: s1.id });
ok("coming back without paying gives nothing", r.ok && !r.paid && !r.code && user("anna@example.com").plan === "Free", r);
s1.status = "ACTIVE";
r = await act({ action: "payPalDone", session: bo.session, sub: s1.id });
ok("somebody else's payment can't be claimed", /another KC account/.test(r.error) && user("bo@example.com").plan === "Free", r);
const t1 = charge(L, s1);
r = await act({ action: "payPalDone", session: anna.session, sub: s1.id });
ok("after paying Pro is on at once", r.paid && /^KC-/.test(r.code) && user("anna@example.com").plan === "Pro monthly", r);
let m = row("SELECT m.*, x.net, x.method, x.account FROM money m JOIN money_more x ON x.id=m.id WHERE m.id=?", "pp-" + t1.id);
ok("the books: what was paid, what PayPal kept, what is left", m && m.amount === 500 && m.fee === 57 && m.net === 443 && m.currency === "usd" && m.kind === "paid", m);
ok("PayPal's own report of it is accepted", (await tell(L, "PAYMENT.SALE.COMPLETED", sale(s1, t1), { id: "WH-A" })) === 200);
await tell(L, "PAYMENT.SALE.COMPLETED", sale(s1, t1), { id: "WH-A" });
await act({ action: "payPalDone", session: anna.session, sub: s1.id });
ok("and changes nothing: one payment, one code", rows("SELECT * FROM money").length === 1 && rows("SELECT * FROM licences WHERE email='anna@example.com'").length === 1, rows("SELECT * FROM licences"));

/* ---------- lies ---------- */
const fake = { id: "FAKE", total_cycles: 1, event_type: 1 };
ok("a made-up report is refused", (await tell(L, "PAYMENT.SALE.COMPLETED", { ...sale(s1, t1), id: "FAKE1", custom: made.custom_id }, { sig: "sig:1:x" })) === 400 && rows("SELECT * FROM money").length === 1, fake);
ok("and one that was changed on the way", (await tell(L, "PAYMENT.SALE.COMPLETED", { ...sale(s1, t1), id: "FAKE2" }, { change: (b) => b.replace("5.00", "500.00") })) === 400 && rows("SELECT * FROM money").length === 1);
ok("one to an unknown account too", (await W.fetch(new Request("https://kc.test/paypal-webhook?a=nobody", { method: "POST", body: "{}" }), env, { waitUntil() {} })).status === 404);

/* ---------- renewing ---------- */
const until1 = user("anna@example.com").pro_until;
db.prepare("UPDATE users SET pro_until=date('now','+4 day') WHERE email='anna@example.com'").run();
const t2 = charge(L, s1);
PP.down = true;
ok("while PayPal can't be asked, its report is not thrown away", (await tell(L, "PAYMENT.SALE.COMPLETED", sale(s1, t2), { id: "WH-B" })) === 503 && rows("SELECT * FROM money").length === 1);
PP.down = false;
r = await tell(L, "PAYMENT.SALE.COMPLETED", sale(s1, t2), { id: "WH-B" });
ok("and counts when it comes again", r === 200 && rows("SELECT * FROM money").length === 2 && user("anna@example.com").pro_until >= until1, [r, said, until1, user("anna@example.com").pro_until, rows("SELECT id,kind FROM money")]);
const t3 = charge(L, s1);
db.prepare("UPDATE paypal_subs SET next_at=?, updated_at=?").run(Date.now() - 5 * 36e5, Date.now() - 9 * 36e5);
const tick = async (cron) => {
  const all = [];
  await W.scheduled({ cron }, env, { waitUntil: (p) => all.push(p) });
  await Promise.all(all);
};
await tick("*/15 * * * *");
ok("a renewal whose report got lost is found by asking", !!row("SELECT 1 FROM money WHERE id=?", "pp-" + t3.id));
await tell(L, "BILLING.SUBSCRIPTION.PAYMENT.FAILED", { ...s1, billing_info: { last_failed_payment: { amount: usd("5.00"), time: iso(Date.now()) } } });
ok("a failed payment is written down and Pro stays on", rows("SELECT * FROM money WHERE kind='failed'").length === 1 && user("anna@example.com").plan === "Pro monthly");

/* ---------- one payment that does not renew ---------- */
r = await act({ action: "payPal", session: anna.session, plan: "year", once: true, cur: "eur", origin: HOME });
ok("who already pays every month is not sent to pay again", /already pay/.test(r.error), r);
r = await act({ action: "payPal", session: bo.session, plan: "year", once: true, cur: "eur", shown: 4900, agreed: true, origin: HOME });
const o1 = Object.values(L.orders)[0];
ok("a year at once in euros", r.ok && o1.purchase_units[0].amount.value === "49.00" && o1.purchase_units[0].amount.currency_code === "EUR", r);
r = await act({ action: "payPalDone", session: bo.session, order: o1.id });
ok("not paid yet, nothing given", r.ok === false && user("bo@example.com").plan === "Free", r);
o1.status = "APPROVED";
r = await act({ action: "payPalDone", session: anna.session, order: o1.id });
ok("another person can't take it", /another KC account/.test(r.error) && o1.status === "APPROVED", r);
PP.live = false;
const both = await Promise.all([act({ action: "payPalDone", session: bo.session, order: o1.id }), tell(L, "CHECKOUT.ORDER.APPROVED", { id: o1.id })]);
PP.live = true;
ok("the person and PayPal's report at the same moment: one payment, one code", both[0].paid && both[1] === 200 && rows("SELECT * FROM money WHERE email='bo@example.com'").length === 1 && rows("SELECT * FROM licences WHERE email='bo@example.com'").length === 1, both);
const left = Math.round((Date.parse(user("bo@example.com").pro_until) - Date.now()) / 864e5);
ok("a year of Pro", left >= 365 && left <= 366 && user("bo@example.com").plan === "Pro yearly", left);
/* the customer closed the window right after paying */
const cy = await join("cy@example.com");
await act({ action: "payPal", session: cy.session, plan: "month", once: true, cur: "jpy", origin: HOME });
const o2 = Object.values(L.orders).at(-1);
ok("a currency KC has no price in is paid in dollars", o2.purchase_units[0].amount.currency_code === "USD");
o2.status = "APPROVED";
PP.hold = true;
await tell(L, "CHECKOUT.ORDER.APPROVED", { id: o2.id });
PP.hold = false;
const c2 = o2.purchase_units[0].payments.captures[0];
m = row("SELECT m.kind, x.hold FROM money m JOIN money_more x ON x.id=m.id WHERE m.id=?", "pp-" + c2.id);
ok("money PayPal still holds is 'waiting', not 'paid', and gives nothing yet", m.kind === "wait" && m.hold === "RECEIVING_PREFERENCE_MANDATES_MANUAL_ACTION" && user("cy@example.com").plan === "Free", m);
await tell(L, "PAYMENT.CAPTURE.COMPLETED", { ...c2, status: "COMPLETED", seller_receivable_breakdown: { paypal_fee: usd("0.57"), net_amount: usd("4.43") } });
ok("when PayPal lets it go, it counts and Pro starts", row("SELECT kind FROM money WHERE id=?", "pp-" + c2.id).kind === "paid" && user("cy@example.com").plan === "Pro monthly");
await tell(L, "PAYMENT.CAPTURE.PENDING", { ...c2, status: "PENDING" });
ok("an old report that comes late doesn't take it back", row("SELECT kind FROM money WHERE id=?", "pp-" + c2.id).kind === "paid");

/* ---------- money back ---------- */
r = await act({ action: "personDo", session: owner.session, what: "refund", who: "bo@example.com", id: "pp-" + o1.purchase_units[0].payments.captures[0].id });
ok("sending money back needs the owner's proof", /Confirm it/.test(r.error), r);
const boPay = "pp-" + o1.purchase_units[0].payments.captures[0].id;
r = await boss({ action: "personDo", what: "refund", who: "bo@example.com", id: boPay, part: "10" });
ok("a part goes back and Pro stays", r.ok && r.done && user("bo@example.com").plan === "Pro yearly" && row("SELECT amount FROM money WHERE kind='part'").amount === 1000, r);
r = await boss({ action: "personDo", what: "refund", who: "bo@example.com", id: boPay, part: "39" });
ok("the rest goes back and Pro ends", r.ok && user("bo@example.com").plan === "Free" && row("SELECT SUM(amount) AS n FROM money WHERE email='bo@example.com' AND kind IN ('part','refund')").n === 4900, [r, user("bo@example.com")]);
const back = PP.calls.filter((c) => /refund$/.test(c.path)).at(-1),
  backId = rows("SELECT id FROM money WHERE id LIKE 'pp-back-%'").at(-1).id.slice(8);
await tell(L, "PAYMENT.CAPTURE.REFUNDED", { id: backId, amount: usd("39.00", "EUR"), links: [{ rel: "up", href: "https://api-m.paypal.com" + back.path.replace("/refund", "") }] });
ok("PayPal's report of the same refund is not a second one", rows("SELECT id FROM money WHERE email='bo@example.com' AND kind IN ('part','refund')").length === 2);
r = await act({ action: "payPalDone", session: bo.session, order: o1.id });
ok("opening the old payment page again doesn't bring Pro back", !r.code && user("bo@example.com").plan === "Free", r);
await tell(L, "PAYMENT.SALE.REFUNDED", { id: "RSITE1", sale_id: t3.id, amount: { total: "-5.00", currency: "USD" }, state: "completed", create_time: iso(Date.now()) });
ok("a refund made on PayPal's own site is noticed", row("SELECT kind, amount FROM money WHERE id='pp-back-RSITE1'").kind === "refund");
await tell(L, "CUSTOMER.DISPUTE.CREATED", { dispute_id: "PP-D-1", disputed_transactions: [{ seller_transaction_id: t2.id }], dispute_amount: usd("5.00") });
r = await boss({ action: "earned" });
ok("a dispute is shown on its payment", r.rows.find((x) => x.id === "pp-" + t2.id).stage === "dispute", r.rows?.map((x) => [x.id, x.stage]));

/* ---------- what the owner sees ---------- */
ok("money that is only in PayPal is never called 'in your bank'", r.rows.every((x) => x.stage !== "bank" && x.stage !== "sent") && r.sums.find((x) => x.currency === "usd").bank === 0, r.sums);
await boss({ action: "settleNow", force: true });
r = await boss({ action: "earned" });
const move = r.moves[0];
ok("a transfer to the bank is there, sent but not confirmed", r.moves.length === 1 && move.amount === 4000 && move.status === "paid" && !move.seen_at && r.sums.find((x) => x.currency === "usd").sent === 4000, r.moves);
r = await boss({ action: "arrived", id: move.id });
r = await boss({ action: "earned" });
ok("only the owner's own look at the bank makes it 'in the bank'", r.sums.find((x) => x.currency === "usd").bank === 4000 && r.sums.find((x) => x.currency === "usd").sent === 0, r.sums);
r = await boss({ action: "owner" });
ok("PayPal's balance as PayPal says it", way(r, "paypal").says.balance[0].available === 4320 && way(r, "paypal").says.balance[0].held === 890, way(r, "paypal"));
ok("customers: the owner is not one", r.people.total === 3 && r.people.paid === 3, r.people);
ok("currencies are never added together", r.all.length === 2 && r.all.every((x) => /^(usd|eur)$/.test(x.currency)), r.all);
PP.noBalance = true;
await boss({ action: "settleNow", force: true });
r = await boss({ action: "owner" });
PP.noBalance = false;
ok("when PayPal may not tell the balance, KC says so and shows no number", way(r, "paypal").says.no === "off" && !way(r, "paypal").says.balance, way(r, "paypal").says);
ok("a customer can't open the owner's pages", (await Promise.all(["owner", "earned", "people", "person", "peopleFile", "ownerLog", "shopSet", "settleNow", "arrived", "cost", "personDo", "payDrop", "payPrefer"].map((action) => act({ action, session: anna.session, proof, who: "bo@example.com", what: "gift", days: 5 })))).every((x) => /Only the owner/.test(x.error)));

/* ---------- prices and codes ---------- */
const prices = { month: { ...conf.month, usd: 700, jpy: 80000 }, year: { ...conf.year, jpy: 800000 } };
r = await act({ action: "shopSet", session: owner.session, prices: JSON.stringify(prices) });
ok("prices need the owner's proof", /Confirm it/.test(r.error), r);
r = await boss({ action: "shopSet", prices: JSON.stringify({ ...prices, month: { ...prices.month, usd: 0 } }) });
ok("a price of nothing is refused", /Check the price/.test(r.error), r);
r = await boss({ action: "shopSet", prices: JSON.stringify(prices) });
ok("a new price", r.ok && r.month.usd === 700 && r.month.jpy === 80000, r);
ok("the change is in the history, old and new", /Monthly USD: 5\.00 to 7\.00/.test(row("SELECT detail FROM owner_log WHERE area='price' ORDER BY id DESC").detail));
ok("customers see it", (await act({ action: "payConfig" })).month.usd === 700);
r = await act({ action: "payPal", session: bo.session, plan: "month", cur: "jpy", shown: 80000, origin: HOME });
const jp = PP.calls.filter((c) => c.path === "/v1/billing/plans").at(-1).body.billing_cycles[0].pricing_scheme.fixed_price;
ok("yen have no cents at PayPal", r.ok && jp.value === "800" && jp.currency_code === "JPY", jp);
const t4 = charge(L, s1);
ok("who already paid 5 dollars keeps paying 5", t4.amount_with_breakdown.gross_amount.value === "5.00" && L.plans[s1.plan_id].billing_cycles[0].pricing_scheme.fixed_price.value === "5.00");
r = await boss({ action: "shopSet", code: "start50", offer: 50 });
ok("a discount code", r.ok && r.codes[0].code === "START50" && r.codes[0].off === 50, r);
r = await act({ action: "offer", session: bo.session, plan: "month", cur: "usd", code: "Start50" });
ok("the customer sees what it does", r.first === 350 && r.amount === 700, r);
r = await act({ action: "offer", plan: "month", cur: "usd", code: "FREE100" });
ok("a made-up code does nothing", /doesn't work/.test(r.error), r);
r = await act({ action: "payPal", session: bo.session, plan: "month", cur: "usd", code: "START50", shown: 350, origin: HOME });
const cyc = PP.calls.filter((c) => c.path === "/v1/billing/plans").at(-1).body.billing_cycles,
  s2 = Object.values(L.subs).at(-1);
ok("the first month at half price, then the full one", cyc.length === 2 && cyc[0].tenure_type === "TRIAL" && cyc[0].total_cycles === 1 && cyc[0].pricing_scheme.fixed_price.value === "3.50" && cyc[1].pricing_scheme.fixed_price.value === "7.00", cyc);
s2.status = "ACTIVE";
charge(L, s2, "3.50");
r = await act({ action: "payPalDone", session: bo.session, sub: s2.id });
ok("paid with the code", r.paid && row("SELECT x.code FROM money_more x WHERE x.code IS NOT NULL").code === "START50", r);
r = await act({ action: "offer", session: bo.session, plan: "month", cur: "usd", code: "START50" });
ok("one time for each person", /already used/.test(r.error), r);
r = await boss({ action: "shopSet", sale: "month:off" });
r = await act({ action: "payPal", session: cy.session, plan: "month", cur: "usd", origin: HOME });
ok("a plan that is not for sale can't be bought", /not for sale/.test(r.error), r);
await boss({ action: "shopSet", sale: "month:on" });
await boss({ action: "switches", part: "ai", on: false });
r = await act({ action: "payPal", session: cy.session, plan: "month", once: true, cur: "usd", origin: HOME });
ok("while KC's AI is off nobody is charged for it", /switched off/.test(r.error), r);
await boss({ action: "switches", part: "ai", on: true });

/* ---------- stopping ---------- */
PP.fail = (method, path) => /cancel$/.test(path);
r = await act({ action: "deleteAccount", session: anna.session });
ok("if PayPal won't stop the payments, the account is not deleted", !r.ok && !!user("anna@example.com"), r);
PP.fail = null;
r = await act({ action: "endSub", session: anna.session });
ok("a customer stops the payments in KC; Pro stays to the end", r.ok && r.until && s1.status === "CANCELLED" && user("anna@example.com").plan === "Pro monthly", r);
r = await act({ action: "subscription", session: anna.session });
ok("and sees that it stopped", r.sub.status === "canceled" && r.sub.way === "paypal", r);

/* ---------- another PayPal account ---------- */
r = await boss({ action: "payConnect", way: "paypal", ...NEXT });
ok("the owner changes to another PayPal account", r.ok && way(r, "paypal").connected && way(r, "paypal").older.length === 1, r);
ok("written down as a change", !!row("SELECT 1 FROM owner_log WHERE what='PayPal account changed'"));
const t5 = charge(L, s2);
ok("a renewal at the old account still counts", (await tell(L, "PAYMENT.SALE.COMPLETED", sale(s2, t5))) === 200 && !!row("SELECT 1 FROM money WHERE id=?", "pp-" + t5.id));
r = await boss({ action: "personDo", what: "refund", who: "bo@example.com", id: "pp-" + t5.id });
ok("and can be sent back", r.ok, r);
const di = await join("di@example.com");
await act({ action: "payPal", session: di.session, plan: "month", cur: "usd", origin: HOME });
ok("new customers pay to the new one", Object.keys(N.subs).length === 1);
r = await boss({ action: "payDrop", way: "paypal", tag: way(await boss({ action: "owner" }), "paypal").older[0].tag });
ok("the old account can't be thrown away while somebody pays there", /still pay every month/.test(r.error), r);
r = await boss({ action: "payDrop", way: "paypal" });
ok("disconnected: nobody new can pay with PayPal", r.ok && !way(r, "paypal").connected && (await act({ action: "payConfig" })).paypal === false, r);
ok("the unused account's reports are taken away at PayPal", Object.keys(N.hooks).length === 0 && Object.keys(L.hooks).length === 1);
const t6 = charge(L, s2);
ok("and the running subscription still counts", (await tell(L, "PAYMENT.SALE.COMPLETED", sale(s2, t6))) === 200 && !!row("SELECT 1 FROM money WHERE id=?", "pp-" + t6.id));

/* ---------- PayPal's play money ---------- */
r = await boss({ action: "payConnect", way: "paypal", ...TEST });
ok("keys for trying out are recognised", r.ok && way(r, "paypal").connected && !way(r, "paypal").live && !way(r, "paypal").works, way(r, "paypal"));
ok("customers don't see them", (await act({ action: "payConfig", session: cy.session })).paypal === false && /not switched on/.test((await act({ action: "payPal", session: cy.session, plan: "month", origin: HOME })).error));
ok("the owner does", (await act({ action: "payConfig", session: owner.session })).paypal === true);
const mine = await join("the_owner+try@example.com"),
  before = rows("SELECT * FROM money").length;
await act({ action: "payPal", session: mine.session, plan: "month", origin: HOME });
const s3 = Object.values(T.subs)[0];
s3.status = "ACTIVE";
charge(T, s3);
r = await act({ action: "payPalDone", session: mine.session, sub: s3.id });
ok("a test payment turns Pro on and is not earnings", r.paid && user("the_owner+try@example.com").plan === "Pro monthly" && rows("SELECT * FROM money").length === before, r);

/* ---------- order of the ways, and the link ---------- */
r = await boss({ action: "payPrefer", first: "link" });
ok("the owner chooses what is offered first", r.ok && (await act({ action: "payConfig" })).order[0] === "link");
r = await boss({ action: "payPrefer", url: "https://evil.example.com/pay", name: "X" });
ok("not just any address can become the payment link", /payment link from/.test(r.error), r);
r = await boss({ action: "payPrefer", url: "https://revolut.me/another", name: "Revolut" });
ok("a new link is used and the old one is in the history", (await act({ action: "payConfig" })).link.url === "https://revolut.me/another" && /was revolut\.me\//.test(row("SELECT detail FROM owner_log ORDER BY id DESC").detail));
await boss({ action: "payPrefer", way: "link", on: false });
ok("switched off: gone from Plans", (await act({ action: "payConfig" })).link === null);
r = await act({ action: "claimPayment", session: di.session, plan: "month", cur: "usd", agreed: true });
ok("who was already paying at that moment still gets Pro", r.ok && r.provisional, r);
ok("no word of a computer in any answer", !said.length, said.slice(0, 2));
if (specs.length) ok("every request fits PayPal's own description (" + held + " held against it)", !misfits.length && held > 40, [...new Set(misfits)].slice(0, 12));
log(`${good} checks passed${bad ? ", " + bad + " failed" : ""}${specs.length ? ", " + held + " requests held against PayPal's description" : ""}`);
process.exit(bad ? 1 : 0);
