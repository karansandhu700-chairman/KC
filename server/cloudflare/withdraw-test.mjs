// Run: node server/cloudflare/withdraw-test.mjs  (Node 22+). The 14 days: who may withdraw, how much goes back, and that nothing more is charged.
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import { webcrypto as C } from "node:crypto";
const W = (await import(new URL("./worker.js", import.meta.url))).default, OWNER = "owner@test.example", DAY = 864e5;
let pass = 0, fail = 0; const ok = (c, l) => { console.log((c ? "PASS " : "FAIL ") + l); if (c) pass++; else fail++; };
const kp = await C.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), LIC = JSON.stringify(await C.subtle.exportKey("jwk", kp.privateKey));
const fresh = (extra = {}) => {
  const db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const S = (sql) => ({ sql, _a: [], bind(...a) { this._a = a; return this; }, _run() { return db.prepare(sql).all(...this._a); }, async first() { return this._run()[0] || null; }, async run() { this._run(); return {}; }, async all() { return { results: this._run() }; } });
  return { db, DB: { prepare: S, batch: async (l) => l.map((s) => ({ results: s._run() })) }, SECRET: "secret", OWNER_EMAIL: OWNER, OWNER_SIGNUP: "on", ORIGINS: "", LIC_PRIVATE_KEY: LIC, ...extra };
};
let ip = 0; const call = async (env, o) => (await W.fetch(new Request("https://w/", { method: "POST", headers: { "CF-Connecting-IP": "1.2.3." + (ip++ % 250) }, body: JSON.stringify(o) }), env, { waitUntil() {} })).json();
const join = async (env, email) => (await call(env, { action: "signup", email, password: "Long-enough-9", name: "Ann Sample" })).session;
const at = async (t, f) => { const real = Date.now; Date.now = () => t; try { return await f(); } finally { Date.now = real; } };
const asked = []; globalThis.fetch = async (u, o) => { asked.push((o && o.method || "GET") + " " + u + " " + String(o && o.body || "")); return new Response(JSON.stringify({ data: [{ status: "ok" }] })); };
const say = (session, o) => ({ action: "withdraw", session, name: "Ann Sample", said: "KC Pro, monthly", ...o });

{ const env = fresh(), a = await join(env, "ann@test.example"), own = await join(env, OWNER), T = Date.now();
  let r = await call(env, { action: "withdrawInfo", session: a }); ok(r.ok && r.buy === null, "nobody paid: nothing to give back");
  await call(env, { action: "claimPayment", session: a, plan: "month", cur: "eur", agreed: true }); r = await call(env, { action: "withdrawInfo", session: a });
  ok(r.buy.amount === 500 && r.buy.agreed && r.buy.way === "revolut" && r.buy.waits, "a Revolut payment counts from the day it was made"); ok(env.db.prepare("SELECT words FROM consents").get().words.includes("minus the days already used"), "what the person agreed to is kept, word for word");
  r = await at(T + 9.5 * DAY, () => call(env, { action: "withdrawInfo", session: a })); ok(!r.buy.late && r.buy.back === 500 - Math.floor((500 * 10) / 30), "after ten days a third is used: " + r.buy.back);
  r = await at(T + 9.5 * DAY, () => call(env, say(a))); ok(r.ok && /^W[0-9A-F]{10}$/.test(r.id) && r.back.amount === 334 && r.back.currency === "eur" && r.at && r.said === "KC Pro, monthly", "the receipt says who, what, when and how much: " + JSON.stringify(r));
  ok((await call(env, { action: "withdrawals", session: a })).ok === false, "a customer cannot read the list"); let l = await call(env, { action: "withdrawals", session: own }); ok(l.rows.length === 1 && l.rows[0].back === 334 && l.rows[0].status === "new", "the owner sees what to send back");
  l = await call(env, { action: "withdrawals", session: own, done: r.id }); ok(l.rows[0].status === "done" && l.rows[0].done_at, "and marks it as done"); ok((await call(env, { action: "withdrawInfo", session: a })).said.status === "done", "the customer sees that too");
  for (let i = 0; i < 4; i++) r = await at(T + 9.6 * DAY, () => call(env, say(a))); ok(!r.ok && /already has/.test(r.error), "not more than three a day"); ok(!(await call(env, say(a, { name: " " }))).ok && !(await call(env, say(a, { said: "" }))).ok, "a name and the contract are needed"); }
{ const env = fresh(), a = await join(env, "ann@test.example"), T = Date.now(); await call(env, { action: "claimPayment", session: a, plan: "year", cur: "usd" });
  let r = await at(T + 13 * DAY, () => call(env, { action: "withdrawInfo", session: a })); ok(r.buy.back === 4900, "nobody told them about the days: everything goes back");
  r = await at(T + 14 * DAY, () => call(env, { action: "withdrawInfo", session: a })); ok(!r.buy.late, "the fourteenth day still counts"); r = await at(T + 17 * DAY, () => call(env, { action: "withdrawInfo", session: a })); ok(!r.buy.late, "a time zone, a weekend or a holiday never costs anybody their right"); r = await at(T + 19.01 * DAY, () => call(env, { action: "withdrawInfo", session: a })); ok(r.buy.late, "after that the time is over");
  r = await at(T + 21 * DAY, () => call(env, say(a))); ok(r.ok && r.late && r.back === null, "a late message is still received and answered"); }
{ const env = fresh({ STRIPE_SECRET: "sk_live_x", STRIPE_WEBHOOK: "w" }), a = await join(env, "ann@test.example"), T = Date.now(); env.db.prepare("INSERT INTO money(id,at,email,way,kind,plan,amount,currency) VALUES('cs_1',?,?,'card','paid','month',500,'usd')").run(T - 2 * DAY, "ann@test.example"); env.db.prepare("INSERT INTO stripe_subs VALUES(?,?,?,?,?,?)").run("ann@test.example", "cus_1", "sub_1", "month", "active", T);
  asked.length = 0; const r = await call(env, say(a)); ok(r.ended && asked.some((x) => /^DELETE .*subscriptions\/sub_1/.test(x)), "a card subscription is ended at once"); ok(env.db.prepare("SELECT status FROM stripe_subs").get().status === "canceled" && r.back.amount === 500, "nothing more is charged"); ok(!asked.some((x) => /refund/.test(x)), "KC never moves money by itself"); }
{ const env = fresh(); let r = await call(env, { action: "withdraw", email: "lost@test.example", name: "Lost Person", said: "KC Pro, paid on Monday" }); ok(r.ok && r.id && r.back === null, "somebody who can't sign in can still say it"); ok(env.db.prepare("SELECT known FROM withdrawals").get().known === 0, "and the owner sees that the person is not proven"); ok(!(await call(env, { action: "withdraw", email: "x", name: "a", said: "b" })).ok, "with a real address only"); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
