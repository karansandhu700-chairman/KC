/* Tries KC's real server code with Cloudflare's real AI, without publishing anything. It uses KC's daily free allowance, so it asks
   only what you name:
     CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... node server/cloudflare/real-ai.mjs max "question"
   First word: kc1 (everyday), code, max (KC 1 Max as a paying member) or spare (the last helper, alone). */
import { DatabaseSync } from "node:sqlite"; import fs from "fs";
const [kind, ask] = process.argv.slice(2), ACC = process.env.CLOUDFLARE_ACCOUNT_ID, KEY = process.env.CLOUDFLARE_API_TOKEN;
if (!/^(kc1|code|max|spare)$/.test(kind || "") || !ask || !ACC || !KEY) { console.log('Use: node server/cloudflare/real-ai.mjs kc1|code|max|spare "question", with CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN set'); process.exit(2); }
const W = (await import(new URL("./worker.js", import.meta.url))).default, db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const stmt = sql => ({ _a: [], bind(...a) { this._a = a; return this; }, first() { return db.prepare(sql).get(...this._a) || null; }, run() { return { success: true, results: db.prepare(sql).all(...this._a) }; }, all() { return { results: db.prepare(sql).all(...this._a) }; } });
const used = [], run = async (model, opts, more) => {
  used.push(model); if (kind === "spare" && !/granite/.test(model)) throw new Error("left out on purpose, to try the last helper");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/ai/run/${model}`, { method: "POST", signal: more && more.signal, headers: { Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(opts) });
  if (!r.ok) { const j = await r.json().catch(() => ({})), e = (j.errors || [])[0] || {}; console.log(`   ${model}: ${r.status} ${e.code || ""} ${String(e.message || "").slice(0, 160)}`); throw new Error(`${e.code || r.status}: ${e.message || "error"}`); }
  return opts.stream ? r.body : (await r.json()).result; };
const env = { DB: { prepare: stmt, batch: async s => s.map(x => x.run()) }, SECRET: "only-for-this-try", OWNER_EMAIL: "owner@example.com", GOOGLE_CLIENT_ID: "x", ORIGINS: "https://example.org", AI: { run } };
const post = (path, o) => W.fetch(new Request("https://w" + path, { method: "POST", headers: { Origin: "https://example.org", "Content-Type": "application/json" }, body: JSON.stringify(o) }), env, { waitUntil() {} });
const me = await (await post("/", { action: "signup", email: "try@example.com", password: "Blue-river-77", name: "Try", country: "Test" })).json();
db.prepare("UPDATE users SET plan='Pro monthly', pro_until=? WHERE email='try@example.com'").run(new Date(Date.now() + 864e5).toISOString().slice(0, 10));
const t0 = Date.now(), r = await post("/ai", { provider: kind === "max" ? "pro" : "kc", session: me.session, ...(kind === "code" ? { task: "code" } : {}), body: { messages: [{ role: "system", content: "You are KC, a helpful assistant. Answer in the language of the question." }, { role: "user", content: ask }], max_tokens: kind === "code" ? 8000 : 2000 } });
let first = 0, text = "", buf = "", end = ""; const dec = new TextDecoder();
if (r.status === 200) for await (const c of r.body) { buf += dec.decode(c, { stream: true }); const L = buf.split("\n"); buf = L.pop(); for (const l of L) { const d = l.replace(/^data:/, "").trim(); if (d[0] !== "{") continue; try { const j = JSON.parse(d).choices[0]; if (j.delta && j.delta.content) { first = first || Date.now() - t0; text += j.delta.content; } end = j.finish_reason || end; } catch (_) { /* half a line */ } } }
else text = await r.text();
console.log(`${kind}: status ${r.status}, ${r.headers.get("X-KC-Model") || "-"}, first word ${first} ms, all ${Date.now() - t0} ms, ${text.length} letters, end ${end || "-"}, asked ${used.join(", ")}\n${text}`);
