/* KC 1, KC's own model family, on the real screen with a scripted server: names, the picker, the About page, who gets KC 1 Max, and
   what happens when it is used up. Run with a local server on 8765: node .github/kc-models-check.cjs
   SHOTS=folder saves pictures. LANG_=de|ar, W=, H=, THEME=light|dark for one look; LOOK=1 only takes the pictures. */
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8765/index.html", SHOTS = process.env.SHOTS || "", TAG = process.env.TAG || "";
let pass = 0, fail = 0; const ok = (c, l) => { if (c) pass++; else { fail++; console.log("FAIL  " + l); } };
const J = JSON.stringify, sse = (t, m) => (t.match(/[\s\S]{1,40}/g) || [""]).map(p => "data: " + J({ model: m, choices: [{ index: 0, delta: { content: p } }] }) + "\n\n").join("") + "data: " + J({ model: m, choices: [{ index: 0, delta: {}, finish_reason: "stop" }] }) + "\n\ndata: [DONE]\n\n";
(async () => {
  const b = await chromium.launch(), late = setTimeout(() => { console.log("FAIL  took too long"); process.exit(1); }, 70000);
  const open = async (o = {}) => {
    const ctx = await b.newContext({ viewport: { width: +process.env.W || 390, height: +process.env.H || 844 }, deviceScaleFactor: SHOTS ? 2 : 1, colorScheme: process.env.THEME || "dark", serviceWorkers: "block" });
    const st = { ai: [], errs: [], max: "ok", models: 0 };
    await ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), async r => {
      const q = r.request(), u = q.url(), head = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "X-KC-Model" }, json = (o, s = 200) => r.fulfill({ status: s, headers: { ...head, "Content-Type": "application/json" }, body: J(o) });
      if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: head });
      if (/\/models$/.test(u)) { st.models++; return json({ ok: true, main: "@cf/google/gemma-4-26b-a4b-it", code: "@cf/openai/gpt-oss-20b", max: "@cf/example/new-model-90b", maxLimit: 30, maxTry: 1 }); }
      if (/\/ai$/.test(u) && q.method() === "POST") {
        const a = JSON.parse(q.postData()), top = a.provider === "pro"; st.ai.push({ p: a.provider, task: a.task || a.body.task || "", session: a.session || "", max: a.body.max_tokens });
        if (top && st.max === "used") return json({ ok: false, error: { message: "Today's free try is used." }, fix: "pro" }, 429);
        if (top && st.max === "off") return json({ ok: false, error: { message: "not switched on" } }, 403);
        return r.fulfill({ status: 200, headers: { ...head, "Content-Type": "text/event-stream", "X-KC-Model": top && st.max === "helper" ? "KC 1" : top ? "KC 1 Max" : a.task === "code" ? "KC 1 Code" : "KC 1" }, body: sse(top ? "The careful answer." : "The quick answer.", top ? "gpt-oss-120b" : "gemma-4-26b-a4b-it") });
      }
      return r.abort(); });
    const p = await ctx.newPage(); p.on("pageerror", e => { if (!/'serviceWorker' property/.test(e.message)) st.errs.push(e.message); }); p.setDefaultTimeout(9000);
    await p.addInitScript(l => { try { localStorage.setItem("kc-gate-skipped", "1"); if (l === "light") localStorage.setItem("kc-bg", "platinum"); } catch (_) { /* a frame without storage */ } }, process.env.THEME);
    await p.goto(BASE + (process.env.LANG_ ? "?lang=" + process.env.LANG_ : ""), { waitUntil: "load" }); await p.waitForFunction(() => window.__keychat && window.__keychat.ready && window.kcPlan && window.kcPhone, null, { timeout: 20000 }); await p.waitForTimeout(400);
    await p.evaluate(o => { const w = document.querySelector("#welcome"); if (w) w.remove(); if (o.signed) window.kcSession = () => "abc.def"; window.kcPlan.pro = () => !!o.pro; window.kcPlan.inTrial = () => !!o.trial; }, o);
    return { ctx, p, st }; };
  const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(450); await p.screenshot({ path: SHOTS + "/" + TAG + n + ".png" }); } };
  const label = p => p.innerText("#modeLabel"), last = p => p.evaluate(() => { const c = S.chats.find(x => x.id === S.cur), m = c && c.msgs[c.msgs.length - 1]; return m && { text: m.content || "", err: m.error || "", model: m.meta && m.meta.model, base: m.meta && m.meta.base }; });
  const say = async (p, t) => { await p.fill("#input", t); await p.keyboard.press("Enter"); await p.waitForFunction(() => { const c = S.chats.find(x => x.id === S.cur), m = c && c.msgs[c.msgs.length - 1]; return !busy && m && m.role === "assistant" && (m.content || m.error); }, null, { timeout: 15000 }); await p.waitForTimeout(150); return last(p); };
  const menu = async p => { await p.click("#routeBtn"); await p.waitForSelector(".popm"); }, pick = (p, n) => p.locator(".popm button").nth(n).click();
  /* About KC 1: Settings, About KC. The picker holds only what can be picked. */
  const about = async p => { await p.evaluate(() => { document.querySelectorAll(".popm").forEach(x => x.remove()); document.querySelector("#openSettings").click(); kcSettingsGo("about"); }); await p.click('#settings [data-open="kc1"]'); };

  const look = async () => { const { ctx, p, st } = await open({ signed: true }); await menu(p); await shot(p, "1-menu"); await about(p); await p.waitForSelector("#kcModels.show"); await p.waitForTimeout(300); await shot(p, "2-about");
    ok(await p.evaluate(() => { const c = document.querySelector("#kcModels .card"); return c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }), "nothing is wider than the screen");
    const bad = await p.evaluate(() => { const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, solid = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; } return "rgb(0,0,0)"; };
      return [...document.querySelectorAll("#kcModels button.km-use")].map(b => { const a = lum(getComputedStyle(b).color), z = lum(solid(b)), c = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), g = document.createRange(); g.selectNodeContents(b); const t = g.getBoundingClientRect(), o = b.getBoundingClientRect(); return { say: b.innerText, contrast: +c.toFixed(1), off: Math.round(Math.abs((t.top + t.bottom) / 2 - (o.top + o.bottom) / 2)) }; }).filter(x => x.contrast < 4.5 || x.off > 3); });
    ok(!bad.length, "every button can be read, with its words in the middle: " + J(bad));
    await p.evaluate(() => { const d = document.querySelector("#kcModels .bd"); d.scrollTop = 1e5; document.querySelector("#kcModels .card").scrollTop = 1e5; }); await shot(p, "3-about-end"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const names = async () => { /* a visitor: KC 1 by itself, honest about what it is built on */
    const { ctx, p, st } = await open(); ok(await label(p) === "KC 1", "the button says KC 1: " + await label(p)); ok(await p.evaluate(() => !window.kcModels), "the page is not loaded before someone needs it");
    const a = await say(p, "Hello, how are you today?"); ok(a.text === "The quick answer." && a.model === "KC 1" && a.base === "gemma-4-26b-a4b-it", "KC 1 answers, and what it is built on is kept: " + J(a)); ok(st.ai.every(x => x.p === "kc"), "a visitor never asks for Max by accident: " + J(st.ai));
    await menu(p); const t = await p.innerText(".popm"); ok(/KC 1\n/.test(t) && /KC 1 Max/.test(t) && !/About KC 1/.test(t) && !/KC Cloud|KC Pro AI/.test(t), "the picker shows the family, no old names: " + t.slice(0, 120)); await about(p);
    await p.waitForSelector("#kcModels.show"); await p.waitForFunction(() => /new-model-90b/.test(document.querySelector("#kcModels").innerText)); const s = await p.innerText("#kcModels");
    ok(/Gemma 4 26B, Google/.test(s) && /gpt-oss 20B, OpenAI/.test(s) && /Built on new-model-90b, example/.test(s) && /did not train them from nothing/.test(s), "the page names what each one is built on, also a model that is new to the app"); ok(/1 free try a day\. With Pro 30 a day/.test(s) && /KC 1 Mini/.test(s) && /[\d.]+ (MB|GB)/.test(s), "limits, and the size of the download before it starts");
    await p.click('#kcModels [data-km="max"]'); await p.waitForTimeout(200); ok(!(await p.evaluate(() => document.querySelector("#kcModels").classList.contains("show"))) && (await label(p)) === "KC 1", "a visitor is asked to sign in, nothing changes yet");
    ok(st.models === 1, "the server is asked once"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const free = async () => { /* a free account: one try, then KC 1 again, said once */
    const { ctx, p, st } = await open({ signed: true }); await menu(p); await pick(p, 1); await p.waitForFunction(() => document.querySelector("#modeLabel").innerText === "KC 1 Max");
    let a = await say(p, "Prove that there are endless primes"); ok(a.text === "The careful answer." && a.model === "KC 1 Max", "Max answers when it was picked: " + J(a)); ok(st.ai.filter(x => x.p === "pro").length === 1 && st.ai[0].session === "abc.def" && st.ai[0].max >= 4000, "asked once, signed in, with room to think: " + J(st.ai));
    ok(!/fallback|was busy/.test(await p.innerText("#thread")), "it does not say another model was busy"); st.max = "used"; a = await say(p, "And a second one please"); ok(a.text === "The quick answer." && a.model === "KC 1" && !a.err, "used up: KC 1 answers at once, no error: " + J(a)); ok(await label(p) === "KC 1", "and the button shows it");
    const n = st.ai.length; await say(p, "A third question"); ok(st.ai.slice(n).every(x => x.p === "kc"), "it does not keep knocking"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const pro = async () => { /* a member: by itself for hard questions only */
    const { ctx, p, st } = await open({ signed: true, pro: true }); await say(p, "Hello, how are you today?"); ok(st.ai.every(x => x.p === "kc"), "small talk stays with the quick one: " + J(st.ai));
    const n = st.ai.length; await say(p, "Solve the equation 3x^2 - 7x + 2 = 0 and calculate both roots"); ok(st.ai.slice(n).some(x => x.p === "pro"), "maths goes to Max by itself: " + J(st.ai.slice(n)));
    st.max = "helper"; await p.evaluate(() => { S.mode = "fixed"; S.fixed = { p: "kcpro", m: "kc-pro" }; renderMode(); }); let a = await say(p, "Another hard one"); ok(a.model === "KC 1", "when a helper answered, the name says so: " + J(a));
    st.max = "off"; a = await say(p, "And now?"); ok(a.text === "The quick answer." && !a.err, "Max switched off: KC 1 answers: " + J(a)); const k = st.ai.length; await p.evaluate(() => routeChat([{ role: "user", content: "Give this chat a title" }], { vision: false, search: false }, () => {}, new AbortController().signal)); ok(st.ai.slice(k).every(x => x.p === "kc"), "small jobs in the background never use Max");
    await p.evaluate(() => { S.pcool = {}; S.mode = "fixed"; S.fixed = { p: "phone", m: "keychat" }; renderMode(); }); ok(await label(p) === "KC 1 Mini", "the offline one has its name"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const store = async () => { /* inside a store app without store payments nothing points at Pro */
    const { ctx, p, st } = await open({ signed: true }); await p.evaluate(() => { window.KCNative = {}; document.documentElement.classList.remove("kc-store"); return kcModelsLoad().then(k => k.open()); }); await p.waitForSelector("#kcModels.show"); await p.waitForTimeout(200); const s = await p.innerText("#kcModels"); ok(!/\bPro\b/.test(s) && /1 free try a day/.test(s), "no word about buying Pro there"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const rules = async () => { /* models without safety rules: not offered any more, and the ones an older KC added are taken out, also from an old backup */
    const { ctx, p, st } = await open(), ID = "huihui-ai/Huihui-Qwen3-8B-abliterated-v2", gone = () => p.evaluate(id => !S.chain.some(e => e.m.startsWith(id)), ID);
    await p.evaluate(async id => { S.chain.unshift({ p: "huggingface", m: id + ":featherless-ai", on: true }, { p: "huggingface", m: "huihui-ai/their-own-choice", on: true }); S.mode = "fixed"; S.fixed = { p: "huggingface", m: id + ":featherless-ai" }; S.v = 10; await save(); }, ID);
    await p.waitForTimeout(500); await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => window.__keychat && window.__keychat.ready); await p.waitForTimeout(400);
    ok(await gone(), "a model without rules from an older KC is taken out"); ok(await p.evaluate(() => S.chain.some(e => e.m === "huihui-ai/their-own-choice") && S.chain.some(e => e.p === "kc" && e.on)), "the person's own choices and KC 1 stay"); ok((await label(p)) === "KC 1" && (await p.evaluate(() => S.mode === "auto" && !S.fixed)), "and KC 1 answers instead: " + (await label(p)));
    await p.evaluate(id => { const x = document.querySelector("#importBox"); x.classList.remove("hidden"); x.value = JSON.stringify({ chats: [], chain: [{ p: "huggingface", m: id }, { p: "kc", m: "keychat" }] }); document.querySelector("#importBtn").click(); }, ID); ok((await gone()) && (await p.evaluate(() => S.chain.some(e => e.p === "kc"))), "an old backup does not bring it back");
    ok(await p.evaluate(() => !/uncensored/i.test(document.documentElement.innerHTML) && !!document.querySelector("#tidyBtn")), "the button is gone, the one beside it is still there"); ok(!st.errs.length, "no errors: " + st.errs.join(" | ")); await ctx.close(); };

  const run = process.env.LOOK ? [look] : [names, free, pro, store, look, rules];
  await Promise.all(run.map(f => f().catch(e => ok(false, f.name + ": " + String(e.message).split("\n")[0])))); clearTimeout(late); await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
