// KC live robot: opens the LIVE site like real customers do, on phone and desktop sizes,
// and checks every main screen and KC's own server. Runs four times a day from GitHub Actions
// (the server itself looks every hour, siteWatch in worker.js).
// Any failure fails the run (GitHub emails the owner) and is also sent to KC's own
// error list, so it shows under App errors in the owner menu.
// Run by hand: node .github/live-robot.cjs   (needs: npm i playwright && npx playwright install chromium)
const { chromium } = require("playwright");
const SITE = process.env.KC_SITE || "https://kc-app.pages.dev/";
const ORIGIN = new URL(SITE).origin;
const fs = require("fs");
const cfg = fs.readFileSync(require("path").join(__dirname, "..", "kc-config.js"), "utf8");
const SERVER = (cfg.match(/accountsUrl:\s*"([^"]*)"/) || [])[1] || "";
const SIZES = [
  { name: "iPhone SE", width: 375, height: 667, mobile: true },
  { name: "iPhone 15", width: 393, height: 852, mobile: true },
  { name: "Android", width: 412, height: 915, mobile: true },
  { name: "Desktop", width: 1440, height: 900, mobile: false },
];
const fails = [], skips = [];
const fail = (what, detail) => { fails.push(what + (detail ? ": " + String(detail).slice(0, 300) : "")); console.log("FAIL " + what + (detail ? " — " + detail : "")); };
const pass = what => console.log("PASS " + what);
const noise = m => /sandboxed|ResizeObserver|webkit-masked-url/i.test(m);

async function files() {
  for (const f of ["", "index.html", "legacy.html", "sw.js", "manifest.webmanifest", "kc-errors.js", "account.js", "plans.js", "privacy.html", "terms.html", "delete-account.html", "support.html"]) {
    try { const r = await fetch(SITE + f, { cache: "no-store" }); r.ok ? pass("live file " + (f || "/")) : fail("live file " + (f || "/"), "HTTP " + r.status); }
    catch (e) { fail("live file " + (f || "/"), e.message); }
  }
}
async function server() {
  if (!SERVER) return fail("server address", "accountsUrl missing in kc-config.js");
  try { const j = await (await fetch(SERVER)).json(); j.ok ? pass("KC server answers") : fail("KC server answers", JSON.stringify(j)); }
  catch (e) { fail("KC server answers", e.message); }
  try { const r = await fetch(SERVER + "/health"), j = await r.json(); /* the database behind it, not only the server itself */
    if (r.status === 200 && j.database) pass("KC's database answers"); else if (j.off || r.status === 503) fail("KC's database answers", JSON.stringify(j)); else console.log("WARN health check: the KC server has not been updated yet");
    if (j.off && j.off.length) console.log("::warning::Switched off by the owner: " + j.off.join(", ")); }
  catch (e) { fail("KC's database answers", e.message); }
  try {
    const r = await fetch(SERVER + "/ai", { method: "POST", headers: { Origin: ORIGIN, "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "kc", body: { messages: [{ role: "user", content: "Reply with one word: ready" }] } }) });
    const t = await r.text();
    if (r.status === 429) { skips.push("KC's own AI"); console.log("::warning::KC's own AI was not checked: the robot's daily tries are used up"); }
    else if (r.ok && /data:/.test(t) && /"content"/.test(t)) pass("KC's own AI answers");
    else fail("KC's own AI answers", "HTTP " + r.status + " " + t.slice(0, 160));
  } catch (e) { fail("KC's own AI answers", e.message); }
  try {
    const r = await fetch(SERVER + "/errors", { method: "POST", headers: { Origin: ORIGIN }, body: JSON.stringify({ errors: [] }) });
    const j = await r.json();
    if (j.ok) pass("error reporting route");
    else if (/Unknown action/.test(j.error || "")) console.log("WARN error reporting route: the KC server has not been updated yet (deploy the server)");
    else fail("error reporting route", JSON.stringify(j));
  } catch (e) { fail("error reporting route", e.message); }
}
async function screens(browser) {
  for (const s of SIZES) {
    // 1) A new visitor must get the sign-up screen with name, email and their own password.
    let ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, isMobile: s.mobile, hasTouch: s.mobile });
    let p = await ctx.newPage(); const errs = [], bad = [];
    p.on("pageerror", e => { if (!noise(e.message)) errs.push(e.message); });
    p.on("response", r => { if (r.url().startsWith(ORIGIN) && r.status() >= 400) bad.push(r.status() + " " + r.url().replace(ORIGIN, "")); });
    try {
      await p.goto(SITE, { waitUntil: "load", timeout: 45000 }); await p.waitForTimeout(2500);
      const gate = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; return { gate: v("#kcGate"), email: v("#gEmail"), pw: v("#gPw") }; });
      gate.gate && gate.email && gate.pw ? pass(s.name + ": new visitor sees sign-up") : fail(s.name + ": new visitor sees sign-up", JSON.stringify(gate));
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      wide <= 2 ? pass(s.name + ": no sideways scroll") : fail(s.name + ": sideways scroll", wide + " px");
    } catch (e) { fail(s.name + ": open site", e.message); }
    await ctx.close();
    // 2) A signed-in customer opens straight into chat; Plans and Code open.
    ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, isMobile: s.mobile, hasTouch: s.mobile });
    await ctx.addInitScript(() => { try { localStorage.setItem("kc-account-v1", JSON.stringify({ session: "robot", email: "robot@kc.test", name: "Robot", owner: false, ping: Date.now() })); localStorage.setItem("kc-welcomed", "1"); } catch (e) {} });
    p = await ctx.newPage();
    p.on("pageerror", e => { if (!noise(e.message)) errs.push(e.message); });
    p.on("response", r => { if (r.url().startsWith(ORIGIN) && r.status() >= 400) bad.push(r.status() + " " + r.url().replace(ORIGIN, "")); });
    try {
      await p.goto(SITE, { waitUntil: "load", timeout: 45000 }); await p.waitForTimeout(2500);
      const st = await p.evaluate(() => { const g = document.querySelector("#kcGate"); const gateOn = !!g && !g.hidden && g.getBoundingClientRect().height > 0; return { gateOn, input: !!document.querySelector("#input") }; });
      !st.gateOn && st.input ? pass(s.name + ": customer opens straight to chat") : fail(s.name + ": customer opens straight to chat", JSON.stringify(st));
      const own = await p.evaluate(() => { const n = document.querySelector("#ownerNav"); return { line: !!n, shown: [...document.querySelectorAll(".navitem[hidden]")].filter(e => getComputedStyle(e).display !== "none").map(e => e.id) }; });
      !own.line && !own.shown.length ? pass(s.name + ": a customer sees nothing of the owner's") : fail(s.name + ": a customer sees nothing of the owner's", JSON.stringify(own));
      await p.evaluate(() => { location.hash = "#plans"; }); await p.waitForTimeout(1500);
      const up = p.locator('[data-act="pay"]').first();
      if (await up.count()) { await up.click(); await p.waitForTimeout(600); pass(s.name + ": Plans opens with Upgrade"); } else fail(s.name + ": Plans opens with Upgrade");
      (await p.locator('[data-act="revolut"]').count()) ? pass(s.name + ": Upgrade shows the Revolut payment") : fail(s.name + ": Upgrade shows the Revolut payment");
      await p.evaluate(() => { location.hash = ""; }); await p.waitForTimeout(500);
    } catch (e) { fail(s.name + ": signed-in customer", e.message); }
    await ctx.close();
    errs.length ? fail(s.name + ": page errors", [...new Set(errs)].join(" | ")) : pass(s.name + ": no page errors");
    bad.length ? fail(s.name + ": files that failed to load", [...new Set(bad)].join(", ")) : pass(s.name + ": every file loaded");
  }
}
async function report() {
  if (!fails.length || !SERVER) return;
  try {
    await fetch(SERVER + "/errors", { method: "POST", headers: { Origin: ORIGIN },
      body: JSON.stringify({ errors: fails.slice(0, 10).map(f => ({ m: "Live robot: " + f, src: "live-robot", page: "/robot", ua: "KC live robot", v: "robot", steps: [], first: true })) }) });
  } catch (e) {}
}
(async () => {
  await files(); await server();
  const browser = await chromium.launch(); try { await screens(browser); } finally { await browser.close(); }
  await report();
  console.log(fails.length ? "\n" + fails.length + " problem(s) on the live site." : skips.length ? "\nLive site: everything that was checked works. Not checked: " + skips.join(", ") : "\nLive site: everything works.");
  process.exit(fails.length ? 1 : 0);
})();
