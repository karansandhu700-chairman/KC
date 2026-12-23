/* Opens KC in Safari engines from the years of old iPhones, so the page /old-iphone/ only promises what works.
   Written for the old Node versions inside those test images: no ?. or ??, no recent Playwright calls.
   Run (see .github/workflows/old-iphone-check.yml): PW=playwright-webkit LIGHT=yes node .github/old-iphone-check.cjs
   LIGHT=yes: this engine must be given the light version; LIGHT=no: the normal one. */
const http = require("http"), fs = require("fs"), path = require("path");
const webkit = require(process.env.PW || "playwright").webkit, ROOT = path.join(__dirname, ".."), LIGHT = process.env.LIGHT === "yes";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
let bad = 0;
const ok = (c, m, why) => { console.log((c ? "PASS " : "FAIL ") + m + (c || why === undefined ? "" : "  → " + String(JSON.stringify(why)).slice(0, 600))); if (!c) bad++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0])); if (f.endsWith(path.sep)) f = path.join(f, "index.html");
  if (!f.startsWith(ROOT) || /sw\.js$/.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(8766, "127.0.0.1", r));
  const browser = await webkit.launch(), ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(), errs = []; let asked = 0;
  p.on("pageerror", e => errs.push(String(e.message || e).slice(0, 220)));
  await p.route("**/*", route => {
    const u = route.request().url(); if (/^http:\/\/127\.0\.0\.1/.test(u) || /^(data|blob|about):/.test(u)) return route.continue();
    const say = (type, body) => route.fulfill({ status: 200, contentType: type, headers: { "Access-Control-Allow-Origin": "*" }, body });
    if (/workers\.dev\/ai/.test(u)) { asked++; return say("text/event-stream", 'data: {"choices":[{"delta":{"content":"The answer is **forty-two**."}}]}\n\ndata: [DONE]\n\n'); }
    if (/workers\.dev/.test(u)) return say("application/json", '{"ok":true}');
    return route.abort();
  });
  const shot = n => p.screenshot({ path: "old-" + n + ".png" }).catch(() => {});
  try {
    await p.goto("http://127.0.0.1:8766/old-iphone/", { waitUntil: "load" });
    console.log("engine: " + (await p.evaluate(() => navigator.userAgent)));
    ok(await p.evaluate(() => { const c = getComputedStyle(document.body); return c.backgroundColor !== "rgba(0, 0, 0, 0)" && document.documentElement.scrollWidth <= innerWidth; }), "the page for old iPhones has its colours and fits the screen"); await shot("page");
    await p.click("a.cta"); await wait(1500); await p.waitForFunction(() => window.__keychat && window.__keychat.ready && window.kcAccount && window.kcResume && window.KCTools, null, { timeout: 40000 }); await wait(1500);
    ok(/legacy/.test(p.url()) === LIGHT, LIGHT ? "this phone gets the light version" : "this phone gets the normal version", p.url());
    ok(await p.evaluate(() => !document.querySelector("#kcGate") && !document.querySelector("#welcome").classList.contains("show")), "the button opens the chat"); await shot("chat");
    await p.fill("#input", "What is the answer?"); await p.evaluate(() => { send(); });
    const got = await p.waitForFunction(() => [].some.call(document.querySelectorAll("#thread strong"), x => /forty-two/.test(x.textContent)), null, { timeout: 25000 }).then(() => true, () => false);
    ok(got && asked > 0, "a question gets its answer, formatted", { asked, thread: await p.evaluate(() => document.querySelector("#thread").innerText.slice(0, 300)) }); await shot("answer");
    const files = await p.evaluate(async () => { const md = "# Quote\n\n| Item | Price |\n|---|---:|\n| Site | $450 |"; Object.assign(kcResume.data().r, { name: "Test Person", title: "Cook", summary: "I cook." }); kcResume.open("preview");
      const ur = await pdfAnyScript({ title: "کوٹیشن", text: "| چیز | قیمت |\n|---|---|\n| ویب | 450 |" });
      return { word: KCTools.docx({ title: "Quote", text: md }).length, pdf: KCTools.pdf({ title: "Quote", text: md }).length, urdu: ur.length, cv: !!document.querySelector("[data-act=pdf]") }; });
    ok(files.word > 1500 && files.pdf > 700 && files.urdu > 3000 && files.cv, "Word, PDF, an Urdu PDF and the CV builder work", files); await wait(500); await shot("cv");
    ok(!errs.length, "no errors", errs);
  } catch (e) { ok(false, "the test ran to its end", String(e.message).split("\n")[0]); console.log("page errors: " + JSON.stringify(errs)); await shot("failed"); }
  await browser.close(); server.close(); console.log(bad ? bad + " FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("ERROR " + e.message); process.exit(2); });
