// Run: node server/cloudflare/nolimit-test.mjs  (stand-in D1 and a fake Workers AI)
// The owner has no daily limit anywhere in KC. Everybody else keeps theirs, and nothing the owner does takes a customer's share.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
const W = (await import(new URL("./worker.js", import.meta.url))).default;
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const stmt = (sql) => ({
  _a: [],
  bind(...a) {
    const s = stmt(sql);
    s._a = a;
    return s;
  },
  first() {
    return db.prepare(sql).get(...this._a) || null;
  },
  run() {
    return { success: true, results: db.prepare(sql).all(...this._a) };
  },
  all() {
    return { results: db.prepare(sql).all(...this._a) };
  },
});
const SITE = "https://kc-app.pages.dev";
const say = () => new Response('data: {"response":"Hello"}\n\ndata: [DONE]\n\n').body;
const env = {
  DB: { prepare: stmt, batch: async (l) => l.map((s) => s.run()) },
  SECRET: "s3cret",
  ORIGINS: SITE,
  KC_WATCH: "off",
  OWNER_EMAIL: "owner@example.com",
  OWNER_SIGNUP: "on",
  AI: {
    run: async (m, i) =>
      i.audio ? { text: "Hello", transcription_info: { language: "en", duration: 600 } } : i.messages ? (i.stream ? say() : { response: "Hello" }) : { image: "QUJD" },
  },
};
globalThis.fetch = async () => new Response("<html><title>A page</title><body><p>Words on a page that anybody may read.</p></body></html>", { headers: { "content-type": "text/html" } });
let bad = 0;
const ok = (c, t, x) => {
  console.log((c ? "PASS " : "FAIL ") + t + (c || x === undefined ? "" : "  " + JSON.stringify(x).slice(0, 300)));
  if (!c) bad++;
};
let ip = 0;
const send = async (path, body, from) => {
  const r = await W.fetch(new Request("https://w" + path, { method: "POST", headers: { Origin: SITE, "CF-Connecting-IP": from || "10.0.0." + (++ip % 250) }, body: JSON.stringify(body) }), env, { waitUntil() {} });
  const t = await r.text();
  let j = {};
  try {
    j = JSON.parse(t);
  } catch {
    /* an answer that streams */
  }
  return { s: r.status, ok: r.status === 200, ...j };
};
const join = async (email) => (await send("/", { action: "signup", email, password: "Blue-river-77", name: "Test" })).session;
const owner = await join("owner@example.com"), ann = await join("ann@example.com"), day = new Date().toISOString().slice(0, 10);
ok(!!owner && !!ann, "two accounts: the owner and a customer");
const used = (who, what, n) => db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES(?,?,?,?,0,0) ON CONFLICT(email,day,provider) DO UPDATE SET requests=?").run(who, day, what, n, n);
const count = (who, what) => db.prepare("SELECT requests n FROM ai_usage WHERE email=? AND day=? AND provider=?").get(who, day, what)?.n || 0;
const P = "data:image/jpeg;base64," + Buffer.alloc(900, 7).toString("base64"), A = Buffer.alloc(900, 7).toString("base64"), ask = { messages: [{ role: "user", content: "Hello" }], stream: true };

/* each kind of help: what is asked, and the name it is counted under */
const KINDS = [
  ["an answer of KC 1", "/ai", { provider: "kc", body: ask }, "kc"],
  ["an answer of KC 1 Max", "/ai", { provider: "pro", body: ask }, "pro"],
  ["a photo made by KC", "/image", { prompt: "a cafe" }, "img"],
  ["a photo drawn in a look", "/look", { photo: P, look: "clay" }, "look"],
  ["minutes of voice", "/hear", { audio: A }, "hear"],
];
for (const [name, path, body, kind] of KINDS) {
  for (const who of ["owner@example.com", "ann@example.com"]) used(who, kind, 99999);
  const mine = await send(path, { ...body, session: owner }), hers = await send(path, { ...body, session: ann });
  ok(mine.ok && mine.s === 200, name + ": the owner goes on", mine);
  ok(hers.s === 429, "and a customer is still stopped at their limit", hers);
  ok(!("left" in mine), "the owner is not told that something runs out", mine.left);
}

/* long texts, and the day everybody's share gets smaller */
db.exec("DELETE FROM ai_usage");
used("owner@example.com", "own", 5e5);
used("ann@example.com", "own", 5e5);
used("*pot", "units", 9900);
for (const [name, , body] of KINDS.slice(0, 2)) {
  ok((await send("/ai", { ...body, session: owner })).s === 200, name + ": long texts and a busy day don't stop the owner");
  ok((await send("/ai", { ...body, session: ann })).s === 429, "a customer is stopped");
}

/* what everyone shares: the owner is not held up by it and takes nothing out of it */
db.exec("DELETE FROM ai_usage");
used("all", "look", 20);
used("all", "hear", 6000);
ok((await send("/look", { photo: P, look: "clay", session: owner })).ok && count("all", "look") === 20, "the shared photo limit is full: the owner still gets a photo, and nothing is taken", count("all", "look"));
ok((await send("/look", { photo: P, look: "clay", session: ann })).s === 429, "a customer has to wait for tomorrow");
ok((await send("/hear", { audio: A, session: owner })).ok && count("all", "hear") === 6000, "the same for voice", count("all", "hear"));
ok(count("owner@example.com", "look") === 1 && count("owner@example.com", "hear") === 600, "what the owner used is still written down", [count("owner@example.com", "look"), count("owner@example.com", "hear")]);
{
  const run = env.AI.run;
  env.AI.run = async () => {
    throw new Error("busy");
  };
  await send("/look", { photo: P, look: "clay", session: owner });
  env.AI.run = run;
  ok(count("all", "look") === 20 && count("owner@example.com", "look") === 1, "a photo of the owner that failed changes nobody's number", [count("all", "look"), count("owner@example.com", "look")]);
}

/* reading web pages is counted by connection */
used("anon:9.9.9.9", "read", 500);
used("anon:9.9.9.9", "readpic", 500);
const page = { url: "https://example.com/" };
ok((await send("/read", { ...page, session: owner }, "9.9.9.9")).ok, "the owner reads any number of pages");
ok((await send("/read", page, "9.9.9.9")).s === 429 && (await send("/read", { ...page, session: ann }, "9.9.9.9")).s === 429 && (await send("/read", { ...page, session: "made.up" }, "9.9.9.9")).s === 429, "nobody else does, also not with a made-up sign-in");

/* jobs of KC agent that run while KC is closed */
const job = (session, id) => send("/", { action: "agentSave", session, id, goal: "Three post ideas", title: "Ideas", next: Date.now() + 1000, every: 1, tz: "UTC" });
let saved = 0;
for (let i = 0; i < 12; i++) if ((await job(owner, "mine" + i)).ok) saved++;
ok(db.prepare("SELECT COUNT(*) n FROM agent_jobs WHERE email='owner@example.com'").get().n === 12 && saved === 12, "the owner keeps as many jobs as they like", saved);
await job(ann, "hers1");
await job(ann, "hers2");
ok(db.prepare("SELECT COUNT(*) n FROM agent_jobs WHERE email='ann@example.com'").get().n === 1, "a customer on the free plan has one");
used("agent:all", "agent", 10);
used("owner@example.com", "agent", 5);
db.exec("DELETE FROM agent_jobs WHERE id NOT IN ('mine1','hers1')");
db.exec("UPDATE agent_jobs SET next_at=" + (Date.now() - 1000));
const wait = [];
await W.scheduled({ cron: "*/15 * * * *", scheduledTime: Date.now() }, env, { waitUntil: (p) => wait.push(p) });
await Promise.all(wait);
const ran = db.prepare("SELECT job, ok FROM agent_results").all();
ok(ran.length === 1 && ran[0].job === "mine1" && ran[0].ok === 1 && count("agent:all", "agent") === 10, "everyone's jobs of today are used up: the owner's job runs, the customer's waits, and no place is taken", [ran, count("agent:all", "agent")]);

/* a sign-in that was ended gives nothing */
db.prepare("INSERT INTO account_sec(user_id,sessions_from) VALUES((SELECT id FROM users WHERE email='owner@example.com'),?) ON CONFLICT(user_id) DO UPDATE SET sessions_from=excluded.sessions_from").run(Date.now() + 1e6);
used("anon:8.8.8.8", "look", 5);
ok((await send("/look", { photo: P, look: "clay", session: owner }, "8.8.8.8")).s === 429 && (await send("/read", { ...page, session: owner }, "9.9.9.9")).s === 429, "a sign-in the owner has ended is a stranger's");

console.log(bad ? bad + " failed" : "All passed");
process.exit(bad ? 1 : 0);
