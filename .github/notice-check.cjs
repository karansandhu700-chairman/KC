/* What a phone or computer shows when KC's empty notice arrives and KC is closed: the real service worker, woken by the browser's own push test.
   Needs the whole Chromium (channel "chromium"): the small headless one cannot show notices.
   Run with a local server on 8765: node .github/notice-check.cjs */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8765/", ASK = "https://accounts.example.com/";
let pass = 0, fail = 0; const ok = (c, l) => { console.log((c ? "PASS " : "FAIL ") + l); if (c) pass++; else fail++; };
(async () => {
  const late = setTimeout(() => { console.log("FAIL took too long"); process.exit(1); }, 50000), b = await chromium.launch({ channel: "chromium" }), ctx = await b.newContext({ permissions: ["notifications"] });
  await ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), async r => { /* no other company is reached; KC's server is played here */
    if (!r.request().url().startsWith(ASK)) return r.abort(); asked.push(r.request().postData() || ""); if (!answer) return r.abort();
    return r.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" }, body: JSON.stringify(answer) }); });
  const asked = []; let answer = null; const p = await ctx.newPage(); await p.goto(BASE + "support.html"); const cdp = await ctx.newCDPSession(p); let reg; const known = new Promise(r => cdp.on("ServiceWorker.workerRegistrationUpdated", e => { const x = e.registrations.find(x => !x.isDeleted); if (x) { reg = x.registrationId; r(); } })); await cdp.send("ServiceWorker.enable");
  await p.evaluate(async () => { await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready; }); await known;
  const words = w => p.evaluate(async w => { const c = await caches.open("kc-words"), at = new URL("kc-push-words", location.href); if (w) await c.put(at, new Response(JSON.stringify(w))); else await c.delete(at); }, w);
  const arrives = async (data = "") => { await p.evaluate(async () => { for (const n of await (await navigator.serviceWorker.ready).getNotifications()) n.close(); }); await cdp.send("ServiceWorker.deliverPushMessage", { origin: new URL(BASE).origin, registrationId: reg, data });
    return p.evaluate(async () => { const r = await navigator.serviceWorker.ready; for (let i = 0; i < 80; i++) { const l = await r.getNotifications(); if (l.length) return l.map(n => ({ title: n.title, body: n.body, url: n.data && n.data.url, icon: n.icon, n: l.length }))[0]; await new Promise(z => setTimeout(z, 100)); } return null; }); };
  await words(null); let n = await arrives(); ok(n && n.title === "KC" && /job is ready/.test(n.body), "without saved words it still says something true: " + JSON.stringify(n)); ok(n && n.url === BASE && /icon-192\.png$/.test(n.icon), "a tap opens KC, with KC's own icon");
  await words({ title: "KC", body: "Dein Auftrag ist fertig. Tippe, um ihn zu lesen." }); n = await arrives(); ok(n && /^Dein Auftrag/.test(n.body), "it speaks the person's language, though the notice itself was empty"); ok(!asked.length, "a customer's device asks nobody anything");
  await words({ title: "KC", body: "x", ask: ASK }); answer = { ok: true, words: { title: "Someone wants their money back", body: "Answer within 14 days." } }; n = await arrives();
  if (n && /money back/.test(n.title)) { ok(/#owner$/.test(n.url), "the owner's device hears what it is about, and a tap opens the owner panel"); ok(asked.length === 1 && /pushWords/.test(asked[0]), "asked once, at KC's own server"); } else ok(n && n.title === "KC" && /news in KC/.test(n.body), "the owner's device could not ask, and says so without a guess: " + JSON.stringify(n));
  answer = null; n = await arrives(); ok(n && /news in KC/.test(n.body), "KC's server does not answer: a neutral notice, never a wrong one"); ok(n && n.n === 1, "one notice at a time, they do not pile up");
  await b.close(); clearTimeout(late); console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
