/* Opens the real Android app on an emulator or phone (adb) and checks what only a real phone can show: it starts, KC loads,
   the page can talk to the phone, and a file is really saved. Needs a build made with EXPO_PUBLIC_KC_TEST=1.
   Talks to the page straight through adb, no other tools. Run (Node 22+): node mobile/test/android-smoke.cjs <app.apk> [folder] */
const { execFileSync } = require("child_process"); const fs = require("fs");
const HOME = require("../app.json").expo.extra.kcUrl; /* the address the app itself opens, so the test follows when it moves */
const PORT = 9333, PKG = "app.kc.chat", [apk, out = "."] = process.argv.slice(2);
const run = (a, o) => { try { return execFileSync("adb", a, { maxBuffer: 64e6, timeout: 60000, ...o }); } catch (e) { if (e.code === "ETIMEDOUT") e.message = "the phone froze at: adb " + a.join(" ").slice(0, 80); throw e; } };
const adb = (...a) => run(a, { encoding: "utf8", ...(a[0] === "install" && { timeout: 180000 }) });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, m, why) => { console.log((c ? "PASS " : "FAIL ") + m + (c || why === undefined ? "" : "  → " + JSON.stringify(why).slice(0, 400))); if (!c) bad++; };
const screen = () => { try { adb("shell", "uiautomator", "dump", "/sdcard/ui.xml"); return adb("shell", "cat", "/sdcard/ui.xml"); } catch (_) { return ""; } };
async function tap(re, ms = 20000) { /* taps the first thing on the phone's screen whose text matches */
  for (const end = Date.now() + ms; Date.now() < end; await wait(700)) {
    for (const n of screen().match(/<node [^>]*>/g) || []) { const t = (n.match(/ text="([^"]*)"/) || [])[1] || (n.match(/ content-desc="([^"]*)"/) || [])[1] || "", b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
      if (re.test(t) && b) { adb("shell", "input", "tap", String((+b[1] + +b[3]) >> 1), String((+b[2] + +b[4]) >> 1)); return true; } } }
  return false;
}
let finished = false; process.on("exit", () => { if (!finished) { console.log("FAIL the test stopped before its end"); process.exitCode = 1; } }); /* silence must never look like success */
const end = () => { finished = true; console.log(bad ? bad + " FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0); };
const front = () => new RegExp("topResumedActivity=.*" + PKG.replace(/\./g, "\\.") + "/").test(adb("shell", "dumpsys activity activities | grep topResumedActivity; true"));
const pid = () => { try { return adb("shell", "pidof", PKG).trim(); } catch (e) { if (/offline|not found|no devices/.test(e.message + e.stderr)) throw new Error("the phone itself went down, not KC"); return ""; } };
async function openPage() { /* connects to the web page inside the app and waits until KC is ready */
  let seen = false, why = "the app never started";
  for (const till = Date.now() + 120000; Date.now() < till; await wait(1500)) {
    const id = pid(); if (!id) { if (seen) throw new Error("the app closed by itself"); continue; } seen = true; why = "the app runs, but KC never appeared in it";
    try {
      adb("forward", "tcp:" + PORT, "localabstract:webview_devtools_remote_" + id);
      const t = (await (await fetch(`http://127.0.0.1:${PORT}/json`, { signal: AbortSignal.timeout(5000) })).json()).find(x => x.type === "page" && x.url.startsWith(HOME)); if (!t) continue;
      const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, x) => { ws.onopen = r; ws.onerror = () => x(new Error("no connection")); setTimeout(() => x(new Error("no connection")), 8000); });
      let n = 0; const open = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data), f = open.get(d.id); if (f) { open.delete(d.id); f(d); } };
      const evaluate = code => new Promise((r, x) => { const id = ++n, late = setTimeout(() => { open.delete(id); x(new Error("the page did not answer")); }, 30000);
        open.set(id, d => { clearTimeout(late); const e = d.error || (d.result && d.result.exceptionDetails); if (e) x(new Error(e.message || (e.exception && e.exception.description) || e.text)); else r(d.result.result.value); });
        ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: typeof code === "function" ? `(${code})()` : code, awaitPromise: true, returnByValue: true } })); });
      for (const z = Date.now() + 60000; Date.now() < z; await wait(1000)) if (await evaluate(() => !!(window.__keychat && window.__keychat.ready))) return { evaluate };
      throw new Error("KC opened but never became ready");
    } catch (e) { why = e.message; }
  }
  throw new Error(why);
}
const report = () => { /* what the phone says about the app, so a failure explains itself */
  const log = adb("logcat", "-d"); fs.writeFileSync(out + "/log.txt", log);
  console.log(adb("shell", "dumpsys activity activities | grep -m2 ResumedActivity; echo pid $(pidof " + PKG + ")"));
  console.log(log.split("\n").filter(l => /FATAL|AndroidRuntime|ReactNativeJS|app\.kc\.chat|has died|Force finishing/.test(l)).slice(-120).map(l => l.slice(0, 300)).join("\n"));
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  adb("install", "-r", "-g", apk); adb("logcat", "-G", "16M"); adb("logcat", "-c"); adb("shell", "am", "start", "-W", "-n", PKG + "/.MainActivity");
  const shot = async n => fs.writeFileSync(out + "/" + n + ".png", run(["exec-out", "screencap", "-p"]));
  let page; try { page = await openPage(); } catch (e) { ok(false, "KC opens inside the app", e.message); await shot("failed"); report(); return end(); }
  await wait(2500); await shot("1-start"); ok(true, "KC opens inside the app");
  const f = await page.evaluate(() => KCNative.call("features").then(x => ({ ...x, on: KCNative.platform })));
  ok(f.on === "android" && f.save === true && f.iap === false && f.apple === false, "the page and the phone understand each other; nothing is for sale", f);

  const save = () => page.evaluate(() => { window.__r = null; KCNative.call("save", { name: "KC test.txt", mime: "text/plain", data: btoa("hello from KC ".repeat(150000)) }).then(r => window.__r = r, e => window.__r = { error: e.message }); });
  const result = async () => { for (let i = 0; i < 40; i++) { const r = await page.evaluate(() => window.__r).catch(() => null); if (r) return r; await wait(500); } return null; };
  await save(); const tapped = await tap(/^save$/i); await wait(500); await shot("2-saved"); let r = await result();
  const found = adb("shell", "find /sdcard/Download /sdcard/Documents -name 'KC test*' 2>/dev/null; true").trim().split("\n").filter(Boolean);
  const text = found[0] ? adb("shell", `cat '${found[0]}'`) : "", whole = text === "hello from KC ".repeat(150000); /* 2 MB, so a half-written file can't pass */
  ok(tapped && r && r.saved === true && whole, "a 2 MB file is saved to the phone, complete", { tapped, r, found, bytes: text.length });
  await save(); await wait(3000); for (let i = 0; i < 3 && !front(); i++) { adb("shell", "input", "keyevent", "BACK"); await wait(1500); } r = await result(); /* once more than needed would leave KC itself */
  ok(r && r.saved === false, "closing the save screen saves nothing and breaks nothing", r);

  adb("push", out + "/1-start.png", "/sdcard/Pictures/kc-photo.png"); adb("shell", "content call --uri content://media --method scan_volume --arg external_primary; true"); await wait(2000);
  await page.evaluate(() => { window.__r = null; KCNative.call("photo", { source: "library" }).then(r => window.__r = r ? { is: String(r.dataUrl).slice(0, 23), size: String(r.dataUrl).length } : { none: true }, e => window.__r = { error: e.message }); });
  await wait(2500); await shot("3-photos"); const picked = await tap(/^(photo|image) taken|^photo\b.*\d/i); r = await result();
  ok(picked && r && r.is === "data:image/jpeg;base64," && r.size > 20000, "a photo chosen on the phone reaches KC", { picked, r });

  if (!await page.evaluate(() => true).catch(() => false)) ok(false, "the app is still open");
  await page.evaluate(() => { KCNative.call("legal", { doc: "privacy" }); }); let shown = false; for (let i = 0; i < 6 && !shown; i++) { await wait(1500); shown = /Privacy Policy/.test(screen()); } await shot("4-privacy"); ok(shown, "the privacy policy opens inside the app"); adb("shell", "input", "keyevent", "BACK");
  const log = adb("logcat", "-d"); const crash = log.split("\n").filter(l => /FATAL EXCEPTION|Process: app\.kc\.chat/.test(l)); ok(!crash.length, "no crash", crash.slice(0, 3));

  /* a new customer without internet: KC's own words, not a raw error page; and KC comes by itself when the internet does */
  adb("shell", "cmd connectivity airplane-mode enable"); adb("shell", "pm clear " + PKG); await wait(2500); adb("shell", "am", "start", "-W", "-n", PKG + "/.MainActivity");
  let words = ""; for (let i = 0; i < 20 && !/offline|Error loading/.test(words); i++) { await wait(1500); words = screen(); } await shot("5-no-internet");
  ok(/You(&apos;|')re offline\. Connect to the internet/.test(words) && /Try again/.test(words) && !/Error loading|undefined/.test(words), "without internet KC says so in plain words", (words.match(/ text="[^"]+"/g) || []).join(" "));
  adb("shell", "cmd connectivity airplane-mode disable"); let back = ""; try { await openPage(); } catch (e) { back = e.message; } await wait(2500); await shot("6-internet-back"); ok(!back, "KC opens by itself when the internet is back", back);
  if (bad) report(); end();
})().catch(e => { ok(false, "the test ran to its end", e.message); try { report(); } catch (_) {} end(); });
