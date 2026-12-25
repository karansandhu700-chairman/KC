/* Two tabs of KC at once: no chat is lost and no job is done twice. Run with a local server on 8765: node .github/tabs-check.cjs */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8765/index.html", SHOTS = process.env.SHOTS || "";
let pass = 0, fail = 0; const ok = (c, l) => { if (c) pass++; else { fail++; console.log("FAIL  " + l); } };
(async () => {
  const b = await chromium.launch(), late = setTimeout(() => { console.log("FAIL  took too long"); process.exit(1); }, 60000), errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, colorScheme: "dark", serviceWorkers: "block" });
  await ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem("kc-gate-skipped", "1"); localStorage.setItem("kc_cookies", "1"); } catch (_) { /* a frame without storage */ } });
  const page = async () => { const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", e => errs.push(e.message)); return p; }, open = async p => { await p.goto(BASE, { waitUntil: "load" }); return p; };
  const up = p => p.waitForFunction(() => window.__keychat && window.__keychat.ready, null, { timeout: 12000 }), aside = p => p.waitForSelector("#kcAside button", { timeout: 9000 });
  const write = (p, t) => p.evaluate(t => { const c = { id: "c" + t.length + Date.now(), title: t, msgs: [{ role: "user", content: t }], updated: Date.now() }; S.chats.unshift(c); save(); }, t), titles = p => p.evaluate(() => S.chats.map(c => c.title));
  const A = await open(await page()); await up(A); ok(!(await A.$("#kcAside")), "one tab: nothing changes");
  /* a tab that does nothing hands over, with what it had not saved yet */
  await write(A, "from A"); const B = await open(await page()); await up(B); ok((await titles(B)).includes("from A"), "the new tab has the chat written a moment ago: " + await titles(B)); await aside(A); ok(true, "and the old tab rests");
  await write(B, "from B"); await B.evaluate(() => flush()); await A.evaluate(() => { S.chats.unshift({ id: "ghost", title: "ghost", msgs: [], updated: 1 }); return flush(); });
  /* back to the first one */
  await A.click("#kcAside button"); await up(A); const t = await titles(A); ok(t.includes("from A") && t.includes("from B") && !t.includes("ghost"), "both chats are there, the resting tab wrote nothing: " + t); await aside(B); if (SHOTS) await B.screenshot({ path: SHOTS + "/aside.png" });
  /* a busy tab keeps its work until the person decides */
  await A.evaluate(() => { document.querySelector("#input").value = "half a question"; }); const C = await open(await page()); await aside(C); ok(!(await A.$("#kcAside")), "a tab with work in it is not taken away"); ok(await C.evaluate(() => !(window.__keychat && window.__keychat.ready)), "the new one starts nothing");
  await write(A, "late words"); await C.click("#kcAside button"); await up(C); ok((await titles(C)).includes("late words"), "\"Use KC here\" brings everything along"); await aside(A);
  /* closing the active tab frees the place */
  await C.close(); await A.click("#kcAside button"); await up(A); ok((await titles(A)).length >= 3, "after closing a tab the other one opens"); await A.reload(); await up(A); ok(!(await A.$("#kcAside")), "opening again in the same tab is never refused");
  /* a tab asleep in the background cannot answer: after a second it is taken over */
  await A.evaluate(() => { kcTalk.close(); }); const D = await open(await page()); await up(D); ok(true, "a sleeping tab does not block"); await aside(A);
  const E = errs.filter(e => !/serviceWorker/i.test(e)); ok(!E.length, "no script errors: " + E.slice(0, 3));
  clearTimeout(late); await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("FAIL  " + String(e.message || e).slice(0, 300)); process.exit(1); });
