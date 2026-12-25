/* The published copy of KC (scripts/publish/build.mjs): works at its own address, shows a message anywhere else, holds nothing private,
   and takes over the chats from KC's old address. No internet: every address is answered from the folder.
     KC_TOOLS=... node .github/copy-lock-check.cjs [folder]   (makes the folder itself when none is given) */
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const root = path.join(__dirname, ".."), own = !process.argv[2], dist = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), "kc-dist-"));
if (own) console.log(execFileSync("node", [path.join(root, "scripts/publish/build.mjs"), dist, "live"], { encoding: "utf8" }).trim());
const REAL = "https://kc-app.pages.dev", OLD = "https://karansandhu700-chairman.github.io", THIEF = "https://free-ai.stolen.example", moved = path.join(root, "scripts/publish/moved");
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", webmanifest: "application/manifest+json", png: "image/png", webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", jpg: "image/jpeg" };
let bad = 0; const ok = (t, v, more) => { if (!v) bad++; console.log((v ? "ok   " : "FAIL ") + t + (v || more === undefined ? "" : ": " + String(more).slice(0, 300))); };
(async () => {
  const b = await chromium.launch();
  async function open(where, how = {}) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), told = [], errors = [];
    if (how.fast) await c.addInitScript(() => { const t = window.setTimeout; window.setTimeout = (f, ms, ...a) => t(f, ms > 1000 ? 60 : ms, ...a); });
    await c.route("**/*", async (r) => {
      const u = new URL(r.request().url()); let folder = u.origin === REAL || u.origin === THIEF ? dist : u.origin === OLD ? moved : "", p = decodeURIComponent(u.pathname);
      if (u.origin === OLD) p = p.replace(/^\/KC/, "");
      const f = path.join(folder || "/nothing", p.endsWith("/") ? p + "index.html" : p); if (!folder || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: folder ? 404 : 503, body: "" });
      let body = fs.readFileSync(f); if (how.cut && how.cut.test(f)) body = Buffer.from(String(body).replace(/\/copy/g, "/x").replace(/setTimeout\(function\(\)\{var \w+=document,\w+="https:\/\/kc-app/, "void(function(){var n=document,o=\"https://kc-app"));
      await r.fulfill({ status: 200, body, contentType: TYPES[f.split(".").pop()] || "application/octet-stream" });
    });
    await c.exposeBinding("kcSent", (_, u, d) => { told.push(u + " " + d); }); /* the test tool does not see beacons */
    await c.addInitScript(() => { navigator.sendBeacon = (u, d) => { window.kcSent(String(u), String(d)); return true; }; });
    const p = await c.newPage(); p.on("pageerror", (e) => /* the test tool itself reads serviceWorker inside sandboxed previews */ /Service worker is disabled/.test(e.message) || errors.push(e.message)); await p.goto(where, { waitUntil: "commit" }); if (!where.startsWith(THIEF)) await p.waitForLoadState("load"); return { c, p, told, errors };
  }
  const locked = (p) => p.evaluate(() => /This is a copy of KC/.test(document.body.innerText)), one = async (f) => { try { await f(); } catch (e) { ok("a check could run", false, e.message.split("\n")[0]); } };
  await Promise.all([
    one(async () => { const { c, p, told, errors } = await open(REAL + "/", { fast: 1 }); await p.waitForTimeout(4000); ok("at KC's own address the app opens", await p.evaluate(() => !!document.querySelector("#input") && typeof S === "object") && !(await locked(p)), (await p.innerText("body")).slice(0, 200)); ok("without an error", !errors.length, errors.join(" | ")); ok("and tells nobody", !told.some((x) => /\/copy/.test(x)), told.join(" | ")); await c.close(); }),
    one(async () => { const { c, p, told } = await open(THIEF + "/"); await p.waitForTimeout(2500); ok("on another address there is only the message", await locked(p)); ok("with a button to the real KC", (await p.getAttribute("a", "href")) === REAL + "/"); ok("nothing of the app is left", await p.evaluate(() => !document.querySelector("#input"))); ok("the owner is told the address, once", told.length === 1 && /workers\.dev\/copy free-ai\.stolen\.example$/.test(told[0]), told.join(" | ")); await p.screenshot({ path: process.env.OUT ? process.env.OUT + "/copy.png" : undefined }); await c.close(); }),
    one(async () => { const { c, p } = await open(THIEF + "/", { fast: 1, cut: /kc-config\.js$/ }); await p.waitForTimeout(4500); ok("with the first lock cut out, the next one shuts it", await locked(p)); await c.close(); }),
    one(async () => { const { c, p } = await open(THIEF + "/legacy.html"); await p.waitForTimeout(3000); ok("the copy for old phones is locked too", await locked(p)); await c.close(); }),
    one(async () => {
      const { c, p, errors } = await open(OLD + "/KC/");
      await p.evaluate(() => new Promise((res) => { const r = indexedDB.open("keychat", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains("kv")) return res(); const t = db.transaction("kv", "readwrite"); t.objectStore("kv").put({ chats: [{ id: "c1", title: "Holiday plan", msgs: [{ role: "user", content: "Plan a trip" }] }, { id: "c2", title: "empty", msgs: [] }], memory: ["Likes tea"], agent: { id: "p1", title: "My shop", files: { "index.html": "<h1>Shop</h1>" }, msgs: [], gh: { token: "secret-token" } }, keys: { groq: { key: "gsk_secret" } } }, "state"); t.oncomplete = () => { db.close(); res(); }; }; }));
      await p.reload(); await p.waitForTimeout(700); ok("the old address offers to take the chats along", /You have 2 chats/.test(await p.innerText("body")), await p.innerText("body")); if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/moved.png" });
      const [w] = await Promise.all([c.waitForEvent("page"), p.click("#take")]); await w.waitForLoadState("load"); await p.waitForFunction(() => /Done/.test(document.querySelector("#say").textContent), null, { timeout: 12000 }).catch(() => {});
      const got = await w.evaluate(() => ({ chats: S.chats.map((x) => x.title), work: (S.agentList || []).map((x) => x.title), memory: S.memory, all: JSON.stringify(S) }));
      ok("they arrive at the new address", got.chats.includes("Holiday plan") && got.work.includes("My shop") && (got.memory || []).includes("Likes tea"), JSON.stringify([got.chats, got.work, got.memory])); ok("keys and passwords stay behind", !/secret-token|gsk_secret/.test(got.all)); ok("the old page says it is done", /Done/.test(await p.innerText("#say")), await p.innerText("#say")); await c.close(); }),
    one(async () => { const { c, p } = await open(REAL + "/"); await p.waitForTimeout(1500); await p.evaluate(() => { window.postMessage({ kc: "chats", chats: [{ id: "x", title: "planted", msgs: [] }] }, "*"); }); await p.waitForTimeout(300); ok("nobody else can plant chats", await p.evaluate(() => !S.chats.some((x) => x.title === "planted"))); await c.close(); }),
  ]);
  await b.close();
  for (const f of ["server", "scripts", "docs", ".github", "mobile", "marketing", "DECISIONS.md", "README.md", "package.json", "NEXT.md"]) ok("not published: " + f, !fs.existsSync(path.join(dist, f)));
  const mine = fs.readdirSync(dist).filter((f) => /\.(js|css|html)$/.test(f) && !f.startsWith("_")); const without = mine.filter((f) => !/Karandeep Singh Sandhu/.test(fs.readFileSync(path.join(dist, f), "utf8").slice(0, 400))); ok("every file carries the copyright line", !without.length, without.join(" "));
  if (own) fs.rmSync(dist, { recursive: true, force: true });
  console.log(bad ? bad + " PROBLEMS" : "ALL PASS"); process.exit(bad ? 1 : 0);
})();
