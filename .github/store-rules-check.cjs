/* What the App Store and Google Play require of the phone app, and the screens people pay on.
   The phone app is played by a stand-in for window.KCNative; no AI company, store or payment page is contacted.
   Run: python3 -m http.server 8765 --bind 127.0.0.1   then   node .github/store-rules-check.cjs */
const engine = require("playwright")[process.env.BROWSER || "chromium"]; /* BROWSER=webkit: the engine of Safari and of the iPhone app */
const URL_ = "http://127.0.0.1:8765/";
let bad = 0; const ok = (c, m, why) => { console.log((c ? "PASS " : "FAIL ") + m + (c || why === undefined ? "" : "  → " + String(typeof why === "string" ? why : JSON.stringify(why)).slice(0, 300))); if (!c) bad++; };
const DAY = 864e5;
/* Playwright blocks service workers by touching them in every frame, which throws inside KC's sandboxed previews. plain() below proves KC itself never causes it. */
const TOOL = /'serviceWorker' property from 'Navigator'|Service Worker is disabled because the context is sandboxed/;
const JSONH = { status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" } };

(async () => {
  const browser = await engine.launch({ headless: true });
  async function open({ native, iap, w = 390, h = 844, lang = "en", store = {}, server = {}, path = "", consent }) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, serviceWorkers: "block" });
    const sent = [], errs = [];
    await ctx.route(u => u.hostname !== "127.0.0.1", async r => {
      const q = r.request(); let body = null; try { body = JSON.parse(q.postData() || "null"); } catch (_) {}
      const rec = { url: q.url(), body }; sent.push(rec);
      if (/workers\.dev/.test(q.url())) { const a = body && body.action, f = server[a || new URL(q.url()).pathname]; return r.fulfill({ ...JSONH, body: JSON.stringify(f ? f(body) : { ok: true }) }); }
      return r.abort();
    });
    await ctx.addInitScript(o => {
      if (location.hostname !== "127.0.0.1") return;
      const L = (k, v) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); };
      for (const k in o.store) L(k, o.store[k]);
      L("kc-account-v1", JSON.stringify({ session: "t1", email: "buyer@kc.test", name: "Buyer", ping: o.ping ? 0 : Date.now() })); L("kc-welcomed", "1"); L("kc-lang", o.lang);
      if (o.consent) L("kc-ai-ok-v1", "1");
      if (o.native) { window.__calls = []; window.KCNative = { platform: "ios", version: "1.0.0", call: (t, a) => { window.__calls.push([t, a || {}]);
        return Promise.resolve({ features: { iap: !!o.iap, save: true }, save: { saved: true }, offers: { month: "£3.99", year: "£38.99" }, buy: { bought: true }, restore: { active: false } }[t] || null); } }; }
    }, { native, iap, lang, store, consent, ping: !!server.ping });
    const p = await ctx.newPage(); p.on("pageerror", e => { if (!TOOL.test(e.message)) errs.push(e.message); }); p.on("crash", () => console.log("NOTE the browser itself crashed on /" + path));
    await p.goto(URL_ + path, { waitUntil: "load" }); await p.waitForFunction(() => window.__keychat && window.__keychat.ready && window.kcPlan, null, { timeout: 20000 }); await p.waitForTimeout(700);
    return { p, ctx, sent, errs, toast: () => p.evaluate(() => [...document.querySelectorAll(".toast,#toast,#kcToast")].map(x => x.textContent).join(" ")) };
  }
  const over = { "kc-plan-v1": JSON.stringify({ pro: false, trialStart: "2026-01-01", used: {}, cur: "USD", curSet: true }) };
  const usedUp = d => ({ "kc-plan-v1": JSON.stringify({ pro: false, trialStart: "2026-01-01", used: { d, chat: 25 }, cur: "USD", curSet: true }) });
  const today = new Date().toISOString().slice(0, 10);

  async function appNoStore() {
    const { p, ctx, errs } = await open({ native: true, store: over, consent: true });
    await p.evaluate(() => kcPlan.open()); await p.waitForTimeout(500);
    const t = await p.evaluate(() => document.querySelector("#plansBody").innerText);
    ok(!/[$€£₹]|AED|revolut|stripe|card|code|upgrade|licen[cs]e|bought/i.test(t), "app: Plans sells nothing and names no price, code or payment", t);
    ok(/0\/25/.test(t) && /0\/3/.test(t), "app: Plans shows what was used today", t);
    ok(!await p.evaluate(() => !!document.querySelector("#plCode,[data-act=pay],[data-act=revolut],[data-act=card],[data-act=manage]")), "app: no payment button exists in the page");
    ok(errs.length === 0, "app: no page errors", errs); await ctx.close();
    const b = await open({ native: true, store: usedUp(today), consent: true });
    await b.p.fill("#input", "hello"); await b.p.evaluate(() => send()); await b.p.waitForTimeout(400);
    const say = await b.toast(), shown = await b.p.evaluate(() => document.querySelector("#plans").classList.contains("show"));
    ok(/25/.test(say) && /tomorrow/i.test(say) && !/pro|upgrade/i.test(say) && !shown, "app: at the daily limit it says when it resets and sells nothing", say); await b.ctx.close();
  }
  async function appConsent() {
    const { p, ctx, sent, errs } = await open({ native: true, server: { "/ai": () => ({ ok: true }) } });
    const ai = () => sent.filter(x => JSON.stringify(x.body || "").includes("zebra-question") || /zebra-question/.test(x.url));
    await p.fill("#input", "zebra-question about lunch"); p.evaluate(() => { send(); }); await p.waitForSelector(".kc-ask", { timeout: 5000 });
    const t = await p.evaluate(() => document.querySelector(".kc-ask").innerText);
    ok(/Cloudflare/.test(t) && /Groq/.test(t) && /Google/.test(t) && /photo or file/.test(t) && /Privacy Policy/.test(t), "app: before the first answer it names the AI companies and what is sent", t);
    ok(ai().length === 0, "app: nothing is sent before the person agrees", ai()[0]);
    await p.click(".kc-ask .n"); await p.waitForTimeout(900);
    ok(ai().length === 0, "app: after Not now nothing is sent", ai()[0]);
    await p.fill("#input", "zebra-question again"); p.evaluate(() => { send(); }); await p.waitForSelector(".kc-ask", { timeout: 5000 }); ok(true, "app: it asks again next time");
    await p.click(".kc-ask .y"); await p.waitForTimeout(2500);
    ok(ai().length > 0, "app: after agreeing the question is sent"); ok(await p.evaluate(() => localStorage.getItem("kc-ai-ok-v1") === "1" && !document.querySelector(".kc-ask")), "app: the answer is remembered");
    ok(errs.length === 0, "app: no page errors in the permission flow", errs); await ctx.close();
    const w = await open({}); await w.p.fill("#input", "hello"); w.p.evaluate(() => { send(); }); await w.p.waitForTimeout(900); ok(await w.p.evaluate(() => !document.querySelector(".kc-ask")), "website: no extra question"); await w.ctx.close();
    const hi = await open({ native: true, lang: "hi" }); await hi.p.fill("#input", "namaste"); hi.p.evaluate(() => { send(); }); await hi.p.waitForSelector(".kc-ask"); ok(/[\u0900-\u097F]{3}/.test(await hi.p.evaluate(() => document.querySelector(".kc-ask p").innerText)), "app: the question is in the person's language"); await hi.ctx.close();
  }
  /* every screen a person can open from Settings in the phone app, not only Plans */
  async function appSettings() {
    const { p, ctx, errs } = await open({ native: true, store: over, consent: true });
    await p.evaluate(() => { renderSettings(); openSheet("#settings"); }); await p.waitForTimeout(400);
    const seen = () => p.evaluate(() => [...document.querySelectorAll(".sheet.show")].map(s => s.innerText).join(" "));
    const sells = t => (t.match(/upgrade to pro|[$€£₹]\s?\d|revolut|stripe|licen[cs]e code|buy pro|get kc pro/i) || [])[0];
    let t = await seen(); ok(!sells(t), "app: Settings has no offer to buy", sells(t)); await p.evaluate(() => kcSettingsGo("security")); t = await seen(); ok(/AI permission/.test(t), "app: Settings, Security and login shows the AI permission"); await p.click("#kcAiRow"); await p.waitForTimeout(200); ok(await p.evaluate(() => !localStorage.getItem("kc-ai-ok-v1") && document.querySelector("#kcAiRow em").textContent === "Off"), "app: the AI permission can be taken back");
    await p.click("#kcAiRow"); await p.waitForSelector(".kc-ask"); await p.click(".kc-ask .y"); await p.waitForTimeout(200); ok(await p.evaluate(() => document.querySelector("#kcAiRow em").textContent === "On"), "app: and given again");
    for (const [show, js] of [["Plans", "kcPlan.open()"], ["What KC can do", "document.querySelector('#settings [data-open=help]').click()"], ["CV builder", "document.querySelector('#settings [data-open=help]').click(); document.querySelector('#helpSheet [data-kcq=cv]').click()"], ["Skill library", "kcSettingsGo('plugins'); document.querySelector('#settings [data-open=library]').click()"]]) {
      await p.evaluate(() => { document.querySelectorAll(".sheet.show").forEach(s => s.classList.remove("show")); renderSettings(); openSheet("#settings"); kcSettingsGo("home"); });
      await p.evaluate(js + ";0"); await p.waitForTimeout(500);
      t = await seen(); ok(t.length > 40 && !sells(t), `app: "${show}" has no offer to buy`, sells(t) || t.slice(0, 80));
    }
    ok(errs.length === 0, "app: no page errors in Settings", errs); await ctx.close();
    const s = await open({ native: true, iap: true, store: over, consent: true }); await s.p.evaluate(() => { renderSettings(); openSheet("#settings"); }); await s.p.waitForTimeout(1500);
    ok(await s.p.evaluate(() => !!document.querySelector("#upgradeRow").offsetWidth), "app with store payment: Settings offers Pro again"); await s.ctx.close();
  }
  /* the menu, for a customer, the owner and a guest */
  async function account() {
    const menu = async (acc, server) => { const o = await open({ store: { "kc-account-v1": JSON.stringify(acc), ...(acc ? {} : { "kc-gate-skipped": "1" }), ...over }, server }); await o.p.evaluate(() => document.querySelector("#menu").click()); await o.p.waitForTimeout(400); return o; };
    const c = await menu({ session: "t1", email: "buyer@kc.test", name: "Buyer", ping: Date.now() }); await c.p.click("#side .kc-me"); await c.p.waitForTimeout(400);
    let t = await c.p.evaluate(() => document.querySelector("#kcAccount.show") ? document.querySelector("#kcAccount").innerText : ""); ok(/Delete my account/.test(t) && !/Payments|Customers|Earn/.test(t), "menu > Account > Delete my account is there, and no owner screens", t); await c.ctx.close();
    const w = await menu({ session: "t1", email: "boss@kc.test", name: "Boss", owner: true, ping: Date.now() }, { owner: () => ({ ok: true, now: Date.now(), version: "test", off: [], errors: 0, people: { active: 0 } }) }); await w.p.click("#side .kc-me"); await w.p.waitForTimeout(400);
    t = await w.p.evaluate(() => document.querySelector("#ownerRow") ? document.querySelector("#ownerRow").innerText : ""); ok(/Open the owner panel/.test(t) && await w.p.evaluate(() => document.querySelectorAll("#ownerRow button").length === 1), "owner: one button in Account opens the owner panel", t);
    await w.p.click("#ownerRow button"); await w.p.waitForSelector("#kcPanel.show .ow-nav"); await w.p.evaluate(() => kcAccount.owner("app/now")); await w.p.click("#kcPanel [data-do=earnDesk]"); await w.p.waitForTimeout(400); ok(await w.p.evaluate(() => document.querySelector("#earn").classList.contains("show") && /property listing/i.test(document.querySelector("#earn").innerText)), "owner: Earn opens"); ok(!w.errs.length, "owner: no page errors", w.errs); await w.ctx.close();
    const g = await menu(null, { login: () => ({ ok: true, session: "s9", email: "guest@kc.test", name: "Guest" }) }); ok(await g.p.evaluate(() => document.querySelector("#side .kc-me").textContent.trim() === "Sign in"), "guest: the menu offers Sign in");
    await g.p.click("#side .kc-me"); await g.p.waitForSelector("#kcGate"); await g.p.waitForTimeout(400); await form(g.p); await g.p.fill("#gEmail", "guest@kc.test"); await g.p.fill("#gPw", "Blue-river-77"); await g.p.evaluate(() => document.querySelector("#gGo").click()); await g.p.waitForTimeout(700);
    ok(await g.p.evaluate(() => !document.querySelector("#kcGate") && JSON.parse(localStorage.getItem("kc-account-v1")).email === "guest@kc.test"), "guest: can sign in later"); await g.ctx.close();
  }
  /* the app exactly as people get it, service worker on and nothing filtered: not one error */
  async function plain() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const errs = [];
    await ctx.addInitScript(() => { if (location.hostname !== "127.0.0.1") return; try { localStorage.setItem("kc-account-v1", JSON.stringify({ session: "t1", email: "buyer@kc.test", name: "Buyer", ping: Date.now() })); localStorage.setItem("kc-welcomed", "1"); } catch (_) {} });
    await ctx.route(u => u.hostname !== "127.0.0.1", r => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" })); /* answered, not cut off: Safari reports a cut request as an error */
    const p = await ctx.newPage(); p.on("pageerror", e => { if (!/workers\.dev\/\S* due to access control checks/.test(e.message)) errs.push(e.message); }); /* Safari's way of saying KC's server refused this test address: it answers only KC's own sites */ await p.goto(URL_, { waitUntil: "load" }); await p.waitForFunction(() => window.__keychat && window.__keychat.ready); await p.waitForTimeout(3000);
    ok(!errs.length, "the app as people get it opens without a single error", errs); await ctx.close();
  }
  /* one message costs one allowance, and nothing the person wrote is lost at the limit */
  async function limits() {
    const run = async (used, text, edit, end) => { const { p, ctx } = await open({ store: { "kc-plan-v1": JSON.stringify({ trialStart: "2026-01-01", used: { d: today, ...used }, cur: "USD", curSet: true }) } });
      const r = await p.evaluate(async ({ text, edit, end }) => { answer = async c => { if (end !== "stopped") c.msgs.push({ role: "assistant", content: end ? "" : "ok", error: end }); };
        if (edit) { const S = __keychat.S; S.chats = [{ id: "e1", title: "T", msgs: [{ role: "user", content: "first" }, { role: "assistant", content: "one" }], updated: Date.now() }]; S.cur = "e1"; renderAll(); editIdx = 0; }
        document.querySelector("#input").value = text; await send(); const c = __keychat.S.chats.find(x => x.id === __keychat.S.cur); return { used: JSON.parse(localStorage.getItem("kc-plan-v1")).used, box: document.querySelector("#input").value, msgs: c ? c.msgs.map(m => m.content) : [] }; }, { text, edit, end }); await ctx.close(); return r; };
    const [okd, failed, stopped] = await Promise.all([run({}, "hello there"), run({}, "hello there", false, "Every model is busy"), run({}, "hello there", false, "stopped")]);
    ok(okd.used.chat === 1 && !failed.used.chat && !stopped.used.chat, "limits: an answer costs one message; a failed or stopped one costs nothing", [okd.used, failed.used, stopped.used]);
    const [pdf, full, edited] = await Promise.all([run({}, "Make a PDF about solar power"), run({ file: 3 }, "Make a PDF about solar power"), run({ chat: 25 }, "changed question", true)]);
    ok(pdf.used.file === 1 && !pdf.used.chat && pdf.msgs.length === 2, "limits: a file request uses one file and no message", pdf);
    ok(full.box === "Make a PDF about solar power" && !full.msgs.length && full.used.file === 3, "limits: at the file limit the text stays in the box", full);
    ok(edited.box === "changed question" && edited.msgs.join() === "first,one", "limits: editing at the limit deletes nothing", edited);
  }
  async function appFiles() {
    const { p, ctx } = await open({ native: true, consent: true });
    const saved = () => p.evaluate(() => window.__calls.filter(c => c[0] === "save").map(c => c[1]));
    await p.evaluate(() => saveBlob(new TextEncoder().encode("%PDF-1.4 test"), "My report.pdf", "application/pdf")); await p.waitForFunction(() => window.__calls.some(c => c[0] === "save"), null, { timeout: 5000 }).catch(() => {});
    let s = await saved(); ok(s.length === 1 && s[0].name === "My report.pdf" && s[0].mime === "application/pdf" && Buffer.from(s[0].data, "base64").toString() === "%PDF-1.4 test", "app: a file KC makes reaches the phone with its name, type and content", s);
    await p.evaluate(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["hi"], { type: "text/plain" })); a.download = "note.txt"; a.textContent = "get"; a.id = "tlink"; document.body.append(a); }); await p.evaluate(() => { document.querySelector("#tlink").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); }); await p.waitForFunction(() => window.__calls.filter(c => c[0] === "save").length > 1, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300);
    s = await saved(); ok(s.length === 2 && s[1].name === "note.txt", "app: tapping a download link saves it once", s.length); await ctx.close();
  }
  async function appStore() {
    let bought = 0; const { p, ctx, sent } = await open({ native: true, iap: true, store: over, consent: true, server: { storeUser: () => ({ ok: true, id: "a".repeat(32) }), getLicence: () => { bought++; return { ok: true, code: null }; }, payConfig: () => ({ ok: true, card: true }) } });
    await p.evaluate(() => kcPlan.open()); await p.waitForSelector('[data-act="storebuy"]', { timeout: 5000 });
    const t = await p.evaluate(() => document.querySelector("#plansBody").innerText);
    ok(/£3\.99/.test(t) && /£38\.99/.test(t) && !/\$5|\$49|revolut/i.test(t), "app with store payment: only the store's own prices are shown", t);
    ok(/Restore purchases/.test(t) && /Terms of Service/.test(t) && /Privacy Policy/.test(t) && /Renews by itself/.test(t), "app with store payment: restore, terms, privacy and renewal are stated");
    await p.click('[data-pick="proyear"]'); await p.click('[data-act="storebuy"]'); await p.waitForTimeout(700);
    const c = await p.evaluate(() => window.__calls.filter(x => x[0] === "buy").map(x => x[1])); ok(c.length === 1 && c[0].plan === "year" && c[0].user === "a".repeat(32), "app with store payment: the chosen plan is bought for this account", c);
    ok(bought > 0 && !JSON.stringify(c).includes("buyer@"), "app with store payment: Pro is picked up from KC's server, and the store never gets the email");
    ok(!sent.some(x => x.body && x.body.action === "checkout"), "app with store payment: card checkout is never used"); await ctx.close();
  }
  async function report() {
    const chat = { "kc-plan-v1": over["kc-plan-v1"] };
    for (const w of [360, 1440]) {
      const { p, ctx, sent } = await open({ w, store: chat, server: { "/errors": () => ({ ok: true, saved: 1 }) } });
      await p.evaluate(() => { const S = __keychat.S; S.chats = [{ id: "r1", title: "T", msgs: [{ role: "user", content: "hi" }, { role: "assistant", content: "An answer that is long enough to show every single button under it, really.", meta: { trail: [{ ok: true, p: "groq", m: "x" }] } }], updated: Date.now() }]; S.cur = "r1"; if (typeof openChat === "function") try { openChat("r1"); } catch (_) {} renderAll(); });
      await p.waitForSelector("[data-more]", { timeout: 5000 });
      const fit = await p.evaluate(() => { const a = document.querySelector(".msg.ai .acts"); const on = [...a.children].filter(b => b.offsetWidth); return on.length === 5 && on.every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }); });
      ok(fit, w + ": five buttons under an answer, all on the screen");
      await p.click("[data-more]"); const menu = await p.evaluate(() => { const r = document.querySelector(".popm").getBoundingClientRect(), b = document.querySelector("[data-more]").getBoundingClientRect(); return { in: r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, near: innerWidth < 760 || Math.abs(r.left - b.left) < 40 || r.right > innerWidth - 60 }; }); ok(menu.in && menu.near, w + ": More opens its menu at the button, inside the screen", menu); await p.locator(".popm button", { hasText: "Report" }).click(); await p.waitForSelector(".kc-ask"); await p.click(".kc-ask label:nth-of-type(2)"); await p.click(".kc-ask .y"); await p.waitForTimeout(500);
      const r = sent.find(x => x.body && x.body.report); ok(r && r.body.report.reason === "Wrong or misleading" && /long enough/.test(r.body.report.text) && r.body.report.model === "groq/x", w + ": Report this answer sends the answer and the reason", r); await ctx.close();
    }
  }
  async function trial() {
    const at = async start => { const { p, ctx } = await open({ store: { "kc-plan-v1": JSON.stringify({ trialStart: start, used: {} }) } }); const r = await p.evaluate(() => [kcPlan.trialDaysLeft(), kcPlan.inTrial(), kcPlan.trialExpired()]); await ctx.close(); return r; };
    const [now, d1, d29, d31, old, oldDone] = await Promise.all([at(Date.now()), at(Date.now() - 1.1 * DAY), at(Date.now() - 2.9 * DAY), at(Date.now() - 3.1 * DAY), at(today), at("2026-01-01")]);
    ok(now[0] === 3 && now[1], "trial: 3 days on the first day", now); ok(d1[0] === 2, "trial: 2 days left after a day", d1); ok(d29[0] === 1 && d29[1], "trial: still on until three full days have passed", d29);
    ok(d31[0] === 0 && !d31[1] && d31[2], "trial: over after three days", d31); ok(old[0] === 3, "trial: phones that stored only a date keep at least three days", old); ok(oldDone[2], "trial: an old trial stays over", oldDone);
  }
  /* Studio decides on its own page who gets in, with the same rules as Plans */
  async function studio() {
    const kp = await browser.newContext(); const kpg = await kp.newPage(); await kpg.goto(URL_ + "terms.html");
    const gate = async (plan, code) => { const ctx = await browser.newContext(); await ctx.route(u => u.hostname !== "127.0.0.1", r => r.abort());
      if (code) await ctx.route("**/studio-gate.js*", async r => { const t = await (await r.fetch()).text(); r.fulfill({ contentType: "text/javascript", body: t.replace(/x:"RW8[^"]+",y:"[^"]+"/, `x:"${code.x}",y:"${code.y}"`) }); });
      await ctx.addInitScript(p => { try { localStorage.setItem("kc-plan-v1", p); } catch (_) {} }, JSON.stringify(plan)); const p = await ctx.newPage(); await p.goto(URL_ + "kc29-studio.html"); await p.waitForTimeout(1200); const at = p.url(); await ctx.close(); return /studio/.test(at); };
    const make = x => kpg.evaluate(async x => { const b = u => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), j = await crypto.subtle.exportKey("jwk", k.publicKey);
      const pl = b(new TextEncoder().encode(JSON.stringify({ n: "a@b.c", t: "pro", x }))), sg = b(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, new TextEncoder().encode(pl)))); return { code: "KC-" + pl + "." + sg, x: j.x, y: j.y }; }, x);
    const good = await make("2099-01-01"), past = await make("2026-01-01");
    const r = await Promise.all([gate({ trialStart: Date.now() }), gate({ trialStart: today }), gate({ trialStart: Date.now() - 3.1 * DAY }), gate({ lic: good.code }, good), gate({ lic: past.code }, past)]);
    ok(r[0] && r[1], "Studio opens during the trial (new and older phones)", r); ok(!r[2], "Studio closes when the trial is over", r); ok(r[3], "Studio opens with a Pro code that is still valid", r); ok(!r[4], "Studio refuses a Pro code that has run out", r); await kp.close();
  }
  async function web() {
    for (const [w, h] of [[360, 740], [390, 844], [820, 1180], [1440, 900]]) for (const lang of w === 390 ? ["en", "de", "ru", "hi", "id"] : w === 360 ? ["en", "ru", "de", "tr", "ar"] : ["en"]) {
      const { p, ctx, errs } = await open({ w, h, lang, store: over });
      const m = await p.evaluate(() => { const r = x => x.getBoundingClientRect(), b = document.querySelector("#cookieBanner"), c = document.querySelector(".composer"), hd = document.querySelector(".main>header .seg2");
        return { tabs: [...hd.children].filter(x => x.offsetWidth).map(x => [x.textContent, x.scrollWidth <= x.clientWidth + 1]), banner: b && !b.classList.contains("hidden") ? r(b).bottom <= r(c).top + 1 && r(b).height > 20 : null, over: document.documentElement.scrollWidth > innerWidth + 1, right: r(hd).right <= innerWidth }; });
      ok(m.tabs.length === 2 && m.tabs.every(x => x[1]) && m.right && !m.over, `${w} ${lang}: Chat and Code tabs are fully readable`, m); ok(m.banner === true, `${w} ${lang}: the privacy note does not cover the message box`, m);
      ok(await p.evaluate(() => { toast("A message that is long enough to take two or three lines on a small phone, like this one."); const t = document.querySelector("#toast").getBoundingClientRect(), b = document.querySelector("#cookieBanner").getBoundingClientRect(); return t.bottom <= b.top; }), `${w} ${lang}: pop-up messages do not cover the privacy note`);
      ok(await p.evaluate(async () => { kcPlan.open(); await new Promise(r => setTimeout(r, 300)); const bad = [...document.querySelectorAll(".pw-row")].filter(r => { const [a, b] = [r.children[1], r.children[2]].map(x => { const q = document.createRange(); q.selectNodeContents(x); return q.getBoundingClientRect(); }); return a.width && b.width && Math.max(b.left - a.right, a.left - b.right) < 3; /* either way round: Arabic and Urdu run right to left */ }).length; document.querySelector("#plans").classList.remove("show"); return bad === 0; }), `${w} ${lang}: Free and Pro columns in Plans don't touch`);
      await p.click("#cookieBanner button"); ok(await p.evaluate(() => !document.querySelector("#cookieBanner") && localStorage.getItem("kc_cookies") === "1"), `${w} ${lang}: OK closes it for good`); ok(!errs.length, `${w} ${lang}: no page errors`, errs); await ctx.close();
    }
  }
  async function plansWeb() {
    const { p, ctx } = await open({ w: 1440, h: 900, store: over, server: { payConfig: () => ({ ok: true, card: false }) } });
    await p.evaluate(() => kcPlan.open()); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector(".pw-table").getBoundingClientRect().width <= 720), "website: Plans keeps to the shared 720px column on a computer");
    const t = await p.evaluate(() => document.querySelector("#plansBody").innerText); ok(!/Earn desk|goal mode|every new feature|plugins/i.test(t), "website: Plans promises nothing that customers can't get", t);
    const save = {}; for (const [cur, want] of [["USD", "$11"], ["INR", "₹589"], ["GBP", "£9"], ["AED", "49"]]) { await p.evaluate(c => { const d = document.querySelector(`#plans [data-cur="${c}"]`); if (d) d.click(); }, cur); await p.waitForTimeout(120); save[cur] = [await p.evaluate(() => document.querySelector('#plans [data-pick="proyear"] i').textContent), want]; }
    ok(Object.values(save).every(([got, want]) => got.includes(want)), "website: the yearly saving is the real difference in each currency", save); await p.evaluate(() => { const d = document.querySelector('#plans [data-cur="USD"]'); if (d) d.click(); }); await p.waitForTimeout(150);
    await p.click('#plans [data-pick="pro"]'); await p.click('[data-act="pay"]'); const s = await p.evaluate(() => document.querySelector(".pl-steps").innerText); ok(/\$5/.test(s) && /buyer@kc\.test/.test(s) && /note/.test(s), "website: Revolut steps say the amount and what to write in the note", s);
    await p.evaluate(() => { document.querySelector("#plans").classList.remove("show"); renderSettings(); openSheet("#settings"); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector("#settings [data-open=help]").click()); await p.waitForTimeout(200); await p.click("#helpSheet [data-kcq=cv]"); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelector("#kcResume").classList.contains("show")), "the CV builder opens from Settings"); await ctx.close();
  }
  async function licence() {
    const D = { "kc-plan-v1": JSON.stringify({ lic: "KC-aaaa.bbbb", pro: true, licUntil: "2099-01-01", trialStart: "2026-01-01", used: {} }) };
    const { p, ctx } = await open({ store: D, server: { ping: () => ({ ok: true, owner: false, revoked: true }) } }); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => !kcPlan.pro() && !JSON.parse(localStorage.getItem("kc-plan-v1")).lic), "a code the server took back is dropped from the phone"); await ctx.close();
    const c = await open({ server: { changePassword: () => ({ ok: true, session: "t2-new" }) } });
    await c.p.evaluate(() => kcAccount.open()); await c.p.waitForSelector('[data-a="pw"]'); await c.p.click('[data-a="pw"]'); await c.p.fill('.kc-pw [name="old"]', "Blue-river-77"); await c.p.fill('.kc-pw [name="nw"]', "New-river-88"); await c.p.click('.kc-pw [type="submit"]'); await c.p.waitForTimeout(500);
    ok(await c.p.evaluate(() => JSON.parse(localStorage.getItem("kc-account-v1")).session === "t2-new"), "after a password change this phone stays signed in"); await c.ctx.close();
  }
  async function oldPhones() {
    const { p, ctx, errs } = await open({ path: "legacy.html" });
    ok(await p.evaluate(() => /<strong>hi<\/strong>/.test(marked.parse("**hi**")) && [...document.scripts].filter(s => /vendor/.test(s.src)).every(s => /legacy\/vendor/.test(s.src))), "old phones: answers are formatted (own copy of the libraries)"); ok(!errs.length, "old phones: no page errors", errs); await ctx.close();
    /* a browser that has no big storage at all (seen on a customer's device, 25 December 2026) */
    for (const page of ["", "legacy.html"]) {
      const v = await visit("robots.txt"); await v.p.addInitScript(() => { delete Window.prototype.indexedDB; }); await v.p.goto(URL_ + page, { waitUntil: "load" });
      const up = await v.ready().then(() => true, () => false); ok(up && !v.errs.length, (page || "index.html") + ": KC opens in a browser without indexedDB", v.errs); await v.ctx.close();
    }
  }
  /* the pages people find in search, and the links from them into the app; nobody is signed in here */
  async function visit(path, pc, userAgent) {
    const ctx = await browser.newContext({ ...(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true }), serviceWorkers: "block", ...(userAgent ? { userAgent } : {}) });
    const sent = [], errs = []; await ctx.route(u => u.hostname !== "127.0.0.1", r => { sent.push(decodeURIComponent(r.request().url() + " " + (r.request().postData() || ""))); return r.abort(); });
    const p = await ctx.newPage(); p.on("pageerror", e => { if (!TOOL.test(e.message)) errs.push(e.message); }); p.on("crash", () => console.log("NOTE the browser itself crashed on /" + path));
    await p.goto(URL_ + path, { waitUntil: "load" });
    return { p, ctx, sent, errs, ready: async () => { await p.waitForFunction(() => window.__keychat && window.__keychat.ready && window.kcAccount && window.kcResume, null, { timeout: 20000 }); await p.waitForTimeout(700); },
      free: () => p.evaluate(() => !document.querySelector("#kcGate") && !document.querySelector("#welcome").classList.contains("show")) };
  }
  async function linkCv() {
    const v = await visit("free-cv-maker/"); await v.p.click("a.cta"); await v.p.waitForURL(u => !/free-cv/.test(u.pathname)); await v.ready();
    ok(await v.free() && !/open=/.test(v.p.url()), "CV page: the button goes past the sign-up screen", v.p.url());
    await v.p.evaluate(() => { Object.assign(kcResume.data().r, { name: "Test Person", title: "Cook", summary: "I cook." }); kcResume.open("preview"); }); await v.p.waitForTimeout(500);
    for (const a of ["pdf", "docx"]) { const w = v.p.waitForEvent("download", { timeout: 15000 }); await v.p.click(`[data-act=${a}]`); const d = await w; ok(new RegExp("\\." + a + "$").test(d.suggestedFilename()), "CV page's promise: " + a + " downloads free, with no account", d.suggestedFilename()); }
    ok(!v.errs.length, "CV link: no page errors", v.errs); await v.ctx.close();
  }
  async function linkAsk() {
    const v = await visit("urdu-arabic-word/"); await v.p.click("a.cta"); await v.p.waitForURL(u => !/urdu-arabic/.test(u.pathname)); await v.ready();
    ok(/letter in Urdu/.test(await v.p.inputValue("#input")) && await v.free(), "Word page: the sample request is in the message box"); ok(!v.sent.some(x => /letter in Urdu/.test(x)), "Word page: a link never sends anything", v.sent.find(x => /letter in Urdu/.test(x))); await v.ctx.close();
    const h = await visit("?ask=" + encodeURIComponent("<img src=x onerror=window.hacked=1>" + "a".repeat(900))); await h.ready();
    ok((await h.p.inputValue("#input")).length === 500 && !await h.p.evaluate(() => window.hacked), "a link can only put 500 characters of plain text in the box"); ok(await h.p.evaluate(() => memStrip("Bread is good. [[ ]]") === "Bread is good." && memStrip("Hi [[") === "Hi" && memStrip("Use `[[ ]]` in bash.") === "Use `[[ ]]` in bash."), "an empty [[ ]] left by a model is not shown; in the middle of a text it stays"); ok(!h.errs.length, "ask link: no page errors", h.errs); await h.ctx.close();
  }
  /* the picture that is swiped away the first time, and the way to the form */
  async function lifted(p) { if (await p.locator("#gLift").count()) { await p.click("#gLift", { position: { x: 60, y: 60 }, timeout: 4000 }).catch(async e => { if (await p.locator("#gLift").count()) throw e; }); /* it opens by itself after 3 seconds: a slow machine may come too late to press it */ await p.waitForTimeout(1300); } }
  async function form(p, w) { await lifted(p); if (!await p.locator("#gEmail").isVisible()) { await p.click(w === "up" ? "#gUp" : "#gIn"); await p.waitForTimeout(600); } }
  async function firstScreen() {
    /* the first screen says what KC is and has its three buttons whole on every size; Create account grows into the sheet with the form */
    const there = (p, list) => p.evaluate(list => { const g = document.querySelector("#kcGate"), at = q => { const r = document.querySelector(q).getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && (q === "#gHero" || (!!e && !!e.closest(q)));}; return { missing: list.filter(q => !at(q)), wide: g.scrollWidth > innerWidth || document.documentElement.scrollWidth > innerWidth, x: !!g.querySelector("#gX") }; }, list);
    for (const [name, w, h, desktop] of [["small phone", 320, 568], ["phone", 390, 664], ["common Android phone", 360, 640], ["computer", 1366, 768, true]]) {
      const v = await visit("", desktop); await v.p.setViewportSize({ width: w, height: h }); await v.p.waitForSelector("#gHero"); await v.p.waitForTimeout(300); await lifted(v.p);
      let s = await there(v.p, ["#gHero", "#gIn", "#gUp", "#gSkip"]); ok(!s.missing.length && !s.wide && !s.x, name + ": the first screen has its words and three buttons, complete without scrolling", s);
      await v.p.click("#gUp"); await v.p.waitForTimeout(700); s = await there(v.p, ["#gBack", "#gEmail", "#gPw", "#gGo"]); ok(!s.missing.length && !s.wide, name + ": Create account opens the form, complete without scrolling", s);
      if (name === "phone") {
        await v.p.fill("#gPw", "Blue-river-77"); await v.p.click("#gEye"); ok(await v.p.evaluate(() => document.querySelector("#gPw").type) === "text", "Show makes the password readable"); await v.p.click("#gEye"); ok(await v.p.evaluate(() => document.querySelector("#gPw").type) === "password", "Hide hides it again");
        await v.p.click("#gSwap"); await v.p.click("#gForgot"); await v.p.waitForTimeout(400); ok(await v.p.evaluate(() => { const r = document.querySelector("#gCodeF").getBoundingClientRect(); return r.height > 0; }), "Forgot password asks for the recovery code while no code can be sent");
        await v.p.click("#gBack"); await v.p.waitForTimeout(400); if (!await v.p.locator("#gSkip").isVisible()) { await v.p.click("#gBack"); await v.p.waitForTimeout(600); }
        await v.p.click("#gSkip"); await v.p.waitForTimeout(400); ok(await v.free(), "phone: Try without an account opens the chat");
        await v.ready(); await v.p.click("#menu"); await v.p.waitForTimeout(500);
        const row = await v.p.evaluate(() => [...document.querySelectorAll("#side .kc-profile :is(b,small)")].map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { cut: c.overflow !== "visible" || e.scrollHeight > r.height + 1 || e.scrollWidth > r.width + 1, h: r.height }; }));
        ok(row.length && row.every(x => !x.cut && x.h >= 16), "the account row at the bottom of the menu is never cut", row);
        await v.p.click("#side .kc-me"); await v.p.waitForSelector("#gX"); await v.p.click("#gX"); await v.p.waitForTimeout(300); ok(await v.free(), "Sign in from the menu can be closed");
        ok(!v.errs.length, "sign-in screen: no page errors", v.errs);
      }
      await v.ctx.close();
    }
    const old = await visit("legacy.html?lang=ur&open=cv"); await old.ready(); ok(await old.free() && await old.p.evaluate(() => document.documentElement.lang === "ur" && document.querySelectorAll(".sheet.show").length === 1), "old phones: links keep their language and open the right tool"); await old.ctx.close();
  }
  /* Google's and Apple's own scripts are replaced by stand-ins that behave like them, so our side is tested without real accounts */
  async function socialSignIn() {
    const set = (p, g, a) => p.route("**/kc-config.js*", async r => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace(/googleClientId:"[^"]*"/, `googleClientId:"${g}"`).replace(/appleServicesId:"[^"]*"/, `appleServicesId:"${a}"`) }); });
    const js = (p, url, body) => p.route(url, r => r.fulfill({ status: 200, contentType: "text/javascript", body }));
    const go = async (g, a, ua) => { const v = await visit("", false, ua); const sent = []; await set(v.p, g, a);
      await js(v.p, "https://accounts.google.com/gsi/client", `window.google={accounts:{id:{initialize(o){window.__g=o},renderButton(b,o){window.__o=o;const x=document.createElement("button");x.type="button";x.textContent="Google";x.style.height="40px";x.onclick=()=>__g.callback({credential:"tok-g"});b.appendChild(x)}}}}`);
      await js(v.p, "https://appleid.cdn-apple.com/**", `window.AppleID={auth:{init(o){window.__a=o},signIn:async()=>({authorization:{id_token:"tok-a"},user:{name:{firstName:"Zoe",lastName:"Lee"}}})}}`);
      await v.p.route(/workers\.dev\/$/, r => { const q = JSON.parse(r.request().postData() || "{}"); if (/^(google|apple)$/.test(q.action)) sent.push(q); r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ ok: true, session: "s", email: "zoe@kc.test", name: "Zoe" }) }); });
      await v.p.goto(URL_, { waitUntil: "load" }); await v.p.waitForSelector("#gHero"); await v.p.waitForTimeout(400); await form(v.p); await v.p.waitForTimeout(300); return { ...v, sent }; };
    const seen = p => p.evaluate(() => ({ g: !!document.querySelector("#gGoogle button"), a: !document.querySelector("#gApple").hidden, or: !document.querySelector("#gOr").hidden }));
    let v = await go("", ""), s = await seen(v.p); ok(!s.g && !s.a && !s.or, "no Google or Apple ID set: no dead buttons", s); await v.ctx.close();
    v = await go("web.apps.googleusercontent.com", ""); s = await seen(v.p); ok(s.g && !s.a && s.or, "with a Google ID the Google button shows", s); await v.p.click("#gGoogle button"); await v.p.waitForTimeout(500);
    ok(v.sent[0]?.idToken === "tok-g" && await v.p.evaluate(() => !document.querySelector("#kcGate") && JSON.parse(localStorage.getItem("kc-account-v1")).email === "zoe@kc.test"), "Google signs the person in", v.sent); ok(!v.errs.length, "Google button: no page errors", v.errs); await v.ctx.close();
    v = await go("web.apps.googleusercontent.com", "app.kc.chat.web"); s = await seen(v.p); ok(s.g && s.a, "with both IDs both buttons show", s); if (process.env.SHOT) await v.p.screenshot({ path: process.env.SHOT }); await v.p.click("#gApple"); await v.p.waitForTimeout(500);
    ok(v.sent[0]?.action === "apple" && v.sent[0].idToken === "tok-a" && v.sent[0].name === "Zoe Lee", "Apple signs the person in, with their name", v.sent); await v.ctx.close();
    v = await go("web.apps.googleusercontent.com", "", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 300.0"); s = await seen(v.p); ok(!s.g, "inside Instagram the Google button is left out, because Google blocks it there", s); await v.ctx.close();
  }
  async function cutOff() {
    const v = await visit(""); await v.p.waitForSelector("#gSkip"); await v.p.click("#gSkip"); await v.ready();
    const r = await v.p.evaluate(async () => {
      const real = window.fetch, calls = [], enc = new TextEncoder(), say = t => "data: " + JSON.stringify({ choices: [{ delta: { content: t } }] }) + "\n\n";
      const body = (parts, bad) => new Response(new ReadableStream({ async start(c) { for (const x of parts) c.enqueue(enc.encode(x)); await new Promise(k => setTimeout(k, 50)); bad ? c.error(new TypeError("Load failed")) : c.close(); } }), { status: 200, headers: { "content-type": "text/event-stream" } });
      let n = 0; window.fetch = (u, o) => { if (!/\/ai$/.test(String(u))) return real(u, o); calls.push({ type: o.headers["Content-Type"], q: JSON.parse(o.body) }); return Promise.resolve(++n === 1 ? body([say("Honey never spoils "), say("because it holds")], true) : body([say(" because it holds very little water."), "data: [DONE]\n\n"])); };
      let shown = ""; const a = await routeChat([{ role: "user", content: "honey" }], { vision: false }, t => { shown = t; }, new AbortController().signal); window.fetch = real;
      return { text: a.text, shown, type: calls[0].type, n: calls.length, last: calls[1] && calls[1].q.body.messages.slice(-2) }; });
    ok(r.text === "Honey never spoils because it holds very little water." && r.shown === r.text && r.n === 2 && r.last[0].content === "Honey never spoils because it holds", "an answer cut off by a lost signal goes on from the same place, with nothing said twice", r);
    ok(/^text\/plain/.test(r.type), "questions leave without a permission round trip first", r.type);
    await v.ctx.close();
  }
  async function install() {
    const v = await visit(""); await v.p.waitForSelector("#gSkip"); await v.p.click("#gSkip"); await v.ready();
    const fire = () => v.p.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }); window.__asked = 0; e.prompt = () => { __asked++; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); });
    await fire(); await v.p.click("#installGo"); ok(await v.p.evaluate(() => __asked === 1 && document.querySelector("#installBanner").classList.contains("hidden")), "Install in the banner opens the phone's own install window");
    await fire(); await v.p.click("#menu"); await v.p.waitForTimeout(500); await v.p.click("#side .kc-gear"); await v.p.waitForTimeout(400); await v.p.click("#installNav"); ok(await v.p.evaluate(() => __asked === 1), "Install KC in Settings does the same");
    const [w] = await Promise.all([v.ctx.waitForEvent("page"), v.p.evaluate(() => document.querySelector("#installNav").click())]); await w.waitForLoadState(); ok(/\/download(\.html)?$/.test(new URL(w.url()).pathname), "where the browser has no install window, the steps open", w.url());
    await v.p.evaluate(() => dispatchEvent(new Event("appinstalled"))); ok(await v.p.evaluate(() => document.querySelector("#installNav").hidden), "Install KC disappears once it is installed"); ok(!v.errs.length, "install: no page errors", v.errs); await v.ctx.close();
  }
  async function languages() {
    const v = await visit("?lang=ar"); await v.p.waitForSelector("#gHero"); await v.p.waitForTimeout(600);
    ok(await v.p.evaluate(() => document.documentElement.dir === "rtl" && /[\u0600-\u06ff]/.test(document.querySelector("#gHero").textContent) && /[\u0600-\u06ff]/.test(document.querySelector("#gSkip").textContent)), "Arabic: the sign-in screen opens in Arabic, right to left");
    await v.p.click("#gSkip"); await v.ready(); const files = () => v.p.evaluate(() => performance.getEntriesByType("resource").map(e => e.name).filter(n => /\/lang\//.test(n)).map(n => n.match(/lang\/(\w+)/)[1]));
    ok([...new Set(await files())].join() === "ar", "only the language in use is downloaded", await files());
    await v.p.evaluate(() => kcI18n.set("de")); await v.p.waitForTimeout(1200); ok(await v.p.evaluate(() => document.documentElement.lang === "de" && document.documentElement.dir !== "rtl" && kcI18n.t("Settings and AI providers") !== "Settings and AI providers"), "changing the language loads that language and applies it"); 
    const words = await v.p.evaluate(() => ["Save a branch", "Save $11", "Save this chat", "Download (1426 MB, once)", "Download report.pdf"].map(x => kcI18n.look(x) || x)); ok(words[0] === "Einen Zweig speichern" && words[1] === "$11 sparen" && words[2] === "Save this chat" && /einmalig/.test(words[3]) && words[4] === "report.pdf herunterladen", "a sentence made for a price never swallows half of another button", words);
    const first = await v.p.evaluate(() => { KeyChatCreate.open(); const a = document.querySelector("#kcFileTitle").value; document.querySelector("#kcFileTitle").value = "Website"; KeyChatCreate.open(); const r = [a, document.querySelector("#kcFileTitle").value, document.querySelector("#kcPaper h1").textContent]; document.querySelector("#kcCreateClose").click(); return r; }); ok(first[0] === "Projekt ohne Titel" && first[1] === "Website" && first[2] === "Website", "the file maker starts in the person's language and keeps what they write", first);
    ok(!v.errs.length, "languages: no page errors", v.errs); await v.ctx.close();
  }
  /* the brass start screen, the thinking orb and the Activity screen (kc-design.js) */
  async function design() {
    const row = v => v.p.evaluate(() => { const y = s => Math.round(document.querySelector(s).getBoundingClientRect().top + document.querySelector(s).getBoundingClientRect().height / 2); const shown = [...document.querySelectorAll("main > header button")].filter(b => b.offsetWidth && !b.closest(".seg2")).length; return { one: Math.abs(y("#menu") - y("#kcTempBtn")) < 4 && shown === 2, sideways: document.documentElement.scrollWidth - innerWidth }; });
    const { p, ctx, errs } = await open({ consent: true }); await p.waitForSelector(".kd-tile");
    const h = await p.evaluate(() => { const t = [...document.querySelectorAll(".kd-tile")], th = document.querySelector("#thread").getBoundingClientRect(), hd = document.querySelector("main > header").getBoundingClientRect(), pl = document.querySelector(".kd-plate").getBoundingClientRect();
      const end = t[2].getBoundingClientRect().bottom; return { n: t.length, tabs: document.querySelectorAll(".kd-tabs button").length, end: Math.round(end), room: Math.round(th.bottom), fits: end <= th.bottom + 1, seam: Math.round(pl.top - hd.bottom), langs: document.querySelectorAll(".empty .kc-langbar").length, inside: t.every(b => { const r = b.getBoundingClientRect(); return [...b.querySelectorAll("b,span")].map(x => x.getBoundingClientRect()).every(s => !s.width || s.left >= r.left && s.right <= r.right); }) }; });
    ok(h.n === 3 && h.tabs === 4 && h.fits && h.inside && !await p.evaluate(() => document.querySelector(".kd-back[data-go]")), "home: four tabs with three starters, all visible above the message box on a phone; a new visitor has no last chat", h); ok(h.seam === 0 && h.langs === 1, "home: the greeting starts right under the header, and one language button", h);
    await p.waitForSelector('#thread .kx'); await p.waitForTimeout(200); /* the finished examples arrive once, under the starters, when the phone is quiet */
    const churn = await p.evaluate(() => new Promise(r => { let n = 0; const o = new MutationObserver(l => n += l.length); o.observe(document.querySelector("#thread"), { childList: true, subtree: true }); setTimeout(() => { o.disconnect(); r(n); }, 800); })); ok(churn === 0, "home: the page is at rest, nothing redraws itself", churn);
    { const sees = await p.evaluate(() => [...document.querySelectorAll(".kd-tabs [data-side]")].map(b => { b.click(); return [...document.querySelectorAll(".kd-tile")].map(t => t.dataset.kcq); })); ok(sees.length === 4 && sees.every(l => l.length === 3) && new Set(sees.flat()).size === 12 && sees[1].join() === "file,site,post", "home: each of the four tabs shows its own three starters", sees); }
    await p.click('[data-side="work"]'); ok(await p.evaluate(() => document.querySelector('[data-side="work"]').getAttribute("aria-pressed") === "true" && localStorage.getItem("kc-side") === "work"), "home: KC keeps the tab this person chose");
    await p.click('[data-kcq="file"]'); ok(await p.evaluate(() => document.querySelector("#input").value === "Make a PDF: " && document.activeElement.id === "input"), "home: Make a document starts the sentence for the person");
    await p.evaluate(() => { renderSettings(); openSheet("#settings"); kcSettingsGo("general"); document.querySelector("#settings [data-open=activity]").click(); }); ok(await p.evaluate(() => /shows up here/.test(document.querySelector("#kcActivity h2").textContent) && !document.querySelector("#kcActivity .kd-chart")), "Activity without any use says so and invents no numbers"); await p.keyboard.press("Escape"); ok(await p.evaluate(() => { const r = document.querySelector("#kcActivity").hidden; document.querySelector("#settings").classList.remove("show"); return r; }), "Activity closes with Escape");
    /* thinking: a real send with an answer that takes a moment */
    await p.evaluate(() => { routeChat = () => new Promise(r => setTimeout(() => r({ text: "All set.", meta: { provider: "KC 1", ms: 2000 } }), 2600)); document.querySelector("#input").value = "plan my day"; send(); });
    await p.waitForSelector("#thread .kd-think canvas"); await p.waitForFunction(() => window.kcOrb); await p.waitForTimeout(300);
    const pic = () => p.evaluate(() => { const c = document.querySelector("#thread .kd-think canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let s = 0, on = 0; for (let i = 3; i < d.length; i += 4) { if (d[i]) on++; s = (s * 31 + d[i]) >>> 0; } return { s, on }; });
    const a = await pic(); await p.waitForTimeout(350); const b = await pic(); ok(a.on > 20 && a.s !== b.s, "thinking: the orb is drawn and moves while KC works", [a, b]); ok(await p.evaluate(() => /^Thinking$/.test(document.querySelector("#thread .kd-think").textContent.trim()) && document.querySelector("#thread .kd-think").getAttribute("role") === "status"), "thinking: words say it too, for people who can't see the orb");
    const orbNow = () => p.evaluate(() => document.querySelector("#kcActivity canvas[data-orb]").dataset.orb + ": " + document.querySelector("#kcActivity .kd-live").textContent); await p.evaluate(() => kcDesign.open()); const during = await orbNow();
    await p.waitForFunction(() => !document.querySelector(".composer .box.busy")); await p.waitForTimeout(400); const after = await orbNow(); await p.evaluate(() => kcDesign.close()); ok(during === "solving: KC is answering" && after === "breathing: KC is ready", "Activity: the orb works while KC answers and rests when it is done", [during, after]);
    await p.waitForFunction(() => /All set/.test(document.querySelector("#thread").textContent)); ok(await p.evaluate(() => !document.querySelector("#thread .kd-think") && S.chats[0].msgs.every(m => Math.abs(Date.now() - m.t) < 6e4)), "thinking: the orb leaves with the answer, and both messages carry their time");
    /* Activity against known use */
    await p.evaluate(D => { const t = d => { const x = new Date(); x.setHours(0, 0, 5, 0); return +x - d * D; }, q = (d, n) => Array.from({ length: n }, () => ({ role: "user", content: "q", t: t(d) })), an = (o, d) => Object.assign({ role: "assistant", content: "a", t: t(d) }, o);
      S.chats = [{ id: "a", title: "A", updated: t(0), msgs: [...q(0, 3), ...q(2, 5), an({ file: { name: "Quotation.pdf" }, meta: { provider: "KC 1", ms: 9000 } }, 0), an({ file: { name: "Prices.xlsx" } }, 2), an({ image: "data:," }, 2), an({ meta: { provider: "KC 1", ms: 1000 } }, 0), an({ meta: { provider: "KC 1", ms: 2000 } }, 0), an({ meta: { provider: "Groq", ms: 8000 } }, 2)] },
        { id: "old", title: "Old", updated: t(9), msgs: [{ role: "user", content: "no time saved" }] }]; S.cur = null; renderAll(); }, DAY);
    ok(await p.evaluate(() => !document.querySelector(".kd-back[data-go]")), "home: a chat whose file stands first under Your work is not offered a second time"); await p.evaluate(() => { window.__all = S.chats; S.chats = [{ id: "a", title: "A", updated: Date.now(), msgs: [{ role: "user", content: "q" }, { role: "assistant", content: "a" }] }, S.chats[1]]; renderAll(); }); ok(await p.evaluate(() => document.querySelector(".kd-back[data-go] b").textContent === "A"), "home: the last chat is offered, not an older one"); await p.click(".kd-back[data-go]"); ok(await p.evaluate(() => S.cur === "a" && !document.querySelector(".kd-home")), "home: one tap opens it again"); await p.evaluate(() => { S.chats = window.__all; S.cur = null; renderAll(); kcDesign.open(); }); await p.waitForTimeout(300);
    const n = await p.evaluate(() => ({ h: document.querySelector("#kcActivity h2").innerText.replace(/\s+/g, " "), s: [...document.querySelectorAll(".kd-stats dd")].map(x => x.innerText.replace(/\s+/g, "")), bars: document.querySelectorAll(".kd-chart .body").length, days: document.querySelectorAll(".kd-chart .d").length, who: [...document.querySelectorAll(".kd-who li")].map(x => x.innerText.replace(/\s+/g, " ").trim()), files: [...document.querySelectorAll(".kd-files span")].map(x => x.textContent), old: document.querySelectorAll(".kd-chart .d")[4].getAttribute("aria-label") }));
    ok(/^8 ?questions this week/.test(n.h) && n.s.join() === "2,1,2s" && n.bars === 3 && n.days === 14 && n.who.join("|") === "KC 1 3|Groq 1" && n.files.join() === "Quotation.pdf,Prices.xlsx" && /: 1$/.test(n.old), "Activity: every number matches the saved chats, older chats without a time included", n);
    await p.tap('.kd-chart .d[data-i="11"] .hit', { position: { x: 6, y: 8 }, timeout: 5000 }); ok(/^5 /.test(await p.evaluate(() => document.querySelector(".kd-read").textContent)), "Activity: tapping a day shows its number"); await p.click(".kd-files button"); ok(await p.evaluate(() => document.querySelector("#kcActivity").hidden && S.cur === "a"), "Activity: a file opens the chat that made it"); ok(!errs.length, "design: no page errors", errs); await ctx.close();
    /* the pictures: every one named in the code exists, they are light, and an old phone that cannot show them still has its cards */
    { const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), have = fs.readdirSync(path.join(root, "art")).filter(f => f !== "big").map(f => f.replace(".webp", "")), used = new Set(["file", "image", "site", "research", "study"]);
      for (const f of ["kc-design.js", "agents.js", "phone-build.js", "native.js", "kc-native.js", "projects.js", "tasks.js", "connected-apps.js", "plans.js", "resume.js", "account.js", "kc-sky.js", "kc-looks.js", "kc-work.js"]) { const s = fs.readFileSync(path.join(root, f), "utf8"); for (const m of s.matchAll(/"(?:pink|coral|green|blue|sun)","([a-z]+)"\]|(?:pic|scene)\("([a-z]+)"|art\/([a-z-]+)\.webp/g)) used.add(m[1] || m[2] || m[3]); }
      for (const m of fs.readFileSync(path.join(root, "kc-box.js"), "utf8").matchAll(/\["([a-z]+)", "[A-Z]/g)) used.add(m[1]);
      for (const m of fs.readFileSync(path.join(root, "kc-looks.js"), "utf8").matchAll(/\["([a-z]+)","[^"]+",\//g)) used.add("look-" + m[1]);
      const size = f => fs.statSync(path.join(root, "art", f + ".webp")).size, missing = [...used].filter(n => !have.includes(n)); ok(used.size > 25 && !missing.length && have.every(n => used.has(n)), "pictures: every picture named in the code is there, and none is left over", { missing, over: have.filter(n => !used.has(n)) });
      const film = /const PICS=\{([^}]+)\}/.exec(fs.readFileSync(path.join(root, "kc-film.js"), "utf8"))[1].match(/"[a-z]+"/g).map(x => x.slice(1, -1)).sort(), big = fs.readdirSync(path.join(root, "art", "big")).map(f => f.replace(".webp", "")).sort(); ok(film.join() === big.join() && big.every(n => size("big/" + n) < 60e3), "pictures: the video maker has each of its pictures, none too many, none heavy", { film: film.filter(x => !big.includes(x)), big: big.filter(x => !film.includes(x) || size("big/" + x) >= 60e3) });
      const most = n => (n === "bubbles" ? 48e3 : 32e3); ok(have.every(n => size(n) < most(n)), "pictures: none is heavy", have.filter(n => size(n) > most(n)));
      const g = await open({ consent: true }); await g.p.waitForFunction(() => [...document.querySelectorAll(".kd-tile .kd-pic img")].filter(i => i.complete && i.naturalWidth).length === 3, null, { timeout: 5000 }); const got = await g.p.evaluate(() => performance.getEntriesByType("resource").map(e => e.name).filter(n => /\/art\//.test(n) && !/login/.test(n)).length); ok(got === 3, "home: its three pictures arrive, and no picture of a page that is still closed", got);
      const empty = await g.p.evaluate(async () => { const r = {}; for (const [n, id] of [["kcProj", "projNav"], ["kcTasks", ""], ["kcApps", ""]]) { if (id) document.getElementById(id).click(); else window[n].open(); for (let k = 0; k < 50 && !r[n]; k++) { await new Promise(f => setTimeout(f, 100)); const i = document.querySelector("#" + n + " .kd-scene img"); r[n] = !!i && i.offsetWidth > 60 && i.naturalWidth > 0; } document.getElementById(n).hidden = true; } return r; }); ok(empty.kcProj && empty.kcTasks && empty.kcApps, "empty pages: each has its picture", empty); ok(!g.errs.length, "pictures: no page errors", g.errs); await g.ctx.close();
      const x = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }); await x.route(u => u.hostname !== "127.0.0.1" || /\/art\//.test(u.pathname), r => r.abort()); const y = await x.newPage(); await y.goto(URL_); await y.waitForSelector("#gSkip"); await y.click("#gSkip"); await y.waitForFunction(() => document.querySelectorAll(".kd-tile .kd-pic.none svg").length === 3, null, { timeout: 5000 }).catch(() => {}); const bare = await y.evaluate(async () => { const r = []; for (const b of document.querySelectorAll("[data-side]")) { b.click(); await new Promise(f => setTimeout(f, 500)); r.push(document.querySelectorAll(".kd-tile .kd-pic.none svg").length); } return r; }); ok(bare.join() === "3,3,3,3", "home without pictures: the paper drawings stand in, under every tab", bare); await x.close(); }
    /* nothing heavy at opening that this person may never use */
    const o = await open({ consent: true }), got = () => o.p.evaluate(() => performance.getEntriesByType("resource").map(e => e.name.split("/").pop().split("?")[0])); await o.p.waitForSelector(".kd-tile"); let f = await got();
    ok(!f.includes("highlight.min.js") && !f.includes("earn.js"), "opening: the code colours and the owner's desk are not downloaded", f.filter(x => /high|earn/.test(x)));
    await o.p.evaluate(() => { S.chats = [{ id: "c", title: "C", updated: Date.now(), msgs: [{ role: "user", content: "q" }, { role: "assistant", content: "```js\nconst total = 5;\n```" }] }]; S.cur = "c"; renderAll(); }); await o.p.waitForFunction(() => document.querySelector("#thread pre code .hljs-keyword"), null, { timeout: 5000 }); ok(!o.errs.length, "code: the colours arrive with the first piece of code", o.errs); await o.ctx.close();
    /* a new visitor still has the privacy note open: it must not cover a card. 650 px is what a 768 px laptop leaves the page */
    for (const [w, h, note, l] of [[390, 664, 0], [375, 667, 0], [360, 740, 0], [1280, 720, 0], [1366, 650, 0, "de"], [360, 740, 1, "ru"], [390, 844, 1, "de"], [1366, 650, 1, "de"], [1024, 650, 1, "de"], [1280, 720, 1], [1366, 768, 1, "fr"], [1366, 768, 1, "ru"], [1024, 768, 1, "fi"], [1440, 900, 1]]) { const v = await open({ w, h, consent: true, lang: l }); await v.p.waitForSelector(".kd-tile"); if (l) await v.p.evaluate(l => kcI18n.set(l), l).then(() => v.p.waitForFunction(l => document.documentElement.lang === l, l)); await v.p.evaluate(n => { const b = document.querySelector("#cookieBanner button"); if (b && !n) b.click(); return document.fonts.ready; }, note); if (note && w > 759) await v.p.addStyleTag({ content: ".kd-tile *,.hello *,#cookieBanner *{letter-spacing:.4px!important}" }); /* other computers draw the same letters a little wider */ const r = await v.p.evaluate(n => { const c = document.querySelector("#cookieBanner"); return { end: Math.round(Math.max(...[...document.querySelectorAll("[data-side]")].map(b => { b.click(); return document.querySelectorAll(".kd-tile")[2].getBoundingClientRect().bottom; }))), room: Math.round((n ? c : document.querySelector("#thread")).getBoundingClientRect()[n ? "top" : "bottom"]), note: !!(c && c.offsetHeight), words: c ? c.innerText : "" }; }, note); ok(r.end <= r.room + 1 && r.note === !!note && !(note && l && /No tracking/.test(r.words)), "home at " + w + " by " + h + (note ? " with the privacy note" : "") + (l ? " in " + l : "") + ": all three starters fit under each of the four tabs", r); await v.ctx.close(); }
    for (const [w, h, l] of [[834, 1112], [834, 1112, "de"], [768, 1024, "ru"], [900, 700, "fr"], [1008, 760, "de"], [1024, 768, "ru"]]) { const v = await open({ w, h, lang: l, consent: true }); await v.p.waitForSelector(".kd-tile"); if (l) await v.p.evaluate(l => kcI18n.set(l), l).then(() => v.p.waitForFunction(l => document.documentElement.lang === l, l)); const r = await v.p.evaluate(async () => { await document.fonts.ready; const cut = [], box = document.querySelector("#thread").getBoundingClientRect(); for (const side of document.querySelectorAll("[data-side]")) { side.click(); document.querySelectorAll(".kd-tile").forEach(t => { const w = t.getBoundingClientRect(); if (w.left < box.left + 10 || w.right > box.right - 10) cut.push("touches the edge"); const b = t.querySelector("b"), s = document.createElement("span"), f = getComputedStyle(b); s.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:" + f.font + ";letter-spacing:" + f.letterSpacing; document.body.append(s); for (const x of b.textContent.split(/[\s-]+/)) { s.textContent = x; if (s.getBoundingClientRect().width > b.getBoundingClientRect().width + 1) cut.push(x); } s.remove(); }); } return cut; }); ok(!r.length, "home at " + w + " by " + h + (l ? " in " + l : "") + ": no title is broken in the middle of a word, and the tiles keep clear of the edges", r); await v.ctx.close(); }
    { const v = await open({ w: 320, h: 568, consent: true }); await v.p.waitForSelector(".kd-tile"); const r = await v.p.evaluate(async () => { const o = {}, see = (n, s) => { const e = document.querySelector(s + " .kd-scene > :first-child"), w = e.getBoundingClientRect(), b = e.parentNode.getBoundingClientRect(); o[n] = w.top >= b.top && w.bottom <= b.bottom ? Math.round(w.width) : "cut off"; }; document.getElementById("kcSkillsNav").click(); await new Promise(f => setTimeout(f, 300)); see("skills", "#kcResourceCentre"); document.querySelectorAll(".sheet.show").forEach(e => e.classList.remove("show")); return o; }); ok(Object.values(r).every(x => x >= 120), "320 px: the words in the banner keep their room beside the picture and are not cut off", r); await v.ctx.close(); }
    /* small phones, long German words, Arabic, and people who asked for less motion */
    for (const [w, lang] of [[320, "de"], [360, "hi"], [390, "ar"], [360, "hu"], [360, "ru"], [320, "fr"]]) { const v = await open({ w, h: 740, lang, consent: true }), r = await row(v); await v.p.waitForSelector(".kd-tile"); const cover = await v.p.evaluate(async () => { await document.fonts.ready; const bad = []; /* the painted part of each picture must not lie behind a word */
        for (const side of document.querySelectorAll("[data-side]")) { side.click(); for (const t of document.querySelectorAll(".kd-tile")) { const i = t.querySelector(".kd-pic img"); if (!i) continue; await i.decode().catch(() => {}); if (!i.naturalWidth) continue; const w = i.getBoundingClientRect(), k = i.naturalWidth / w.width, c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext("2d"); g.drawImage(i, 0, 0);
          for (const x of t.querySelectorAll("b,span")) { if (!x.offsetWidth) continue; const R = document.createRange(); R.selectNodeContents(x); for (const y of R.getClientRects()) { const l = Math.max(y.left, w.left), r = Math.min(y.right, w.right), a = Math.max(y.top + 4, w.top), b = Math.min(y.bottom - 5, w.bottom); if (r - l < 2 || b - a < 2) continue; const d = g.getImageData((l - w.left) * k, (a - w.top) * k, (r - l) * k, (b - a) * k).data; let n = 0; for (let q = 3; q < d.length; q += 4) if (d[q] > 150) n++; if (n * 4 / d.length > .03) bad.push(x.textContent + " " + Math.round(400 * n / d.length) + "%"); } } } } return bad; });
      ok(r.one && r.sideways <= 0 && !cover.length, "home at " + w + " px in " + lang + ": one header row of menu, choice and one action, no sideways scroll, words clear of the drawing", { ...r, cover });
      if (lang === "ar") { await v.p.evaluate(() => { const now = Date.now(); S.chats = [{ id: "a", title: "A", updated: now, msgs: Array.from({ length: 52 }, () => ({ role: "user", content: "q", t: now })) }]; kcDesign.open(); }); await v.p.waitForTimeout(700); const d = await v.p.evaluate(() => [...document.querySelectorAll("#kcActivity h2 .kd-num i")].map(x => [x.textContent, x.getBoundingClientRect().left])); ok(d.length === 2 && d[0][1] < d[1][1], "Arabic: 52 reads as 52, not 25", d); } await v.ctx.close(); }
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" }); await c.route(u => u.hostname !== "127.0.0.1", r => r.abort()); const q = await c.newPage(); await q.goto(URL_); await q.waitForSelector("#gSkip"); await q.click("#gSkip"); await q.waitForSelector(".kd-tile"); await q.evaluate(() => { const d = document.createElement("div"); d.innerHTML = kcDesign.thinking(); document.querySelector("#thread").appendChild(d); }); await q.waitForFunction(() => window.kcOrb); await q.waitForTimeout(300);
    const still = () => q.evaluate(() => document.querySelector("#thread .kd-think canvas").toDataURL()); const s1 = await still(); await q.waitForTimeout(400); ok(s1 === await still() && s1.length > 400, "less motion: the orb is drawn but holds still"); await c.close();
  }
  async function searchPages() {
    const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), map = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8"), urls = [...map.matchAll(/<loc>([^<]+)/g)].map(m => m[1]);
    const wrong = urls.filter(u => { const rel = u.replace("https://kc-app.pages.dev/", ""); if (/^https/.test(rel)) return true; const f = path.join(root, rel.endsWith("/") || !rel ? rel + "index.html" : rel); return !fs.existsSync(f) || !fs.readFileSync(f, "utf8").includes(`rel="canonical" href="${u}"`); });
    ok(urls.length >= 23 && !wrong.length, "search engines get one address for every page (sitemap and page agree)", wrong);
    const v = await visit("old-iphone/"), wide = []; for (const f of ["old-iphone/", "free-cv-maker/", "urdu-arabic-word/", "scam-checker/", "explain-letter/", "notes-to-video/", "pa/", "ar/"]) { await v.p.setViewportSize({ width: 320, height: 640 }); await v.p.goto(URL_ + f); const w = await v.p.evaluate(() => { const W = 320; return document.documentElement.scrollWidth <= W ? "" : document.documentElement.scrollWidth + " of " + innerWidth + ": " + [...document.querySelectorAll("main *")].filter(e => e.getBoundingClientRect().right > W + 1).slice(0, 3).map(e => e.tagName + " " + Math.round(e.getBoundingClientRect().right) + " " + e.textContent.slice(0, 40)).join(" | "); }); if (w) wide.push(f + " " + w); }
    ok(!wide.length, "search pages fit the smallest iPhone (320 px)", wide); await v.ctx.close();
    for (const [f, words] of [["scam-checker/", /^Is this a scam\?/], ["explain-letter/", /^Explain this letter/], ["notes-to-video/", /^Make an explainer video about $/]]) { const w = await visit(f); await w.p.click("a.cta"); await w.p.waitForURL(u => u.pathname.split("/").length < 3 || !/scam|letter|video/.test(u.pathname)); await w.p.waitForFunction(() => document.getElementById("input") && document.getElementById("input").value.length > 5, null, { timeout: 15000 }).catch(() => {}); const got = await w.p.inputValue("#input"); ok(words.test(got), "/" + f + " opens KC with that tool ready", got); await w.p.evaluate(() => { const c = document.querySelector("#cookieBanner:not(.hidden) button"); if (c) c.click(); }); if (await w.p.$("#gSkip")) await w.p.click("#gSkip"); const said = await w.p.waitForFunction(() => /with \+|\+, or/.test((document.getElementById("toast") || {}).textContent || ""), null, { timeout: 4000 }).then(() => true, () => false); ok(said, "/" + f + " says what to do next once the sign-in screen is closed"); await w.ctx.close(); }
  }
  const jobs = [linkCv, linkAsk, firstScreen, socialSignIn, cutOff, install, languages, design, searchPages, plain, appSettings, account, limits, appNoStore, appConsent, appFiles, appStore, report, trial, studio, web, plansWeb, licence, oldPhones];
  if (process.env.ONLY) jobs.splice(0, jobs.length, ...jobs.filter(j => process.env.ONLY.split(",").includes(j.name)));
  let i = 0; const run = async () => { while (i < jobs.length) { const j = jobs[i++]; try { await j(); } catch (e) { ok(false, j.name + " ran to the end", e.message.split("\n")[0]); } } };
  await Promise.all([run(), run(), run()]);
  await browser.close(); console.log(bad ? bad + " FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("ERROR", e.message); process.exit(2); });
