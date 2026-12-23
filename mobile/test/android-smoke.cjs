/* Opens the real Android app on an emulator or phone (adb) and checks what only a real phone can show: it starts, KC loads,
   the page can talk to the phone, and a file is really saved. Needs a build made with EXPO_PUBLIC_KC_TEST=1.
   Run: node mobile/test/android-smoke.cjs <app.apk> [folder for screenshots] */
const { _android } = require("playwright"); const { execFileSync } = require("child_process"); const fs = require("fs");
const PKG = "app.kc.chat", [apk, out = "."] = process.argv.slice(2);
const adb = (...a) => execFileSync("adb", a, { encoding: "utf8", maxBuffer: 64e6 });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, m, why) => { console.log((c ? "PASS " : "FAIL ") + m + (c || why === undefined ? "" : "  → " + JSON.stringify(why).slice(0, 400))); if (!c) bad++; };
const screen = () => { try { adb("shell", "uiautomator", "dump", "/sdcard/ui.xml"); return adb("shell", "cat", "/sdcard/ui.xml"); } catch (_) { return ""; } };
async function tap(re, ms = 20000) { /* taps the first thing on the phone's screen whose text matches */
  for (const end = Date.now() + ms; Date.now() < end; await wait(700)) {
    for (const n of screen().match(/<node [^>]*>/g) || []) { const t = (n.match(/ text="([^"]*)"/) || [])[1] || "", b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
      if (re.test(t) && b) { adb("shell", "input", "tap", String((+b[1] + +b[3]) >> 1), String((+b[2] + +b[4]) >> 1)); return true; } } }
  return false;
}
const report = () => { /* what the phone says about the app, so a failure explains itself */
  const log = adb("logcat", "-d"); fs.writeFileSync(out + "/log.txt", log);
  console.log(adb("shell", "dumpsys activity activities | grep -m2 ResumedActivity; echo pid $(pidof " + PKG + ")"));
  console.log(log.split("\n").filter(l => /FATAL|AndroidRuntime|ReactNativeJS|app\.kc\.chat|has died|Force finishing/.test(l)).slice(-120).map(l => l.slice(0, 300)).join("\n"));
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  adb("install", "-r", "-g", apk); adb("logcat", "-c"); adb("shell", "am", "start", "-W", "-n", PKG + "/.MainActivity");
  const [device] = await _android.devices(); device.setDefaultTimeout(150000);
  const shot = async n => fs.writeFileSync(out + "/" + n + ".png", await device.screenshot());
  let page; try { page = await (await device.webView({ pkg: PKG }, { timeout: 150000 })).page(); await page.waitForLoadState("load"); await page.waitForFunction(() => window.__keychat && window.__keychat.ready, null, { timeout: 120000 }); }
  catch (e) { ok(false, "KC opens inside the app", e.message); await shot("failed"); report(); process.exit(1); }
  await wait(2500); await shot("1-start"); ok(true, "KC opens inside the app");
  const f = await page.evaluate(() => KCNative.call("features").then(x => ({ ...x, on: KCNative.platform })));
  ok(f.on === "android" && f.save === true && f.iap === false && f.apple === false, "the page and the phone understand each other; nothing is for sale", f);

  const save = () => page.evaluate(() => { window.__r = null; KCNative.call("save", { name: "KC test.txt", mime: "text/plain", data: btoa("hello from KC") }).then(r => window.__r = r, e => window.__r = { error: e.message }); });
  const result = async () => { for (let i = 0; i < 40; i++) { const r = await page.evaluate(() => window.__r).catch(() => null); if (r) return r; await wait(500); } return null; };
  await save(); const tapped = await tap(/^save$/i); await wait(500); await shot("2-saved"); let r = await result();
  const found = adb("shell", "find /sdcard/Download /sdcard/Documents -name 'KC test*' 2>/dev/null; true").trim().split("\n").filter(Boolean);
  const text = found[0] ? adb("shell", `cat '${found[0]}'`) : "";
  ok(tapped && r && r.saved === true && text === "hello from KC", "a file is saved to the phone with the right content", { tapped, r, found, text });
  await save(); await wait(3000); adb("shell", "input", "keyevent", "BACK"); await wait(1000); adb("shell", "input", "keyevent", "BACK"); r = await result();
  ok(r && r.saved === false, "closing the save screen saves nothing and breaks nothing", r);

  if (!await page.evaluate(() => true).catch(() => false)) ok(false, "the app is still open");
  await page.evaluate(() => { KCNative.call("legal", { doc: "privacy" }); }); await wait(1500); await shot("3-privacy"); ok(/Privacy Policy/.test(screen()), "the privacy policy opens inside the app"); adb("shell", "input", "keyevent", "BACK");
  const log = adb("logcat", "-d"); const crash = log.split("\n").filter(l => /FATAL EXCEPTION|Process: app\.kc\.chat/.test(l)); ok(!crash.length, "no crash", crash.slice(0, 3));
  await device.close(); console.log(bad ? bad + " FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("ERROR", e.message); process.exit(2); });
