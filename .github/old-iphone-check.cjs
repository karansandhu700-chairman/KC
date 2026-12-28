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
    const u = route.request().url();
    /* NOFONT: the Linux build of the iOS 16 engine frees a web font twice when a style sheet is added (pas_panic under cairo_font_face_destroy, read from its crash file
       on 28 December 2026): 4 of 20 runs died, wherever the test happened to be. iPhones draw with CoreText, not cairo. Without web fonts 40 of 40 runs passed. The other engines load them. */
    if (process.env.NOFONT === "yes" && /\.woff2?(\?|$)/.test(u)) return route.abort();
    if (/^http:\/\/127\.0\.0\.1/.test(u) || /^(data|blob|about):/.test(u)) return route.continue();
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
    /* a packed Excel file, the way Excel itself saves it */
    const zlib = require("zlib"), le = (n, b) => { const x = Buffer.alloc(b); x.writeUIntLE(n, 0, b); return x; }, parts = { "xl/workbook.xml": '<workbook xmlns:r="r"><sheets><sheet name="Prices" sheetId="1" r:id="rId1"/></sheets></workbook>', "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>', "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Bread</t></is></c><c r="B1"><v>450</v></c></row></sheetData></worksheet>' };
    let body = Buffer.alloc(0), dir = Buffer.alloc(0), count = 0;
    for (const n of Object.keys(parts)) { const raw = Buffer.from(parts[n]), z = zlib.deflateRawSync(raw), nm = Buffer.from(n), same = Buffer.concat([le(20, 2), le(0, 2), le(8, 2), le(0, 4), le(0, 4), le(z.length, 4), le(raw.length, 4), le(nm.length, 2), le(0, 2)]);
      dir = Buffer.concat([dir, le(0x02014b50, 4), le(20, 2), same, le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(body.length, 4), nm]); body = Buffer.concat([body, le(0x04034b50, 4), same, nm, z]); count++; }
    const xlsx = Buffer.concat([body, dir, le(0x06054b50, 4), le(0, 4), le(count, 2), le(count, 2), le(dir.length, 4), le(body.length, 4), le(0, 2)]).toString("base64");
    const opened = await p.evaluate(async b => { const f = new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]); f.name = "prices.xlsx"; try { return String(await window.kcFiles.xlsxText(f)); } catch (e) { return "error: " + e.message; } }, xlsx);
    ok(/Bread/.test(opened) && /450/.test(opened), "an Excel file can be opened", opened);
    ok(!errs.length, "no errors", errs);
  } catch (e) { ok(false, "the test ran to its end", String(e.message).split("\n")[0]); console.log("page errors: " + JSON.stringify(errs)); await shot("failed"); }
  await browser.close(); server.close(); console.log(bad ? bad + " FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("ERROR " + e.message); process.exit(2); });
