/* Put into the published files by scripts/publish/build.mjs: KC runs only at its own address. Somebody who copies the files to another
   address gets one page that sends visitors to the real KC, and that address is reported to the owner (Account > Copies of KC).
   The addresses are kept as numbers, different in every file, so they can't be found by searching for the name.
   A copy that runs from a phone's or computer's disk counts too. Preview frames (about:, blob:) are left alone. */
(function (salt, own, wait) {
  function num(s) {
    var h = salt, i;
    for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  var host = location.hostname.toLowerCase(), up = host.replace(/^[^.]+\./, "");
  if (!/^(https?|file):$/.test(location.protocol) || own.indexOf(num(host)) >= 0 || own.indexOf(num("*." + up)) >= 0) return;
  setTimeout(function () {
    var d = document, real = "https://kc-app.pages.dev/";
    try { if (host && !window.kcTold) { window.kcTold = 1; navigator.sendBeacon("__SERVER__/copy", host); } } catch (_) {}
    d.documentElement.innerHTML = "<head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>KC</title></head><body style='margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1115;color:#f1ebdd;font:17px/1.6 system-ui,sans-serif'><main style='max-width:32rem;padding:24px'><h1 style='font-size:30px;line-height:1.15;margin:0 0 12px'>This is a copy of KC</h1><p style='margin:0 0 24px;color:#a9a392'>It was put here without permission, so it does not work. The real KC is free to use.</p><a href='" + real + "' style='display:inline-block;padding:14px 22px;border-radius:12px;background:#cda650;color:#14110a;font-weight:600;text-decoration:none'>Open the real KC</a></main></body>";
    if (window.stop) window.stop();
  }, wait);
})(__SALT__, __OWN__, __WAIT__);
