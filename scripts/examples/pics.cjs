/* Makes the small pictures of the finished examples (examples/pic/<id>.webp) from what KC really shows for each one.
     node scripts/examples/pics.cjs [id id …]      needs the app on BASE (http://127.0.0.1:8765/) and Playwright
   Each picture is the finished thing on one of KC's own plate colours. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://127.0.0.1:8765/", OUT = path.join(__dirname, "../../examples/pic/");
/* id: [colour, what to photograph, width of the page it is photographed on] or [colour, "words", lines…] for texts */
const P = { pink: "#ff8fb0", coral: "#ff7a52", sun: "#f7c23c", blue: "#7fa8ff", green: "#2f9a5f", sand: "#e4dccb", ink: "#23262d" };
const SHOTS = {
  quote: ["pink", ".kpv", 430], cv: ["blue", ".kpv", 430], budget: ["green", ".kpv", 430], slides: ["sun", ".kps", 640], logo: ["sand", ".klg-g", 430], film: ["blue", ".kcc", 430], podcast: ["coral", ".kcc", 430],
  study: ["sun", ".kcc", 430], chart: ["sand", ".kcChart", 430], scam: ["coral", ".kcc", 430], letter: ["pink", ".kcc", 430], form: ["blue", ".kcc", 430], agent: ["green", ".msg.ai", 430], translate: ["sun", ".msg.ai table", 640], research: ["sand", ".msg.ai", 430],
  picture: ["", "examples/pic/stitch.webp"], look: ["", "art/look-knit.webp"], website: ["", "site"], app: ["ink", "site"], game: ["ink", "site"],
  post: ["coral", "words", "Your bread goes stale in the fridge.", "Do this instead."], email: ["blue", "words", "The heating has not worked for four days.", "Please send a date."], interview: ["green", "words", "Two people call in sick on a Saturday.", "What do you do first?"], task: ["pink", "words", "4:12 in the morning. This is what your croissant looks like now.", "Monday, 8:00"]
};
(async () => {
  const b = await chromium.launch(), ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHOTS), todo = ids.slice();
  const work = async () => {
    while (todo.length) {
      const id = todo.shift(), [colour, what, w, small] = SHOTS[id];
      try {
        let html;
        const url = f => "data:image/webp;base64," + fs.readFileSync(path.join(__dirname, "../..", f)).toString("base64");
        if (/\.webp$/.test(what)) html = `<img src="${url(what)}" style="width:480px;height:360px;object-fit:cover">`;
        else if (what === "words") html = `<div style="background:#fff;margin:44px 44px 0;height:330px;border-radius:16px 16px 0 0;padding:34px 32px;box-sizing:border-box"><p style="font:600 31px/1.18 Inter;letter-spacing:-.02em;margin:0 0 18px;color:#17161a">${w}</p><p style="font:500 21px/1.3 Inter;margin:0;color:#65625a">${small}</p></div>`;
        else {
          const site = what === "site", c = await b.newContext({ viewport: { width: site ? 1200 : w, height: 1500 }, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await c.newPage();
          await p.addInitScript(() => { if (window !== top) return; localStorage.setItem("kc_cookies", "1"); localStorage.setItem("kc-welcomed", "1"); localStorage.setItem("kc-bg", "light"); });
          await p.goto(BASE);
          await p.waitForFunction(() => window.__keychat && window.__keychat.ready && typeof kcExLoad === "function");
          await p.evaluate(id => { document.documentElement.setAttribute("data-light", "1"); const g = document.getElementById("gSkip"), w = document.getElementById("welcome"); if (g) g.click(); if (w) w.classList.remove("show"); return kcExLoad().then(X => X.open(id)); }, id);
          await p.waitForTimeout(1200);
          let shot;
          if (site) {
            const page = await p.evaluate(() => { const F = S.agent.files; return Object.entries(F).reduce((h, [n, v]) => /\.css$/.test(n) ? h.replace(new RegExp('<link[^>]*href="' + n + '"[^>]*>'), () => "<style>" + v + "</style>") : /\.js$/.test(n) ? h.replace(new RegExp('<script[^>]*src="' + n + '"[^>]*></script>'), () => "<script>" + v + "</script>") : /^photos\//.test(n) ? h.split(n).join(v) : h, F["index.html"]); });
            const wide = id === "website", q = await (await b.newContext({ viewport: wide ? { width: 1120, height: 840 } : { width: 390, height: 700 }, deviceScaleFactor: 2 })).newPage();
            await q.route("http://example.test/", r => r.fulfill({ contentType: "text/html", body: page }));
            await q.goto("http://example.test/", { waitUntil: "load" });
            await q.waitForTimeout(2500);
            if (id === "game") { await q.click("#go"); for (let i = 0; i < 11; i++) { await q.waitForFunction(() => block && Math.abs(block.x - tower[tower.length - 1].x) < 14, null, { polling: "raf" }); await q.keyboard.press("Space"); await q.waitForTimeout(160); } await q.waitForTimeout(500); }
            shot = await q.screenshot();
            html = wide ? `<img src="data:image/png;base64,${shot.toString("base64")}" style="width:480px;height:360px;object-fit:cover;object-position:top">` : `<img src="data:image/png;base64,${shot.toString("base64")}" style="display:block;margin:${id === "game" ? -96 : 30}px auto 0;width:264px;border-radius:26px 26px 0 0;box-shadow:0 0 0 7px #000">`;
          } else {
            shot = await p.locator(what.split(",").map(x => "#thread .msg.ai " + x.replace(".msg.ai", "").trim()).map(x => x.trim()).join(",")).first().screenshot({ timeout: 6000, animations: "disabled" });
            html = `<div style="margin:34px 34px 0;height:340px;overflow:hidden;border-radius:16px 16px 0 0;box-sizing:border-box;${/^\.msg/.test(what) ? "padding:20px 0 0 20px;background:#f6f5f2" : id === "slides" ? "" : "background:#fff"}"><img src="data:image/png;base64,${shot.toString("base64")}" style="width:100%"></div>`;
          }
          await c.close();
        }
        const t = await b.newPage({ viewport: { width: 480, height: 360 }, deviceScaleFactor: 1.25 });
        await t.setContent(`<body style="margin:0;background:${P[colour] || "#fff"};overflow:hidden">${html}</body>`);
        await t.waitForTimeout(150);
        const png = await t.screenshot(), webp = await t.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", 0.82).split(",")[1]; }, "data:image/png;base64," + png.toString("base64"));
        fs.writeFileSync(OUT + id + ".webp", Buffer.from(webp, "base64"));
        await t.close();
        console.log(id, Math.round(webp.length * 0.75 / 1024) + " KB");
      } catch (e) { console.log("FAIL", id, e.message.split("\n")[0]); }
    }
  };
  await Promise.all([work(), work(), work()]);
  await b.close();
})();
