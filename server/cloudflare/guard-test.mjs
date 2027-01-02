/* Nobody else may use KC's server: foreign websites are refused, copies report their address to the owner, only KC's own robot may hand
   over the weekly designs, and the owner's Stripe key is kept locked. Stripe and GitHub are stand-ins here. */
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
let good = 0, bad = 0;
const ok = (t, v, more) => { if (v) { good++; console.log("PASS " + t); } else { bad++; console.log("FAIL " + t + (more === undefined ? "" : ": " + JSON.stringify(more).slice(0, 300))); } };
const log = console.log;
console.log = (...a) => { if (!String(a[0]).startsWith('{"at"')) log(...a); };
const W = (await import(new URL("./worker.js", import.meta.url))).default, db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const st = (sql) => ({ a: [], bind(...x) { this.a = x; return this; }, first() { return db.prepare(sql).get(...this.a) || null; }, run() { return { success: true, results: db.prepare(sql).all(...this.a) }; }, all() { return { results: db.prepare(sql).all(...this.a) }; } });
const HOME = "https://kc-app.pages.dev", env = { DB: { prepare: st, batch: async (s) => s.map((x) => x.run()) }, SECRET: "s", OWNER_EMAIL: "owner@example.com", OWNER_SIGNUP: "on", ORIGINS: HOME, KC_WATCH: "off", GOOGLE_CLIENT_ID: "x" };
let ip = 1;
const ask = (path, body, h = {}, method = "POST") => W.fetch(new Request("https://kc.test" + path, { method, headers: { "CF-Connecting-IP": "10.0.0." + ip, ...h }, ...(method === "POST" ? { body } : {}) }), env, { waitUntil() {} });
const act = async (o, origin = HOME) => { ip++; const r = await ask("/", JSON.stringify(o), { Origin: origin }); return { status: r.status, ...(await r.json()) }; };

/* foreign websites */
for (const p of ["/", "/ai", "/read", "/hear", "/image", "/look", "/upload", "/errors"]) { const r = await ask(p, "{}", { Origin: "https://stolen.example" }); ok("a foreign website gets nothing from " + p, r.status === 403, r.status); }
ok("a page without an address of its own neither", (await ask("/ai", "{}", { Origin: "null" })).status === 403);
ok("KC's own site is served", (await act({ action: "payConfig" })).ok === true);
ok("Stripe itself is not turned away", (await ask("/stripe-webhook", "{}", { Origin: "https://stripe.com" })).status !== 403);

/* copies */
const seen = async (host) => { ip++; return (await ask("/copy", host, { Origin: "https://" + host })).status; };
ok("a copy reports itself", (await seen("stolen.example")) === 204); await seen("stolen.example"); await seen("kc.other.example");
for (const x of ["kc-app.pages.dev", "abc.kc-app.pages.dev", "<b>x</b>.com", "127.0.0.1", "nodots", "a".repeat(125) + ".com", ""]) await seen(x || "x");
const owner = await act({ action: "signup", email: "owner@example.com", password: "Blue-river-77", name: "O", country: "T" }), other = await act({ action: "signup", email: "cust@example.com", password: "Blue-river-77", name: "C", country: "T" });
let c = await act({ action: "copies", session: owner.session });
ok("the owner sees only the real ones", c.ok && c.copies.length === 2 && c.copies.find((x) => x.host === "stolen.example").hits === 2, c);
ok("a customer does not", (await act({ action: "copies", session: other.session })).ok === false);
c = await act({ action: "copies", session: owner.session, drop: "stolen.example" }); ok("a finished one goes away", c.copies.length === 1); await seen("stolen.example");
ok("and stays away", (await act({ action: "copies", session: owner.session })).copies.length === 1);

/* the robot's weekly list */
const list = fs.readFileSync(new URL("../../fresh.json", import.meta.url), "utf8"), b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]), pub = await crypto.subtle.exportKey("jwk", pair.publicKey);
const stripeCalls = []; let stripeSays = null;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u === "https://token.actions.githubusercontent.com/.well-known/jwks") return Response.json({ keys: [{ ...pub, kid: "k1" }] });
  if (u.startsWith("https://api.stripe.com/v1/")) {
    const path = u.slice(26); stripeCalls.push([o.method || "GET", path, Object.fromEntries(new URLSearchParams(o.body || "")), atob(o.headers.Authorization.slice(6))]);
    if (stripeSays) { const s = stripeSays(path, o); if (s) return s; }
    if (path === "checkout/sessions") return Response.json({ id: "cs_1", url: "https://checkout.stripe.com/x" });
    if (path === "billing_portal/configurations") return Response.json({ id: "bpc_1" });
    if (path.startsWith("webhook_endpoints?")) return Response.json({ data: [{ id: "we_old", url: "https://kc.test/stripe-webhook" }, { id: "we_theirs", url: "https://other.example/x" }] });
    if (path === "webhook_endpoints") return Response.json({ id: "we_new", secret: "whsec_new" });
    if (path === "account") return Response.json({ charges_enabled: true, payouts_enabled: false });
    return Response.json({ ok: true });
  }
  throw new Error("unexpected address " + u);
};
const now = Math.floor(Date.now() / 1000), claims = { iss: "https://token.actions.githubusercontent.com", aud: "kc-accounts", exp: now + 300, nbf: now - 5, ref: "refs/heads/main", repository: "karansandhu700-chairman/KC", workflow_ref: "karansandhu700-chairman/KC/.github/workflows/scout.yml@refs/heads/main" };
const token = async (x = {}, key = pair.privateKey, alg = "RS256") => { const h = b64({ alg, kid: "k1" }) + "." + b64({ ...claims, ...x }); return h + "." + Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(h))).toString("base64url"); };
const hand = async (t, body = list) => (await ask("/fresh", body, t ? { Authorization: "Bearer " + t } : {})).status;
ok("nobody without GitHub's signature", (await hand("")) === 403 && (await hand("a.b.c")) === 403);
const stranger = (await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"])).privateKey;
ok("a false signature is refused", (await hand(await token({}, stranger))) === 403);
for (const [n, x] of [["another repository", { repository: "thief/KC", workflow_ref: "thief/KC/.github/workflows/scout.yml@refs/heads/main" }], ["another branch", { ref: "refs/heads/x" }], ["another workflow", { workflow_ref: "karansandhu700-chairman/KC/.github/workflows/x.yml@refs/heads/main" }], ["another service", { aud: "x" }], ["an old one", { exp: now - 5 }], ["another issuer", { iss: "https://evil.example" }]]) ok(n + " is refused", (await hand(await token(x))) === 403);
ok("no signature kind but GitHub's", (await hand(await token({}, pair.privateKey, "none"))) === 403);
ok("half a list is refused", (await hand(await token(), "{}")) === 400);
ok("KC's robot gets in", (await hand(await token())) === 200);
ok("and phones get its list", (await (await ask("/fresh", "", {}, "GET")).json()).styles.length === JSON.parse(list).styles.length);

/* card payments: one key, typed once by the owner */
const KEY = "sk_live_" + "a1B2".repeat(12), prove = async (who) => (await act({ action: "ownerProof", session: who.session, fresh: true })).proof,
  set = async (o, who = owner) => { const r = await act({ action: "payConnect", way: "card", secret: o.key, session: who.session, proof: await prove(owner) }), c = (r.ways || []).find((x) => x.id === "card"); return { ...r, card: c }; };
ok("not without showing who you are", /Confirm it/.test((await act({ action: "payConnect", way: "card", secret: KEY, session: owner.session })).error));
ok("only the owner can switch cards on", (await set({ key: KEY }, other)).ok === false && !stripeCalls.length);
ok("not with the publishable key", /publishable/.test((await set({ key: "pk_live_abcdefghijklmnop" })).error)); ok("not with something else", /isn't a Stripe key/.test((await set({ key: "hello" })).error));
stripeSays = () => Response.json({ error: { message: "Invalid API Key provided: " + KEY.slice(0, 12) } }, { status: 401 }); ok("a wrong key is said plainly", /does not know this key/.test((await set({ key: KEY })).error));
stripeSays = (p) => p === "billing_portal/configurations" && Response.json({ error: { message: "The provided key '" + KEY + "' does not have the required permissions" } }, { status: 403 });
const no = await set({ key: KEY }); ok("a missing right too, without the key in it", /required permissions/.test(no.error) && !JSON.stringify(no).includes("a1B2"), no); ok("and nothing was switched on", (await act({ action: "payConfig" })).card === false);
stripeSays = null; stripeCalls.length = 0;
const on = await set({ key: KEY }); ok("with the right key it is on", on.ok && on.card.connected && on.card.live && on.card.works, on); ok("the key is never sent back", !JSON.stringify(on).includes("a1B2"));
const made = stripeCalls.find((x) => x[0] === "POST" && x[1] === "webhook_endpoints"); ok("Stripe reports to this server", made && made[2].url === "https://kc.test/stripe-webhook" && Object.keys(made[2]).filter((k) => k.startsWith("enabled_events")).length === 10, made);
ok("KC's old report address is taken away, nobody else's", stripeCalls.some((x) => x[0] === "DELETE" && x[1] === "webhook_endpoints/we_old") && !stripeCalls.some((x) => x[1].includes("we_theirs")));
const kept = db.prepare("SELECT v FROM kc_state WHERE k='pay-stripe'").get().v; ok("in the database the key is locked", !kept.includes("a1B2") && !kept.includes("whsec_new"));
ok("customers see the card button", (await act({ action: "payConfig" })).card === true);
/* Stripe pauses the account: the once-a-day look hides the card button, and brings it back later */
const daily = async () => { const all = []; await W.scheduled({ cron: "17 1 * * *" }, env, { waitUntil: (p) => all.push(p) }); await Promise.all(all); };
stripeSays = (p) => p === "account" && Response.json({ charges_enabled: false, payouts_enabled: false }); await daily(); ok("no card button while Stripe can't take money", (await act({ action: "payConfig" })).card === false);
stripeSays = null; await daily(); ok("and it comes back by itself", (await act({ action: "payConfig" })).card === true);
stripeCalls.length = 0; const buy = await act({ action: "checkout", session: other.session, plan: "month", cur: "eur", origin: HOME }); ok("and can pay with it", buy.ok && stripeCalls[0][3] === KEY + ":" && stripeCalls[0][2]["adaptive_pricing[enabled]"] === "false", buy);
db.prepare("INSERT INTO stripe_subs(email,customer,status,updated_at) VALUES('cust@example.com','cus_1','active',1)").run(); stripeCalls.length = 0; await act({ action: "billingPortal", session: other.session, origin: HOME }); ok("their own page uses KC's settings", stripeCalls[0][2].configuration === "bpc_1", stripeCalls);
const drop = async () => act({ action: "payDrop", way: "card", session: owner.session, proof: await prove(owner) });
ok("not disconnected while a customer pays every month through it", /pay every month/.test((await drop()).error));
/* a key of another Stripe account: that account doesn't know the people who pay now, so KC would never hear of their next payment */
const NEXT = "sk_live_" + "c3D4".repeat(12), locked = () => db.prepare("SELECT v FROM kc_state WHERE k='pay-stripe'").get().v, before = locked();
stripeSays = (p, o) => atob(o.headers.Authorization.slice(6)) === NEXT + ":" && p === "customers/cus_1" && Response.json({ error: { message: "No such customer: 'cus_1'" } }, { status: 404 }); stripeCalls.length = 0;
const moved = await set({ key: NEXT }); ok("another account's key is refused while people pay through this one", !moved.ok && /1 customer\(s\) pay every month/.test(moved.error), moved);
ok("and nothing changed, here or at Stripe", locked() === before && !stripeCalls.some((x) => x[0] !== "GET"), stripeCalls);
stripeSays = null; ok("a new key of the same account is fine", (await set({ key: NEXT })).ok === true && locked() !== before);
db.prepare("UPDATE stripe_subs SET status='canceled'").run();
stripeSays = (p) => p.startsWith("customers/") && Response.json({ error: { message: "No such customer: 'cus_1'" } }, { status: 404 });
ok("and so is another account once nobody pays there any more", (await set({ key: KEY })).ok === true); stripeSays = null;
await drop(); ok("disconnected again", (await act({ action: "payConfig" })).card === false && !db.prepare("SELECT 1 FROM kc_state WHERE k='pay-stripe'").get());
console.log(`${good} checks passed${bad ? ", " + bad + " failed" : ""}`); process.exit(bad ? 1 : 0);
