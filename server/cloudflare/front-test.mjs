// Run: node server/cloudflare/front-test.mjs  (Node 22+). The server's front door: status codes, errors nobody should read, the
// request log, the health check, the owner's switches, garbage sent to every action, two-step sign-in, and one person's data
// staying out of another person's reach.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import nodeCrypto from "node:crypto";

const file = new URL("./worker.js", import.meta.url);
const W = (await import(file)).default;
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
let broken = false;
const stmt = (sql) => ({
  _a: [],
  bind(...a) {
    this._a = a;
    return this;
  },
  go(how) {
    if (broken) throw new Error("D1_ERROR: no such column: secret_thing");
    return db.prepare(sql)[how](...this._a);
  },
  async first() {
    return this.go("get") || null;
  },
  async run() {
    return { success: true, results: this.go("all") };
  },
  async all() {
    return { results: this.go("all") };
  },
});
const APP = "https://kc-app.pages.dev",
  ME = "https://w.example";
const env = {
  DB: { prepare: stmt, batch: async (s) => Promise.all(s.map((x) => x.run())) },
  SECRET: "s3cret",
  OWNER_EMAIL: "owner@example.com",
  OWNER_SIGNUP: "on",
  ORIGINS: APP,
};
let fails = 0;
const ok = (c, l) => {
  if (!c) fails++;
  process.stdout.write((c ? "PASS " : "FAIL ") + l + "\n");
};
const logs = [];
console.log = (x) => logs.push(String(x));
console.error = (x) => logs.push(String(x));
let ip = 1;
const waits = [],
  ctx = { waitUntil: (p) => waits.push(p) };
const send = async (body, path = "/") => {
  const r = await W.fetch(
    new Request(ME + path, {
      method: "POST",
      headers: { Origin: APP, "CF-Connecting-IP": "10.1." + (ip >> 8) + "." + (ip++ % 250) },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    env,
    ctx,
  );
  await Promise.all(waits.splice(0));
  return { status: r.status, head: r.headers, ...(await r.json()) };
};
const get = async (path) => {
  const r = await W.fetch(new Request(ME + path), env, ctx);
  return { status: r.status, ...(await r.json()) };
};

/* the database: the numbered steps, the whole picture and the tables the code makes by itself must agree */
const shape = (sql) => {
  const d = new DatabaseSync(":memory:");
  d.exec(sql);
  const t = {};
  for (const { name } of d.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%' ORDER BY name").all())
    t[name] = JSON.stringify(d.prepare('SELECT name,type,"notnull",dflt_value,pk FROM pragma_table_info(?)').all(name));
  return t;
};
const here = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8"),
  steps = fs.readdirSync(new URL("./migrations/", import.meta.url)).sort();
const whole = shape(here("./schema.sql"));
ok(
  JSON.stringify(shape(steps.map((f) => here("./migrations/" + f)).join("\n"))) === JSON.stringify(whole),
  steps.length + " database steps give exactly schema.sql",
);
const made = shape([...new Set(here("./worker.js").match(/CREATE TABLE IF NOT EXISTS [^"`]+/g))].join(";\n") + ";");
const odd = Object.keys(made).filter((t) => made[t] !== whole[t]);
ok(
  Object.keys(made).length > 5 && !odd.length,
  "every table the server can make by itself has the same columns there" + (odd.length ? ": not " + odd.join(", ") : ""),
);

/* status codes */
const ann = await send({ action: "signup", email: "ann@example.com", password: "good password 1", name: "Ann" });
const bob = await send({ action: "signup", email: "bob@example.com", password: "good password 2", name: "Bob" });
const own = await send({ action: "signup", email: "owner@example.com", password: "good password 3", name: "Owner" });
ok(ann.status === 200 && bob.status === 200 && own.status === 200 && own.session, "a good request answers 200");
let r = await send({ action: "signup", email: "ann@example.com", password: "good password 1" });
ok(r.status === 409 && !r.ok, "an email that already has an account answers 409");
r = await send({ action: "ping", session: "made.up" });
ok(r.status === 401 && /sign in again/i.test(r.error), "no valid sign-in answers 401 and still says so in words");
r = await send({ action: "errors", session: ann.session });
ok(r.status === 403, "a customer asking for the owner's list answers 403");
r = await send({ action: "login", email: "ann@example.com", password: "wrong one here" });
ok(r.status === 400 && r.error, "a wrong password answers 400 with a sentence");
for (const bad of ["not json", "[]", "null", "7", '{"action":"toString"}', '{"action":"__proto__"}', '{"action":["login"]}']) {
  r = await send(bad);
  ok(r.status === 400 && !r.ok, "refuses " + bad);
}

/* computer words never reach a person, and the owner hears about it */
broken = true;
r = await send({ action: "login", email: "ann@example.com", password: "good password 1" });
ok(r.status === 500 && r.error === "Something went wrong. Please try again.", "the database being away gives one calm sentence");
const sick = await get("/health");
ok(sick.status === 503 && sick.ok === false && sick.database === false, "the health check answers 503 when the database is away");
broken = false;
r = await send({ action: "syncGet", session: ann.session, idem: "x".repeat(20) });
ok(r.ok && Array.isArray(r.items), "and KC works again right after");
const real = db.prepare("SELECT COUNT(*) n FROM app_errors").get().n;
env.DB.prepare = (sql) =>
  /FROM sync WHERE/.test(sql)
    ? {
        bind: () => ({
          all: async () => {
            throw new TypeError("x is not a function");
          },
        }),
      }
    : stmt(sql);
r = await send({ action: "syncGet", session: ann.session });
env.DB.prepare = stmt;
ok(r.status === 500 && !/function/.test(r.error), "a mistake in the code is not shown either");
ok(
  db.prepare("SELECT COUNT(*) n FROM app_errors WHERE message LIKE 'Server: TypeError%'").get().n === 1 && real === 0,
  "it is written into the owner's App errors",
);

/* the request log */
const lines = logs
  .filter((l) => l.startsWith("{"))
  .map((l) => JSON.parse(l))
  .filter((l) => l.status);
ok(
  lines.length > 10 && lines.every((l) => !Number.isNaN(Date.parse(l.at)) && l.method && l.path && l.ms >= 0),
  "every request leaves one line with time, address, status and speed",
);
ok(
  lines.some((l) => l.action === "login" && l.status === 400),
  "the line says which action was asked",
);
ok(!/@example|good password|10\.1\.|wrong one/.test(logs.join("\n")), "no email, password or internet address is ever in the log");

/* health and switches */
r = await get("/health");
ok(r.status === 200 && r.ok && r.database && r.version, "the health check answers 200 when all is well");
env.AI = { run: async () => ({ response: "hello" }) };
r = await send({ action: "switches", session: ann.session, part: "images", on: false });
ok(r.status === 403, "only the owner can turn a part off");
r = await send({ action: "switches", session: own.session, part: "images", on: false });
ok(r.ok && r.off.join() === "images", "the owner turns pictures off");
r = await send({ prompt: "a red boat" }, "/image");
ok(r.status === 503 && r.off === true && /switched off/.test(r.error), "pictures are really refused, not only hidden");
r = await get("/");
ok(r.images === false && r.voice === true && r.looks === true && r.backupAI === true, "the app is told what is off, everything else stays on");
r = await send({ action: "switches", session: own.session, part: "payments", on: false });
ok(r.status === 400, "an unknown part is refused");
r = await send({ action: "switches", session: own.session, part: "images", on: true });
ok(r.off.length === 0 && (await get("/")).images === true, "and back on");
delete env.AI;

/* garbage to every action */
const text = fs.readFileSync(file, "utf8"),
  block = text.slice(text.indexOf("const ACTIONS = {"), text.indexOf("\n};", text.indexOf("const ACTIONS = {")));
const actions = [...block.matchAll(/^ {2}async (\w+)\(/gm)].map((m) => m[1]);
const fields = [
  "email",
  "password",
  "old",
  "code",
  "code2",
  "id",
  "idToken",
  "k",
  "v",
  "plan",
  "cur",
  "status",
  "part",
  "on",
  "limit",
  "offset",
  "token",
  "platform",
  "title",
  "body",
  "url",
  "google",
  "github",
  "ticket",
  "key",
  "alg",
  "client",
  "auth",
  "sig",
  "device",
  "origin",
  "lic",
  "name",
  "lang",
  "country",
  "tz",
  "provider",
  "fp",
];
const junk = [null, true, -1, 1e308, "", "\u0000", "'; DROP TABLE users; --", "x".repeat(5000), "%", "../../etc", "NaN", "😀"];
const gone = new Set(["deleteAccount"]),
  wrong = [];
for (const a of actions)
  if (!gone.has(a))
    for (const who of [ann.session, own.session])
      for (let i = 0; i < junk.length; i++) {
        const q = { action: a, session: who };
        fields.forEach((f, n) => (q[f] = junk[(i + n * (i % 2)) % junk.length]));
        const x = await send(q);
        if (x.status === 500) wrong.push(a + " with " + JSON.stringify(junk[i]).slice(0, 30));
      }
ok(
  actions.length > 25 && !wrong.length,
  actions.length + " actions take 12 kinds of garbage without breaking" + (wrong.length ? ": " + wrong.slice(0, 8).join("; ") : ""),
);
r = await send({ action: "login", email: { $ne: 1 }, password: ["x"] });
ok(r.status === 400, "an object or a list where a word belongs is refused");
ok(db.prepare("SELECT COUNT(*) n FROM users").get().n >= 3, "the users table is still there");

/* one person's data stays out of another person's reach */
const a2 = await send({ action: "login", email: "ann@example.com", password: "good password 1" });
const b2 = await send({ action: "login", email: "bob@example.com", password: "good password 2" });
await send({ action: "syncPut", session: a2.session, k: "settings", v: "ann's own" });
r = await send({ action: "syncGet", session: b2.session, user_id: "ann", id: "ann", email: "ann@example.com" });
ok(r.ok && !JSON.stringify(r).includes("ann's own"), "Bob can't read Ann's settings, whatever he adds to the question");
await send({ action: "syncPut", session: b2.session, k: "settings", v: "bob's", email: "ann@example.com", id: "ann" });
r = await send({ action: "syncGet", session: a2.session });
ok(r.items.find((x) => x.k === "settings").v === "ann's own", "and can't write over them");
for (const a of [
  "list",
  "pdf",
  "errors",
  "pendingPayments",
  "approvePayment",
  "rejectPayment",
  "loginSetup",
  "switches",
  "sendPush",
  "errorFixed",
  "modelTeam",
]) {
  if (!actions.includes(a)) continue;
  r = await send({ action: a, session: b2.session, title: "x", body: "x", id: 1, fp: "x" });
  ok(r.status === 403, "a customer can't use the owner's " + a);
}

/* lists come in pages */
const add = db.prepare("INSERT INTO app_errors(fp,message,first_at,last_at,status) VALUES(?,?,?,?,'open')");
for (let i = 0; i < 130; i++) add.run("page" + i, "Problem " + i, i, 5e12 + i);
const o2 = await send({ action: "login", email: "owner@example.com", password: "good password 3" });
r = await send({ action: "errors", session: o2.session });
const second = await send({ action: "errors", session: o2.session, offset: 100 });
ok(r.rows.length === 100 && r.more === true, "the first page holds 100 and says there is more");
ok(
  second.rows.length >= 30 && second.more === false && !second.rows.some((x) => r.rows.find((y) => y.fp === x.fp)),
  "the second page holds the rest, nothing twice",
);
r = await send({ action: "errors", session: o2.session, limit: 100000 });
ok(r.rows.length <= 200, "nobody can ask for everything at once");
const claim = db.prepare("INSERT INTO payment_claims(email,plan,amount,currency,status,created_at) VALUES(?,'month','5','usd','pending',?)");
for (let i = 0; i < 105; i++) claim.run("p" + i + "@example.com", i + 1);
r = await send({ action: "pendingPayments", session: o2.session });
ok(r.ok && r.more === true && (r.rows || r.claims || r.items || []).length === 100, "payments come in pages too");

/* two-step sign-in, with codes made the way an authenticator app makes them */
const codeOf = (key, shift = 0) => {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of key) bits += abc.indexOf(c).toString(2).padStart(5, "0");
  const n = Buffer.alloc(8);
  n.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + shift));
  const h = nodeCrypto
    .createHmac("sha1", Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))))
    .update(n)
    .digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
};
const inAnn = (code2) => send({ action: "login", email: "ann@example.com", password: "good password 1", code2 });
ok((await send({ action: "twoStep", session: a2.session })).on === false, "two-step sign-in starts off");
const start = await send({ action: "twoStart", session: a2.session });
ok(/^[A-Z2-7]{32}$/.test(start.key) && start.link.startsWith("otpauth://totp/KC:"), "KC gives a key for the authenticator app");
ok((await inAnn()).session, "nothing changes until the first code is right");
r = await send({ action: "twoOn", session: a2.session, code2: "000000" === codeOf(start.key) ? "111111" : "000000" });
ok(!r.ok && /wrong/.test(r.error), "a wrong first code does not turn it on");
ok(
  (await send({ action: "twoOn", session: a2.session, code2: codeOf(start.key, -1) })).on === true,
  "the right code turns it on, even from a clock 30 seconds behind",
);
r = await inAnn();
ok(!r.ok && r.need === "code2" && !r.session && r.status === 400, "the password alone no longer signs in");
r = await send({ action: "login", email: "ann@example.com", password: "not hers", code2: codeOf(start.key) });
ok(!r.need && !r.session, "a wrong password never learns that a code is needed");
const c1 = codeOf(start.key);
ok((await inAnn(c1)).session, "password and code sign in");
ok(!(await inAnn(c1)).session, "the same code does not work twice");
r = await send({ action: "twoStart", session: a2.session });
ok(!r.ok, "a new key can't quietly replace the old one");
r = await send({ action: "twoOff", session: a2.session, code2: "123" });
ok(!r.ok && (await send({ action: "twoStep", session: a2.session })).on, "turning it off needs a code too");
for (let i = 0; i < 5; i++) r = await inAnn("12345" + (i % 10));
r = await inAnn(codeOf(start.key, 1));
ok(/Too many wrong tries/.test(r.error) && r.status === 429, "five wrong codes close the door for a while, even for the right code");
db.exec("UPDATE two_step SET locked_until=0");
const kept = db.prepare("SELECT secret FROM two_step").get().secret;
ok(!kept.includes(start.key), "the key is locked in the database");
ok(
  (await send({ action: "twoOff", session: a2.session, code2: codeOf(start.key, 1) })).on === false && (await inAnn()).session,
  "a right code turns it off and the password is enough again",
);

process.stdout.write(fails ? "\n" + fails + " FAILED\n" : "\nALL PASS\n");
process.exit(fails ? 1 : 0);
