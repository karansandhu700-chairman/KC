(function() {
  "use strict";
  if (window.__kcAccount) return;
  window.__kcAccount = true;
  const C = window.KC_CONFIG || {};
  const CFG = { url: C.accountsUrl || "", clientId: C.googleClientId || "", appleId: C.appleServicesId || "" };
  if (!CFG.url) {
    window.kcAccount = { on: false };
    return;
  }
  const KEY = "kc-account-v1";
  const q = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const tr = (k, ...a) => window.kcI18n ? window.kcI18n.t(k, ...a) : a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
  function say(t) {
    try {
      if (typeof toast === "function") toast(t);
    } catch (e) {
    }
  }
  function load() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function save(a) {
    try {
      const v = a && JSON.stringify(a);
      if (v && a.short) {
        sessionStorage.setItem(KEY, v);
        localStorage.removeItem(KEY);
      } else {
        sessionStorage.removeItem(KEY);
        v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY);
      }
    } catch (e) {
    }
    window.dispatchEvent(new Event("kc-account"));
  }
  let A = load();
  async function call(action, data) {
    let r, j;
    const body = Object.assign({ action }, data || {});
    if (window.kcIdem && !body.idem) body.idem = window.kcIdem(action, data);
    try {
      r = await fetch(CFG.url, { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      throw new Error(navigator.onLine === false ? tr("You're offline. Connect to the internet and try again.") : tr("KC's account server isn't answering right now. Please try again in a minute."));
    }
    try {
      j = await r.json();
    } catch (e) {
      throw new Error(tr("KC's server didn't answer properly. Please try again in a minute."));
    }
    if (!j.ok) {
      if (/sign in again/i.test(j.error || "")) {
        save(null);
        A = null;
        left();
        nav();
        gate();
      }
      throw Object.assign(new Error(j.error || tr("Something went wrong")), { need: j.need });
    }
    return j;
  }
  const cameFrom = (() => {
    try {
      let v = localStorage.getItem("kc-from");
      if (v !== null) return v;
      const p = new URLSearchParams(location.search), word = p.get("from") || p.get("utm_source") || "";
      let site = "";
      try {
        const h = new URL(document.referrer).hostname;
        if (h && h !== location.hostname) site = h;
      } catch (_) {
      }
      v = (word || site || "direct").toLowerCase().replace(/^www\./, "").slice(0, 60);
      if (!/^[a-z0-9][a-z0-9._-]*$/.test(v)) v = "direct";
      localStorage.setItem("kc-from", v);
      return v;
    } catch (_) {
      return "";
    }
  })();
  function context() {
    let plan = "free", until = "", lic = "";
    try {
      const p = JSON.parse(localStorage.getItem("kc-plan-v1") || "{}");
      if (p.pro) {
        plan = p.licYear ? "year" : p.licUntil ? "month" : "life";
        until = p.licUntil || "";
      }
      lic = p.lic || "";
    } catch (e) {
    }
    const lang = (document.documentElement.lang || navigator.language || "").slice(0, 12);
    let country = "";
    try {
      const r = (navigator.language || "").split("-")[1];
      if (r) country = new Intl.DisplayNames(["en"], { type: "region" }).of(r.toUpperCase());
    } catch (e) {
    }
    let tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {
    }
    return { plan, until, lic, lang, country, tz, from: cameFrom, dev: device(), ...asked() };
  }
  function device() {
    const u = navigator.userAgent, os = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /CrOS/.test(u) ? "Chromebook" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "";
    if (window.KCNative) return "KC app on " + (os || "phone");
    const b = /Edg/.test(u) ? "Edge" : /OPR|Opera/.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "Browser";
    return os ? b + " on " + os : b;
  }
  function asked() {
    const o = {};
    if (gateEl) {
      if (q("#gShort", gateEl).checked) o.short = true;
      if (!q("#gNewsF", gateEl).hidden && q("#gNews", gateEl).checked) o.news = true;
    }
    return o;
  }
  const css = document.createElement("style");
  css.textContent = `
/* The sign-in screen: KC's mark, one title, one column, the same on a phone and a computer. Brass is only on the button to press.
   No animation. The words and the form never wait for the picture: its place is plain gold until it arrives. */
#kcGate{--ink:#14110a;--gold:#cda650;--ground:#0f1115;--ivory:#f1ebdd;--soft:#a9a392;--rule:#3b3d42;position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;color-scheme:dark;background:var(--ground);color:var(--ivory);
  display:flex;flex-direction:column;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;text-align:start}
#kcGate [hidden]{display:none!important}
#kcGate .g-pic{flex:none;height:max(84px,min(100vh - 624px,340px));background:#eebb4f url(art/login-wide.webp?v=1) center 42%/cover no-repeat;border-radius:0 0 28px 28px}
@media (max-height:619px){#kcGate .g-pic{display:none}}
@media (max-width:899px){#kcGate.g-more .g-pic{height:max(84px,min(100vh - 720px,340px))}}
@media (max-width:899px) and (max-height:799px){#kcGate.g-more .g-pic{display:none}}
@media (min-width:900px) and (min-height:560px){#kcGate{flex-direction:row}#kcGate .g-pic{display:block;position:sticky;top:0;width:52%;height:100vh;border-radius:0;background-image:url(art/login-tall.webp?v=1);background-position:center}#kcGate .g-pic+.g-main{max-width:none;width:48%;padding-inline:max(24px,calc((48vw - 400px)/2))}}
#kcGate .g-main{flex:none;box-sizing:border-box;width:100%;max-width:440px;margin:auto;padding:max(20px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom))}
#kcGate .g-brand{display:block;width:48px;height:48px;margin:0 auto 14px;background:url(kc-mark-192.png) center/contain no-repeat}
#kcGate .g-x{position:absolute;top:max(8px,env(safe-area-inset-top));right:8px;width:44px;height:44px;border:0;border-radius:999px;background:none;color:var(--ivory);padding:11px;cursor:pointer}
[dir=rtl] #kcGate .g-x{right:auto;left:8px}
#kcGate .g-lang{position:absolute;top:max(8px,env(safe-area-inset-top));left:8px}[dir=rtl] #kcGate .g-lang{left:auto;right:8px}
#kcGate .g-lang .kc-langbtn{border:0;background:rgba(15,17,21,.82);color:var(--ivory);font-size:14px;font-weight:600;padding:6px 14px}
@media (min-width:900px) and (min-height:560px){#kcGate .g-lang{left:auto;right:16px;top:16px}[dir=rtl] #kcGate .g-lang{right:auto;left:16px}#kcGate .g-x~.g-lang{right:60px}[dir=rtl] #kcGate .g-x~.g-lang{right:auto;left:60px}#kcGate .g-lang .kc-langbtn{border:1px solid var(--rule);background:none}}
[dir=rtl] #kcGate h1{letter-spacing:0}
#kcGate:lang(am) h1,#kcGate:lang(bn) h1,#kcGate:lang(gu) h1,#kcGate:lang(hi) h1,#kcGate:lang(hy) h1,#kcGate:lang(ja) h1,#kcGate:lang(ka) h1,#kcGate:lang(km) h1,#kcGate:lang(kn) h1,#kcGate:lang(ko) h1,#kcGate:lang(lo) h1,#kcGate:lang(ml) h1,#kcGate:lang(mr) h1,#kcGate:lang(my) h1,#kcGate:lang(ne) h1,#kcGate:lang(pa) h1,#kcGate:lang(si) h1,#kcGate:lang(ta) h1,#kcGate:lang(te) h1,#kcGate:lang(th) h1,#kcGate:lang(zh) h1{letter-spacing:0}
#kcGate:lang(bn) h1,#kcGate:lang(gu) h1,#kcGate:lang(hi) h1,#kcGate:lang(km) h1,#kcGate:lang(kn) h1,#kcGate:lang(lo) h1,#kcGate:lang(ml) h1,#kcGate:lang(mr) h1,#kcGate:lang(my) h1,#kcGate:lang(ne) h1,#kcGate:lang(pa) h1,#kcGate:lang(si) h1,#kcGate:lang(ta) h1,#kcGate:lang(te) h1,#kcGate:lang(th) h1{line-height:1.25}
#kcGate .g-x svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#kcGate h1{font:800 34px/1.02 var(--kc-display,system-ui);letter-spacing:-.045em;margin:0;text-align:center;text-wrap:balance}
#kcGate .g-sub{color:var(--soft);margin:6px 0 20px;font-size:16px;line-height:1.45;text-align:center;text-wrap:balance}
@media (max-width:899px) and (max-height:739px){#kcGate h1{font-size:min(28px,7.4vw)}#kcGate .g-sub{margin:4px 0 14px;font-size:15px}}
#kcGate .g-google{display:flex;justify-content:center;min-height:44px;margin-bottom:12px;color-scheme:light}
#kcGate .g-apple svg{width:20px;height:20px;margin-top:-2px;fill:currentColor;stroke:none}
#kcGate .g-google:empty{display:none}
/* the other quick ways in: side by side when there are two, under each other when the words need the room */
#kcGate .g-fast{display:grid;grid-template-columns:repeat(auto-fit,minmax(156px,1fr));gap:10px;margin:0 0 12px}
#kcGate .g-fast:not(:has(>:not([hidden]))){display:none}
#kcGate .g-fast button{display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;min-height:48px;margin:0;padding:6px 14px;border:1px solid var(--rule);border-radius:999px;background:#17191e;color:var(--ivory);font:inherit;font-size:16px;line-height:1.2;font-weight:600;cursor:pointer}
#kcGate .g-fast button.g-apple{border:0;background:#fff;color:#000}
#kcGate .g-fast svg{flex:none;width:20px;height:20px}
#kcGate .g-fast button:active{opacity:.8}
#kcGate.g-wait .g-main>:not(.g-brand):not(#gTitle){visibility:hidden}
#kcGate .g-or{display:flex;align-items:center;gap:12px;color:var(--soft);font-size:14px;margin:4px 0 12px}
#kcGate .g-or::before,#kcGate .g-or::after{content:"";flex:1;height:1px;background:#282b31}
#kcGate .g-f{margin-bottom:12px}
#kcGate .g-f label{display:block;font-size:14px;font-weight:500;line-height:1.35;margin:0 0 6px}
#kcGate .g-in{position:relative}
#kcGate input{display:block;width:100%;box-sizing:border-box;height:48px;font:inherit;font-size:16px;padding:0 16px;border:1px solid var(--rule);border-radius:12px;background:#17191e;color:inherit;-webkit-appearance:none;appearance:none}
#kcGate input::placeholder{color:#8b8778}
#kcGate input:focus{outline:2px solid var(--ivory);outline-offset:-1px;border-color:var(--ivory)}
#kcGate .g-in input{padding-inline-end:92px}
#kcGate .g-eye{position:absolute;top:2px;bottom:2px;right:4px;min-width:64px;border:0;border-radius:12px;background:none;color:var(--soft);font-family:inherit;font-size:14px;font-weight:600;padding:0 12px;cursor:pointer}
[dir=rtl] #kcGate .g-eye{right:auto;left:4px}
#kcGate .g-btn,#kcGate #gSkip{display:block;width:100%;min-height:48px;border-radius:999px;font:inherit;font-size:16px;font-weight:600;padding:0 16px;cursor:pointer}
#kcGate .g-btn{border:0;background:var(--gold);color:var(--ink);margin-top:16px}
#kcGate #gSkip{border:1px solid var(--rule);background:none;color:var(--ivory);margin-top:10px}
#kcGate .g-btn:active,#kcGate #gSkip:active{opacity:.8}
#kcGate .g-btn:disabled{opacity:.55;cursor:default}
#kcGate .g-link{display:block;width:100%;background:none;border:0;color:var(--ivory);font:inherit;font-size:14px;min-height:44px;padding:0;margin-top:4px;cursor:pointer;text-align:center;text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:4px}
#kcGate .g-link + .g-link{margin-top:-4px}
#kcGate #gNoPw svg,#kcGate #gGo svg{width:20px;height:20px;margin-inline-end:8px;vertical-align:-4px}
#kcGate button:focus-visible,#kcGate a:focus-visible,#kcGate summary:focus-visible{outline:2px solid #fff;outline-offset:2px}
#kcGate .g-tick{display:flex;align-items:flex-start;gap:12px;min-height:24px;margin:6px 0 0;font-size:14px;line-height:1.4;color:var(--soft);cursor:pointer}
#kcGate .g-tick input[type=checkbox]{-webkit-appearance:none;appearance:none;flex:none;width:22px;height:22px;margin:-1px 0 0;padding:0;border:2px solid #8b8778;border-radius:7px;background:transparent;cursor:pointer}
#kcGate .g-tick input[type=checkbox]::after{content:none}
#kcGate .g-tick input[type=checkbox]:checked{border-color:var(--gold);background:var(--gold) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2314110a' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12.5 4.6 4.6L19 7.6'/%3E%3C/svg%3E") center/16px no-repeat}
#kcGate .g-err{color:#ffa6a3;font-size:14px;line-height:1.45;margin:12px 0 0}
#kcGate .g-err:empty{display:none}
#kcGate #gRecCode{font:600 18px/1.6 ui-monospace,Menlo,monospace;letter-spacing:1px;border:1px solid var(--rule);border-radius:12px;padding:12px;margin-bottom:6px;text-align:center;user-select:all;-webkit-user-select:all}
#kcGate .g-priv{font-size:12px;color:var(--soft);line-height:1.5;margin-top:8px;text-align:center}
#kcGate .g-priv p{margin:0;text-wrap:balance}
#kcGate .g-priv a{color:inherit}
#kcGate .g-priv summary{display:inline-block;padding:8px 0;cursor:pointer;list-style:none;text-decoration:underline;text-underline-offset:3px}
#kcGate .g-priv summary::-webkit-details-marker{display:none}
#kcGate .g-priv details p{text-align:start}
/* Japanese and Chinese: break the headline after the full stop, not inside a word */
#kcGate:lang(ja),#kcGate:lang(zh){word-break:keep-all;overflow-wrap:anywhere}
@media (hover:hover){#kcGate .g-fast button:not(.g-apple):hover{border-color:var(--ivory)}#kcGate .g-btn:hover:not(:disabled){background:#dab765}#kcGate #gSkip:hover{border-color:var(--ivory)}#kcGate .g-link:hover{text-decoration-color:currentColor}#kcGate .g-eye:hover{color:var(--ivory)}}
@media (min-height:760px){#kcGate .g-brand{width:56px;height:56px;margin-bottom:18px}#kcGate .g-sub{margin-bottom:28px}}
.kc-acc .bd{overflow:auto;padding:8px 16px 20px}
.kc-acc table{border-collapse:collapse;font-size:14px;width:100%}
.kc-acc th,.kc-acc td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:start;white-space:nowrap}
.kc-acc th{position:sticky;top:0;background:var(--panel,var(--bg))}
.kc-acc .row{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.kc-keys{margin:20px 0;max-width:460px}.kc-keys p{margin:2px 0 12px;font-size:14px;color:var(--muted)}
.kc-key{display:flex;align-items:center;gap:10px;min-height:52px;border-top:1px solid var(--line)}.kc-key svg{width:20px;height:20px;flex:none}.kc-key small{color:var(--muted);font-size:12px;margin-inline-start:auto}
.kc-keys #kcAddKey{margin-top:10px}.kc-key span small{display:block;margin:2px 0 0}.kc-keys .row{margin:12px 0 0}.kc-pw{max-width:460px;margin:0 0 20px;padding:16px;border:1px solid var(--line);border-radius:16px}.kc-pw[hidden]{display:none}.kc-pw label{display:block;margin:0 0 12px;font-size:14px}.kc-pw .field{display:block;width:100%;box-sizing:border-box;margin-top:6px;font-size:16px}.kc-pw .row{margin:0}.kc-pwerr{margin:0 0 12px;font-size:14px;color:var(--kd-bad,#e5484d)}.kc-pwerr:empty{display:none}
.kc-two b small{font-size:14px;font-weight:500;color:var(--muted);margin-inline-start:8px}.kc-two b small.on{color:var(--accent)}.kc-two ol{margin:8px 0 0;padding-inline-start:20px;font-size:14px;line-height:1.5}.kc-two li{margin:0 0 16px}
.kc-two form{display:flex;gap:8px;margin-top:8px}.kc-two form .field{flex:1 1 0;min-width:0;max-width:180px;font-size:18px;letter-spacing:.12em}
.kc-qr{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:10px}.kc-qr svg{width:168px;height:168px;border-radius:8px;flex:none}.kc-qr>div{flex:1 1 160px;display:grid;gap:8px;justify-items:start}.kc-qr a.btn{text-decoration:none}.kc-qr code{font-size:14px;line-height:1.6;word-spacing:.2em}
@media (hover:hover) and (pointer:fine){.kc-acc .kc-qr [data-open]{display:none}} /* on a computer the codes are on the phone */
.kc-paybadge{margin-inline-start:auto;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#cda650;color:#14110a;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.kc-sk{display:grid;gap:10px;padding:6px 0}
.kc-sk div{height:34px;border-radius:12px;background:linear-gradient(90deg,var(--raise2,rgba(127,127,127,.12)) 25%,rgba(127,127,127,.22) 50%,var(--raise2,rgba(127,127,127,.12)) 75%);background-size:300% 100%;animation:kcSk 1.3s ease-in-out infinite}
.kc-sk div:first-child{width:45%;height:26px}
@keyframes kcSk{from{background-position:100% 0}to{background-position:0 0}}
@media (prefers-reduced-motion:reduce){.kc-sk div{animation:none}}
`;
  document.head.appendChild(css);
  const SKEL = () => `<div class="kc-sk" role="status" aria-busy="true" aria-label="${esc(tr("Loading\u2026"))}">${"<div></div>".repeat(6)}</div>`;
  let gateEl = null;
  function skipGate() {
    try {
      localStorage.setItem("kc-gate-skipped", "1");
      localStorage.setItem("kc-welcomed", "1");
    } catch (_) {
    }
    if (gateEl) {
      gateEl.remove();
      gateEl = null;
    }
    const w = document.getElementById("welcome");
    if (w) w.classList.remove("show");
  }
  function fromLink() {
    let p;
    try {
      p = new URLSearchParams(location.search);
    } catch (_) {
      return;
    }
    const to = p.get("open"), ask = (p.get("ask") || "").slice(0, 500);
    if (to !== "cv" && to !== "chat" && !ask) return;
    skipGate();
    p.delete("open");
    p.delete("ask");
    const rest = p.toString();
    try {
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    } catch (_) {
    }
    loaded(() => setTimeout(() => {
      if (to === "cv" && window.kcResume) kcResume.open();
      const box = document.getElementById("input");
      if (ask && box && !box.value) {
        box.value = ask;
        box.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, 0));
  }
  function gate(explicit) {
    if (A && A.session) {
      if (gateEl) {
        gateEl.remove();
        gateEl = null;
      }
      return;
    }
    try {
      if (!explicit && localStorage.getItem("kc-gate-skipped") === "1") return;
    } catch (_) {
    }
    if (gateEl) return;
    gateEl = document.createElement("div");
    gateEl.id = "kcGate";
    gateEl.setAttribute("role", "dialog");
    gateEl.setAttribute("aria-modal", "true");
    gateEl.setAttribute("aria-labelledby", "gTitle");
    gateEl.innerHTML = `<div class="g-pic" aria-hidden="true"></div><div class="g-main">
    ${explicit ? `<button type="button" class="g-x" id="gX" aria-label="${esc(tr("Close"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>` : ""}
    <div class="g-lang" data-kclangslot data-noi18n>${window.kcI18n && kcI18n.button ? kcI18n.button() : ""}</div>
    <i class="g-brand" role="img" aria-label="KC"></i>
    <h1 id="gTitle"></h1>
    <p class="g-sub" id="gSub"></p>
    <div class="g-google" id="gGoogle"></div>
    <div class="g-fast">
      <button type="button" class="g-apple" id="gApple" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-3.9zM13.9 5.1c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>${tr("Continue with Apple")}</button>
      <button type="button" id="gGit" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.3-.2-4.6-1.1-4.6-5a4 4 0 0 1 1-2.7 3.7 3.7 0 0 1 .1-2.7s.9-.3 2.8 1.1a9.7 9.7 0 0 1 5.2 0c1.9-1.4 2.8-1.1 2.8-1.1.5 1.4.2 2.4.1 2.7a4 4 0 0 1 1 2.7c0 3.9-2.3 4.8-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.2 10.2 0 0 0 12 1.8z"/></svg><span></span></button>
      <button type="button" id="gFinger" hidden>${FINGER}<span>${tr("Fingerprint or face")}</span></button>
      <button type="button" id="gMail" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5"/></svg><span>${tr("Email me a code")}</span></button>
    </div>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false" novalidate>
      <div class="g-f"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="name@example.com" required></div>
      <div class="g-f" id="gCodeF" hidden><label for="gCode" id="gCodeL">${tr("Recovery code")}</label><input id="gCode" autocomplete="off" autocapitalize="characters"></div>
      <div class="g-f" id="gPwF"><label for="gPw" id="gPwL"></label><div class="g-in"><input id="gPw" type="password" required><button type="button" class="g-eye" id="gEye" aria-controls="gPw">${tr("Show")}</button></div></div>
      <div class="g-f" id="gTwoF" hidden><label for="gTwo">${tr("Code from your authenticator app")}</label><input id="gTwo" inputmode="numeric" autocomplete="one-time-code" maxlength="7" dir="ltr"></div>
      <label class="g-tick" id="gNewsF" hidden><input type="checkbox" class="tog" id="gNews"><span>${tr("Send me news and offers about KC by email. I can stop this at any time.")}</span></label>
      <label class="g-tick" id="gShortF" hidden><input type="checkbox" class="tog" id="gShort"><span>${tr("Shared computer: sign me out when I close this tab. My chats stay in this browser.")}</span></label>
      <div class="g-err" id="gErr" role="alert"></div>
      <button class="g-btn" id="gGo" type="submit"></button>
      <button type="button" class="g-link" id="gAgain" hidden>${tr("Send a new code")}</button>
      <button type="button" class="g-link" id="gNoPw" hidden></button>
    </form>
    <button type="button" id="gSkip">${tr("Try without an account")}</button>
    <button type="button" class="g-link" id="gSwap"></button>
    <button type="button" class="g-link" id="gForgot" hidden>${tr("Forgot password?")}</button>
    <div id="gRec" hidden><p class="g-sub">${tr("If you forget your password, this code lets you set a new one. It is shown only once. Write it down or screenshot it.")}</p>
      <div id="gRecCode"></div>
      <button type="button" class="g-btn" id="gRecOk">${tr("I've saved it")}</button></div>
    <div class="g-priv"><p>${tr("Your messages go to an AI company so it can write the answer.")}</p>
      <details><summary>${tr("What KC keeps about you")}</summary><p>${tr("KC keeps your email, name, country, language and plan so we can run your account and support you. Your password is stored only as a scrambled hash. Your chats are saved on your phone. Your messages go to an AI company so it can write the answer. You can delete your account any time in the menu, under Account.")} <a href="privacy.html" target="_blank" rel="noopener">${tr("Privacy Policy")}</a></p></details></div>
  </div>`;
    document.body.appendChild(gateEl);
    let pc = false;
    try {
      pc = !window.KCNative && matchMedia("(hover:hover) and (pointer:fine)").matches;
    } catch (_) {
    }
    let mode = "signup", goText = "", finger = false;
    const err = (t) => {
      q("#gErr", gateEl).textContent = t || "";
    };
    const show = (m) => {
      mode = m;
      err("");
      const T = {
        signup: ["Create your KC account", "Free. No card needed.", "Create account", "Already have an account? Sign in", "Make a password (8+ characters)"],
        login: ["Sign in to KC", "Use the email and password you made for KC.", "Sign in", "New to KC? Create an account", "Your password"],
        reset: ["Set a new password", WAYS.mail ? "Type the code from the email, or the recovery code you saved, and a new password." : "Type your email, the recovery code you saved, and a new password.", "Save new password", "Back to sign in", "New password (8+ characters)"],
        code: ["Sign in to KC", tr("We sent a code to {1}.", q("#gEmail", gateEl).value.trim()) + " " + tr("Look in the spam folder too."), "Sign in", "Back to sign in", "Your password"]
      }[m];
      q("#gTitle", gateEl).textContent = tr(T[0]);
      q("#gSub", gateEl).innerHTML = (m === "signup" ? `<span>${esc(tr("Ask in any language. Get the finished file."))}</span> ` : "") + `<span>${esc(tr(T[1]))}</span>`;
      goText = tr(T[2]);
      q("#gGo", gateEl).textContent = goText;
      q("#gSwap", gateEl).textContent = tr(T[3]);
      q("#gPwL", gateEl).textContent = tr(T[4]);
      q("#gPw", gateEl).autocomplete = m === "login" ? "current-password" : "new-password";
      const code = q("#gCode", gateEl), six = m === "code";
      q("#gCodeF", gateEl).hidden = m !== "reset" && !six;
      q("#gCodeL", gateEl).textContent = tr(six ? "6-digit code" : m === "reset" && WAYS.mail ? "Code from the email, or recovery code" : "Recovery code");
      code.value = "";
      code.inputMode = six ? "numeric" : "text";
      code.autocomplete = six || WAYS.mail ? "one-time-code" : "off";
      code.maxLength = six ? 7 : 40;
      q("#gAgain", gateEl).hidden = !six && !(m === "reset" && WAYS.mail);
      q("#gAgain", gateEl).textContent = tr(six ? "Send a new code" : "Email me a code");
      q("#gNewsF", gateEl).hidden = m !== "signup";
      q("#gShortF", gateEl).hidden = m === "signup" || m === "reset" || !pc;
      q("#gTwoF", gateEl).hidden = true;
      q("#gTwo", gateEl).value = "";
      q("#gForgot", gateEl).hidden = m !== "login";
      lockWay(m === "signup" && finger);
    };
    const lockWay = (on) => {
      finger = on;
      q("#gPwF", gateEl).hidden = on || mode === "code";
      q("#gMail", gateEl).hidden = !WAYS.mail || mode === "reset" || mode === "code";
      const b = q("#gNoPw", gateEl);
      b.hidden = mode !== "signup" || !PASS.ok;
      b.innerHTML = on ? esc(tr("Use a password instead")) : FINGER + "<span>" + esc(tr("No password: use my fingerprint or face")) + "</span>";
      q("#gGo", gateEl).innerHTML = (on ? FINGER : "") + "<span>" + esc(goText) + "</span>";
      q("#gFinger", gateEl).hidden = mode !== "login" || !PASS.ok;
      orLine();
    };
    PASS.ready.then(() => {
      if (gateEl) lockWay(finger);
    });
    q("#gNoPw", gateEl).onclick = () => {
      err("");
      lockWay(!finger);
    };
    q("#gFinger", gateEl).onclick = async () => {
      err("");
      try {
        done(await PASS.enter());
      } catch (e) {
        err(e.message);
      }
    };
    const eye = (on) => {
      q("#gPw", gateEl).type = on ? "text" : "password";
      q("#gEye", gateEl).textContent = tr(on ? "Hide" : "Show");
    };
    q("#gEye", gateEl).onclick = () => eye(q("#gPw", gateEl).type === "password");
    q("#gSwap", gateEl).onclick = () => show(mode === "signup" ? "login" : mode === "login" ? "signup" : "login");
    q("#gForgot", gateEl).onclick = () => show("reset");
    gateEl.redraw = () => lockWay(finger);
    const good = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q("#gEmail", gateEl).value.trim());
    const post = async (b, to) => {
      err("");
      if (!good()) {
        err(tr("Type your email first."));
        q("#gEmail", gateEl).focus();
        return;
      }
      b.disabled = true;
      try {
        await call("sendCode", { email: q("#gEmail", gateEl).value.trim() });
        if (!gateEl) return;
        if (to) show(to);
        else say(tr("We sent a code to {1}.", q("#gEmail", gateEl).value.trim()));
        q("#gCode", gateEl).focus();
      } catch (e) {
        err(e.message);
      }
      b.disabled = false;
    };
    q("#gMail", gateEl).onclick = () => post(q("#gMail", gateEl), "code");
    q("#gAgain", gateEl).onclick = () => post(q("#gAgain", gateEl));
    q("#gSkip", gateEl).onclick = () => {
      skipGate();
      if (!q("#cookieBanner:not(.hidden)")) say(tr("Using KC without an account. Sign in any time in the menu."));
    };
    const x = q("#gX", gateEl);
    if (x) x.onclick = skipGate;
    q("#gForm", gateEl).addEventListener("submit", async () => {
      const email = q("#gEmail", gateEl).value.trim(), pw = q("#gPw", gateEl).value;
      err("");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(tr("Type a valid email."));
      const own = mode === "signup" && finger;
      if (mode === "code" && !/^\s*\d{3}\s?\d{3}\s*$/.test(q("#gCode", gateEl).value)) return err(tr("Type the 6 digits from the email."));
      if (!own && mode !== "code" && pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      const go = q("#gGo", gateEl);
      try {
        go.disabled = true;
        const base = Object.assign({ email, password: own ? PASS.word() : pw }, context());
        const key = own ? await PASS.make(email) : null;
        const j = mode === "signup" ? await call("signup", base) : mode === "login" ? await call("login", Object.assign(base, { code2: q("#gTwo", gateEl).value })) : mode === "code" ? await call("verifyCode", Object.assign(context(), { email, code: q("#gCode", gateEl).value, code2: q("#gTwo", gateEl).value })) : await call("resetPassword", Object.assign(base, { code: q("#gCode", gateEl).value, code2: q("#gTwo", gateEl).value }));
        if (key) {
          await call("passAdd", Object.assign({ session: j.session }, key));
          PASS.here(true);
        }
        q("#gPw", gateEl).value = "";
        eye(false);
        if (j.recovery) {
          q("#gTitle", gateEl).textContent = tr("Save your recovery code");
          q("#gSub", gateEl).hidden = q("#gSkip", gateEl).hidden = q("#gForm", gateEl).hidden = q("#gSwap", gateEl).hidden = q("#gForgot", gateEl).hidden = q(".g-fast", gateEl).hidden = q("#gGoogle", gateEl).hidden = q("#gOr", gateEl).hidden = true;
          j.short = asked().short;
          q("#gRecCode", gateEl).textContent = j.recovery;
          q("#gRec", gateEl).hidden = false;
          q("#gRecOk", gateEl).onclick = () => done(j);
        } else done(j);
      } catch (e) {
        const two = q("#gTwoF", gateEl), first = e.need === "code2" && two.hidden;
        if (first) two.hidden = false;
        else err(e.message);
        if (!two.hidden) {
          const f = q("#gTwo", gateEl);
          f.value = "";
          f.focus();
          two.scrollIntoView({ block: "nearest" });
        }
      } finally {
        if (go) go.disabled = false;
      }
    });
    show(explicit ? "login" : "signup");
    try {
      if (matchMedia("(hover:hover) and (pointer:fine)").matches) q("#gEmail", gateEl).focus({ preventScroll: true });
    } catch (_) {
    }
    socialButtons();
  }
  function orLine() {
    if (!gateEl) return;
    const n = [...gateEl.querySelectorAll(".g-fast > button")].filter((b) => !b.hidden).length;
    gateEl.classList.toggle("g-more", !(q("#gOr", gateEl).hidden = !n && !q("#gGoogle > *", gateEl)));
    q("#gGit span", gateEl).textContent = n > 1 ? "GitHub" : tr("Continue with GitHub");
  }
  const FINGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5.2 8.2A8 8 0 0 1 18.5 7.3M4 12.5a8 8 0 0 1 .2-1.7M20 12a21 21 0 0 1-.8 5.7M8 19.6A13 13 0 0 0 9 14v-1.7a3 3 0 0 1 6 0c0 3.2-.5 6-1.6 8.5M12 12.5c0 3.5-.6 6.3-1.8 8.5M6 16.5c.2-1.2.3-2.4.3-4.2A5.7 5.7 0 0 1 12 6.6a5.7 5.7 0 0 1 5.7 5.7c0 2.7-.2 5-.8 7"/></svg>';
  const PASS = (() => {
    const b64 = (b) => {
      let t = "";
      new Uint8Array(b).forEach((c) => t += String.fromCharCode(c));
      return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    };
    const bytes = (t) => new TextEncoder().encode(t);
    const said = (e) => new Error(e && (e.name === "NotAllowedError" || e.name === "AbortError") ? tr("That was cancelled, or KC isn't linked to this phone's lock yet. Sign in once another way, then add it in the menu, Account.") : e && e.message || String(e));
    const kind = () => {
      const u = navigator.userAgent;
      return /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /CrOS/.test(u) ? "Chromebook" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "Linux";
    };
    const P = {
      ok: false,
      has() {
        try {
          return localStorage.getItem("kc-passkey") === "1";
        } catch (_) {
          return false;
        }
      },
      here(on) {
        try {
          on ? localStorage.setItem("kc-passkey", "1") : localStorage.removeItem("kc-passkey");
        } catch (_) {
        }
      },
      word: () => b64(crypto.getRandomValues(new Uint8Array(24))),
      /* nobody ever sees or types this one */
      async make(email) {
        const ask = (await call("passStart")).challenge;
        let c;
        try {
          c = await navigator.credentials.create({ publicKey: {
            challenge: bytes(ask),
            rp: { name: "KC", id: location.hostname },
            user: { id: new Uint8Array(await crypto.subtle.digest("SHA-256", bytes("kc:" + email.toLowerCase()))), name: email, displayName: email },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "required", requireResidentKey: true, userVerification: "required" },
            timeout: 9e4,
            attestation: "none"
          } });
        } catch (e) {
          throw e && e.name === "NotAllowedError" ? new Error(tr("That was cancelled. Nothing was changed.")) : said(e);
        }
        const r = c.response, key = r.getPublicKey && r.getPublicKey();
        if (!key) throw new Error(tr("This browser can't use the phone's lock. Make a password instead."));
        return { id: c.id, key: b64(key), alg: r.getPublicKeyAlgorithm(), auth: b64(r.getAuthenticatorData()), client: b64(r.clientDataJSON), device: kind() };
      },
      async sign() {
        const ask = (await call("passStart")).challenge;
        let c;
        try {
          c = await navigator.credentials.get({ publicKey: { challenge: bytes(ask), rpId: location.hostname, userVerification: "required", timeout: 9e4 } });
        } catch (e) {
          throw said(e);
        }
        return { id: c.id, client: b64(c.response.clientDataJSON), auth: b64(c.response.authenticatorData), sig: b64(c.response.signature) };
      },
      async enter() {
        const j = await call("passIn", Object.assign(await P.sign(), context()));
        P.here(true);
        return j;
      }
    };
    P.ready = (async () => {
      try {
        P.ok = !window.KCNative && !!window.PublicKeyCredential && !!crypto.subtle && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      } catch (_) {
      }
    })();
    return P;
  })();
  const WAYS = (() => {
    let v = {};
    try {
      v = JSON.parse(localStorage.getItem("kc-logins") || "{}") || {};
    } catch (_) {
    }
    return v;
  })();
  let askedWays = false;
  function askWays() {
    if (askedWays) return;
    askedWays = true;
    fetch(CFG.url + "/").then((r) => r.json()).then((j) => {
      if (!j.logins) return;
      const was = JSON.stringify(WAYS), now = JSON.stringify(j.logins);
      if (was === now) return;
      Object.assign(WAYS, j.logins);
      try {
        localStorage.setItem("kc-logins", now);
      } catch (_) {
      }
      if (gateEl) socialButtons();
    }).catch(() => {
      askedWays = false;
    });
  }
  async function toGitHub() {
    const mine = PASS.word(), h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mine:" + mine)))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
    try {
      localStorage.setItem("kc-mine", mine);
      if (asked().short) sessionStorage.setItem("kc-short", "1");
    } catch (_) {
    }
    location.href = CFG.url + "/auth/github?o=" + encodeURIComponent(location.origin) + "&h=" + h;
  }
  function backFrom() {
    const m = /^#(kcin|kcmade)=([\w]+)$/.exec(location.hash);
    if (!m) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (_) {
    }
    if (m[1] === "kcmade") {
      loaded(() => {
        say(tr(m[2] === "github" ? "The GitHub button is on. Everyone sees it now." : "GitHub didn't make it. Nothing was changed. Try again."));
        if (A && A.owner) openOwner("app/logins");
      });
      return;
    }
    let mine = "";
    try {
      mine = localStorage.getItem("kc-mine") || "";
      localStorage.removeItem("kc-mine");
    } catch (_) {
    }
    gate(true);
    if (!gateEl) return;
    try {
      if (sessionStorage.getItem("kc-short")) {
        q("#gShort", gateEl).checked = true;
        sessionStorage.removeItem("kc-short");
      }
    } catch (_) {
    }
    const tell = (t) => {
      if (gateEl) {
        gateEl.classList.remove("g-wait");
        q("#gTitle", gateEl).textContent = tr("Sign in to KC");
        q("#gErr", gateEl).textContent = t;
      }
    };
    const why = { no: "GitHub sign-in was cancelled.", off: "GitHub sign-in is off right now. Use your email and password.", mail: "GitHub didn't share an email you have confirmed there. Confirm one at GitHub, or use email and password here." }[m[2]];
    if (why) return tell(tr(why));
    gateEl.classList.add("g-wait");
    q("#gTitle", gateEl).textContent = tr("Signing you in\u2026");
    call("ticket", Object.assign({ ticket: m[2], mine }, context())).then(done, (e) => tell(e.message));
  }
  function socialButtons() {
    if (window.KCNative) return;
    askWays();
    if (gateEl.redraw) gateEl.redraw();
    const google_id = CFG.clientId || WAYS.google || "";
    const git = q("#gGit", gateEl);
    git.hidden = !WAYS.github;
    git.onclick = toGitHub;
    orLine();
    const shown = orLine;
    const run = async (kind, data) => {
      const el = gateEl && q("#gErr", gateEl);
      if (el) el.textContent = "";
      try {
        done(await call(kind, Object.assign(data, context())));
      } catch (e) {
        if (el) el.textContent = e.message;
      }
    };
    const load2 = (src, then) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => {
        try {
          if (gateEl) then();
        } catch (_) {
        }
      };
      document.head.appendChild(s);
    };
    if (google_id && !q("#gGoogle > *", gateEl) && !/FBAN|FBAV|Instagram|BytedanceWebview|musical_ly|TikTok|Snapchat|Line\/|; wv\)/i.test(navigator.userAgent)) {
      const draw = () => {
        const box = q("#gGoogle", gateEl);
        google.accounts.id.initialize({ client_id: google_id, callback: (r) => run("google", { idToken: r.credential }) });
        google.accounts.id.renderButton(box, { theme: "outline", size: "large", shape: "rectangular", text: "continue_with", logo_alignment: "center", width: Math.min(400, Math.round(box.parentNode.getBoundingClientRect().width)), locale: document.documentElement.lang || "en" });
        shown();
      };
      if (window.google && google.accounts) draw();
      else load2("https://accounts.google.com/gsi/client", draw);
    }
    if (CFG.appleId && q("#gApple", gateEl).hidden) load2("https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js", () => {
      AppleID.auth.init({ clientId: CFG.appleId, scope: "name email", redirectURI: location.origin + location.pathname.replace(/[^/]*$/, ""), usePopup: true });
      const b = q("#gApple", gateEl);
      b.hidden = false;
      shown();
      b.onclick = async () => {
        let r;
        try {
          r = await AppleID.auth.signIn();
        } catch (_) {
          return;
        }
        const n = r.user && r.user.name;
        run("apple", { idToken: r.authorization.id_token, name: n ? [n.firstName, n.lastName].filter(Boolean).join(" ") : "" });
      };
    });
  }
  function done(j) {
    const short = j.short || asked().short;
    A = { session: j.session, email: j.email, name: j.name || "", owner: !!j.owner, ping: Date.now() };
    if (short) A.short = true;
    try {
      localStorage.removeItem("kc-gate-skipped");
      localStorage.setItem("kc-welcomed", "1");
    } catch (_) {
    }
    const w = document.getElementById("welcome");
    if (w) w.classList.remove("show");
    save(A);
    gate();
    nav();
    say(j.nopw ? tr("Your email is confirmed. The password from before was removed for your safety. Set a new one in Account.") : tr("Signed in as {1}", j.email));
    if (wantOwner) {
      const w2 = wantOwner;
      wantOwner = "";
      openOwner(w2);
    }
  }
  function sheetEl(id, title) {
    let s = q("#" + id);
    if (s) return s;
    s = document.createElement("div");
    s.className = "sheet kc-acc";
    s.id = id;
    s.setAttribute("data-size", "full");
    s.innerHTML = `<div class="card"><div class="hd"><b>${esc(title)}</b><button class="iconbtn" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"></div></div>`;
    s.addEventListener("click", (e) => {
      if (e.target === s || e.target.closest("[data-close]")) s.classList.remove("show");
    });
    document.body.appendChild(s);
    return s;
  }
  function left() {
    window.dispatchEvent(new Event("kc-signed-out"));
  }
  function openEarn() {
    const old = document.querySelector('script[src^="legacy/"]') ? "legacy/" : "";
    (window.kcEarn ? Promise.resolve() : loadScript(old + "earn.js?v=3")).then(() => kcEarn.open()).catch((e) => {
      try {
        toast(e.message);
      } catch (_) {
      }
    });
  }
  async function quiet(gone) {
    try {
      const reg = await navigator.serviceWorker.getRegistration(), sub = reg && reg.pushManager && await reg.pushManager.getSubscription();
      if (!sub) return;
      if (!gone) await Promise.race([call("pushUnregister", { session: A.session, token: sub.endpoint }), new Promise((r) => setTimeout(r, 1500))]);
      await sub.unsubscribe();
    } catch (_) {
    }
  }
  function openAccount() {
    if (!A || !A.session) {
      gate(true);
      return;
    }
    const s = sheetEl("kcAccount", tr("Account"));
    const plan = window.kcPlan && !window.KCNative, pro = plan && kcPlan.pro() && !kcPlan.inTrial();
    q(".bd", s).innerHTML = `<div class="kd-scene kd-w-blue"><div class="kc-who"><b data-noi18n>${esc(A.name || A.email.split("@")[0])}</b><span data-noi18n>${esc(A.email)}</span></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>
    <div class="row">${plan ? `<button class="btn ${pro ? "ghost" : ""}" data-a="plans"${boss() ? " data-noi18n" : ""}>${boss() ? "Your plan: no limits" : pro ? tr("You have KC Pro") : tr("Get KC Pro")}</button>` : ""}<button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button></div>
    <form class="kc-pw" hidden><label>${tr("Your current password")}<input class="field" name="old" type="password" autocomplete="current-password"></label><label>${tr("New password (8+ characters)")}<input class="field" name="nw" type="password" autocomplete="new-password"></label><p class="kc-pwerr" role="alert"></p><div class="row"><button type="submit" class="btn">${tr("Save new password")}</button><button type="button" class="btn ghost" data-a="pwno">${tr("Cancel")}</button></div></form>
    <div id="kcKeys"></div><div id="kcTwo"></div><div id="kcDevs"></div><div id="kcNews"></div>
    <div class="kc-keys"><b>${tr("Delete my account")}</b><p>${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p><div class="kc-del"><button type="button" class="btn danger" data-a="del">${tr("Delete my account")}</button></div></div>`;
    passRows(q("#kcKeys", s));
    twoRows(q("#kcTwo", s));
    devRows(q("#kcDevs", s));
    newsRow(q("#kcNews", s));
    if (A.owner) {
      const own = document.createElement("div"), b = document.createElement("button");
      own.className = "row";
      own.id = "ownerRow";
      own.setAttribute("data-noi18n", "");
      b.type = "button";
      b.className = "btn";
      b.textContent = "Open the owner panel";
      b.onclick = () => {
        s.classList.remove("show");
        openOwner();
      };
      own.append(b);
      q(".kd-scene", s).after(own);
    }
    const f = q(".kc-pw", s), bad = (t) => {
      q(".kc-pwerr", f).textContent = t;
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      bad("");
      if (f.nw.value.length < 8) return bad(tr("Use at least 8 characters for your password."));
      const b = q("[type=submit]", f);
      b.disabled = true;
      try {
        const j = await call("changePassword", { session: A.session, old: f.old.value, password: f.nw.value, short: !!A.short });
        if (j.session) {
          A.session = j.session;
          save(A);
        }
        f.reset();
        f.hidden = true;
        say(tr("Password changed. Your other devices are signed out."));
        devRows(q("#kcDevs", s));
      } catch (err) {
        bad(err.message);
      }
      b.disabled = false;
    };
    q(".bd", s).onclick = async (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      const a = b.dataset.a;
      if (a === "plans") {
        s.classList.remove("show");
        kcPlan.open();
      }
      if (a === "pw" || a === "pwno") {
        f.hidden = a === "pwno" || !f.hidden;
        bad("");
        if (!f.hidden) f.old.focus();
      }
      if (a === "out") {
        await quiet();
        save(null);
        A = null;
        left();
        s.classList.remove("show");
        nav();
        gate();
      }
      if (a === "del" || a === "delno") {
        const w = q(".kc-del", s);
        w.innerHTML = a === "delno" ? `<button type="button" class="btn danger" data-a="del">${tr("Delete my account")}</button>` : `<p role="alert">${tr("Delete your KC account? This cannot be undone.")}${document.documentElement.classList.contains("kc-store") ? " " + tr("A subscription bought through Apple or Google keeps charging until you cancel it in your phone's subscription settings.") : ""}</p><div class="row"><button type="button" class="btn danger" data-a="delyes">${tr("Yes, delete it")}</button><button type="button" class="btn ghost" data-a="delno">${tr("Keep it")}</button></div>`;
        const n = q("[data-a=delno]", w);
        if (n) n.focus();
      }
      if (a === "delyes") {
        b.disabled = true;
        try {
          await call("deleteAccount", { session: A.session });
          quiet(true);
          save(null);
          A = null;
          left();
          s.classList.remove("show");
          nav();
          gate();
          say(tr("Your account is deleted"));
        } catch (err) {
          say(err.message);
          b.disabled = false;
        }
      }
    };
    s.classList.add("show");
  }
  async function passRows(box) {
    await PASS.ready;
    const draw = (keys) => {
      if (!box.isConnected || !PASS.ok && !keys.length) return;
      box.innerHTML = `<div class="kc-keys"><b>${tr("Fingerprint or face")}</b><p>${tr("Sign in without a password. Your fingerprint and face never leave this phone.")}</p>${keys.map((k) => `<div class="kc-key" data-k="${esc(k.id)}">${FINGER}<span data-noi18n>${esc(k.device || "KC")}</span><small>${esc(new Date(k.used_at || k.created_at).toLocaleDateString())}</small><button type="button" class="btn ghost">${tr("Remove")}</button></div>`).join("")}${PASS.ok && !(keys.length && PASS.has()) ? `<button type="button" class="btn" id="kcAddKey">${tr("Add this device")}</button>` : ""}</div>`;
      const add = q("#kcAddKey", box);
      if (add) add.onclick = async () => {
        add.disabled = true;
        try {
          const key = await PASS.make(A.email);
          await call("passAdd", Object.assign({ session: A.session }, key));
          PASS.here(true);
          say(tr("Done. Next time you can sign in with it."));
          await list();
        } catch (e) {
          say(e.message);
        }
        add.disabled = false;
      };
      box.querySelectorAll(".kc-key").forEach((r) => {
        q("button", r).onclick = async () => {
          r.remove();
          PASS.here(false);
          try {
            await call("passDrop", { session: A.session, id: r.dataset.k });
            say(tr("Removed"));
          } catch (e) {
            say(e.message);
          }
          await list();
        };
      });
    };
    const list = async () => {
      try {
        draw((await call("passList", { session: A.session })).keys || []);
      } catch (_) {
        draw([]);
      }
    };
    draw([]);
    await list();
  }
  async function devRows(box) {
    let sure = false;
    const list = async () => {
      let j;
      try {
        j = await call("devices", { session: A.session });
      } catch (_) {
        return;
      }
      if (!box.isConnected || !j.rows) return;
      draw(j);
    };
    const land = (c) => {
      try {
        return c ? new Intl.DisplayNames([document.documentElement.lang || "en"], { type: "region" }).of(c) : "";
      } catch (_) {
        return c || "";
      }
    }, day = (t) => new Date(t).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long" });
    const draw = (j) => {
      const others = j.rows.filter((r) => r.id !== j.here);
      box.innerHTML = `<div class="kc-keys"><b>${tr("Where you are signed in")}</b><p>${tr("Something you don't know? Sign it out and change your password.")}</p>${j.rows.map((r) => `<div class="kc-key" data-d="${esc(r.id)}"><span><span data-noi18n>${esc(r.name || "KC")}</span><small>${r.id === j.here ? tr("This device") : tr("Last here on {1}", day(r.last))}${r.country ? ", " + esc(land(r.country)) : ""}</small></span>${r.id === j.here ? "" : `<button type="button" class="btn ghost" style="margin-inline-start:auto">${tr("Sign out")}</button>`}</div>`).join("")}
      ${others.length ? `<div class="row">${sure ? `<button type="button" class="btn danger" data-all>${tr("Yes, sign out everywhere else")}</button><button type="button" class="btn ghost" data-no>${tr("Cancel")}</button>` : `<button type="button" class="btn ghost" data-ask>${tr("Sign out everywhere else")}</button>`}</div>` : ""}
      ${WAYS.mail && j.proved === false ? `<div class="kc-prove"><p style="margin-top:14px">${tr("Your email is not confirmed yet. Confirm it, so you can always get back in.")}</p><div class="row"><button type="button" class="btn ghost" data-prove>${tr("Email me a code")}</button></div></div>` : ""}</div>`;
      box.querySelectorAll("[data-d] button").forEach((b) => {
        b.onclick = async () => {
          b.disabled = true;
          try {
            await call("devices", { session: A.session, end: b.closest("[data-d]").dataset.d });
            say(tr("Signed out there."));
          } catch (e) {
            say(e.message);
          }
          await list();
        };
      });
      const on = (s, f) => {
        const b = q(s, box);
        if (b) b.onclick = () => f(b);
      };
      on("[data-ask]", () => {
        sure = true;
        draw(j);
      });
      on("[data-no]", () => {
        sure = false;
        draw(j);
      });
      on("[data-all]", async (b) => {
        b.disabled = true;
        try {
          const r = await call("devices", { session: A.session, all: true, dev: device(), short: !!A.short });
          A.session = r.session;
          save(A);
          sure = false;
          say(tr("Signed out everywhere else."));
        } catch (e) {
          say(e.message);
        }
        await list();
      });
      on("[data-prove]", async (b) => {
        b.disabled = true;
        try {
          await call("sendCode", { email: A.email });
        } catch (e) {
          say(e.message);
          b.disabled = false;
          return;
        }
        if (!box.isConnected) return;
        const w = q(".kc-prove", box);
        w.innerHTML = `<p style="margin-top:14px">${esc(tr("We sent a code to {1}.", A.email))}</p><form class="row"><input class="field" inputmode="numeric" autocomplete="one-time-code" maxlength="7" dir="ltr" placeholder="123456" aria-label="${esc(tr("6-digit code"))}" style="max-width:150px"><button type="submit" class="btn">${tr("Confirm")}</button></form>`;
        const f = q("form", w);
        q("input", f).focus();
        f.onsubmit = async (e) => {
          e.preventDefault();
          try {
            await call("confirmMail", { session: A.session, code: q("input", f).value });
            say(tr("Your email is confirmed."));
            await list();
          } catch (x) {
            say(x.message);
          }
        };
      });
    };
    await list();
  }
  async function newsRow(box) {
    let on;
    try {
      const j = await call("news", { session: A.session });
      on = j.yes === true;
    } catch (_) {
      return;
    }
    const draw = () => {
      if (!box.isConnected) return;
      box.innerHTML = `<div class="kc-keys kc-two"><b>${tr("News by email")} <small class="${on ? "on" : ""}">${on ? tr("On") : tr("Off")}</small></b><p>${tr("Send me news and offers about KC by email. I can stop this at any time.")}</p><button type="button" class="btn ghost">${on ? tr("Turn off") : tr("Turn on")}</button></div>`;
      const b = q("button", box);
      b.onclick = async () => {
        b.disabled = true;
        try {
          on = (await call("news", { session: A.session, yes: !on })).yes;
          draw();
        } catch (e) {
          say(e.message);
          b.disabled = false;
        }
      };
    };
    draw();
  }
  async function twoRows(box) {
    let on = false;
    const ask = (a, o) => call(a, Object.assign({ session: A.session }, o || {}));
    try {
      const j = await ask("twoStep");
      if (!j.can) return;
      on = j.on;
    } catch (_) {
      return;
    }
    const T = (b) => `<div class="kc-keys kc-two"><b>${tr("Two-step sign-in")} <small class="${on ? "on" : ""}">${on ? tr("On") : tr("Off")}</small></b>${b}</div>`;
    const six = (go) => `<form><input class="field" inputmode="numeric" autocomplete="one-time-code" maxlength="7" dir="ltr" placeholder="123456" aria-label="${esc(tr("Code from your authenticator app"))}"><button type="submit" class="btn">${go}</button></form>`;
    const send = (a, done2) => {
      q("form", box).onsubmit = async (e) => {
        e.preventDefault();
        const f = q("input", box), b = q("form button", box);
        if (!f.value.trim()) return f.focus();
        b.disabled = true;
        try {
          on = (await ask(a, { code2: f.value })).on;
          draw();
          say(done2);
        } catch (err) {
          say(err.message);
          b.disabled = false;
          f.value = "";
          f.focus();
        }
      };
    };
    function draw() {
      if (!box.isConnected) return;
      box.innerHTML = T(`<p>${on ? tr("Signing in with your password also asks for a code from your authenticator app. Lost that phone? Forgot password and your recovery code let you back in.") : tr("After your password, KC also asks for a code from an app on your phone. Someone who steals your password still can't get in.")}</p><button type="button" class="btn ghost">${on ? tr("Turn off") : tr("Turn on")}</button>`);
      q("button", box).onclick = on ? off : start2;
    }
    function off() {
      box.innerHTML = T(`<p>${tr("Type the 6 digits your authenticator app shows now.")}</p>${six(tr("Turn off"))}`);
      send("twoOff", tr("Two-step sign-in is off."));
      q("input", box).focus();
    }
    async function start2() {
      const b = q("button", box);
      b.disabled = true;
      let j;
      try {
        const qr = window.kcQR ? 0 : loadScript("legacy/kc-qr.js?v=1").catch(() => {
        });
        j = await ask("twoStart");
        await qr;
      } catch (e) {
        say(e.message);
        b.disabled = false;
        return;
      }
      const pic = window.kcQR ? kcQR(j.link) : "";
      box.innerHTML = T(`<ol><li>${tr("Open an authenticator app. Any free one works.")}</li><li>${tr("Add KC to it: scan this picture, or copy the key.")}<div class="kc-qr">${pic}<div><code data-noi18n>${esc(j.key.replace(/(.{4})(?=.)/g, "$1 "))}</code><button type="button" class="btn ghost" data-copy>${tr("Copy key")}</button><a class="btn ghost" data-open href="${esc(j.link)}">${tr("Open the app")}</a></div></div></li><li>${tr("Type the 6 digits the app shows.")}${six(tr("Turn on"))}</li></ol>`);
      const svg = q("svg", box);
      if (svg) svg.setAttribute("aria-label", tr("Add KC to it: scan this picture, or copy the key."));
      q("[data-copy]", box).onclick = async () => {
        try {
          await navigator.clipboard.writeText(j.key);
          say(tr("Copied"));
        } catch (_) {
          const g = getSelection(), rg = document.createRange();
          rg.selectNodeContents(q("code", box));
          g.removeAllRanges();
          g.addRange(rg);
        }
      };
      send("twoOn", tr("Two-step sign-in is on."));
    }
    draw();
  }
  let wantOwner = "";
  async function openOwner(where) {
    if (!A || !A.session) {
      wantOwner = where || "home";
      gate(true);
      return;
    }
    if (!A.owner) {
      say("Only the owner can open this.");
      return;
    }
    try {
      if (!window.kcOwner || !kcOwner.open) await loadScript("legacy/kc-owner.js?v=2");
      await kcOwner.open({
        sheet: sheetEl,
        wait: SKEL,
        call,
        session: () => A && A.session,
        user: () => A || {},
        say,
        badge: payWatch,
        server: CFG.url,
        lock: { ready: () => PASS.ready, get ok() {
          return PASS.ok;
        }, sign: PASS.sign },
        account: openAccount,
        earn: openEarn,
        plans: () => window.kcPlan && kcPlan.open(),
        github: gitMake,
        logins: (j) => {
          WAYS.github = j.github;
          WAYS.google = j.google;
          WAYS.mail = !!j.mail;
          try {
            localStorage.setItem("kc-logins", JSON.stringify({ google: j.google, github: j.github, mail: !!j.mail }));
          } catch (_) {
          }
        }
      }, where);
    } catch (e) {
      say(e.message);
    }
  }
  function gitMake(state) {
    const f = document.createElement("form"), i = document.createElement("input"), at = location.origin + location.pathname.replace(/[^/]*$/, "");
    f.method = "post";
    f.action = "https://github.com/settings/apps/new?state=" + encodeURIComponent(state);
    i.type = "hidden";
    i.name = "manifest";
    i.value = JSON.stringify({ name: "KC AI chat app", url: at, description: "Sign in to KC with GitHub. KC reads your confirmed email and your name, nothing else.", hook_attributes: { url: CFG.url + "/auth/github/hook", active: false }, redirect_url: CFG.url + "/auth/github/made", callback_urls: [CFG.url + "/auth/github/done"], public: true, default_permissions: { emails: "read" }, default_events: [] });
    f.append(i);
    document.body.append(f);
    f.submit();
  }
  async function payWatch() {
    if (!(A && A.owner && A.session) || document.hidden) return;
    payLast = Date.now();
    try {
      const j = await call("pendingPayments", { session: A.session, status: "pending" }), b = q("#ownerNav");
      let d = b && q(".kc-paybadge", b);
      if (b && j.pending) {
        if (!d) {
          d = document.createElement("span");
          d.className = "kc-paybadge";
          b.appendChild(d);
        }
        d.textContent = j.pending > 99 ? "99+" : String(j.pending);
      } else if (d) d.remove();
      let seen = [];
      try {
        seen = JSON.parse(localStorage.getItem("kc-pay-seen") || "[]");
      } catch (_) {
      }
      if (j.claims.some((c) => !seen.includes(c.id))) {
        say("A customer says they paid. Check it in the owner panel.");
        try {
          localStorage.setItem("kc-pay-seen", JSON.stringify(j.claims.map((c) => c.id).slice(0, 200)));
        } catch (_) {
        }
      }
    } catch (_) {
    }
  }
  function navBtn(id, label, icon, fn) {
    let b = q("#" + id);
    if (b) return b;
    b = document.createElement("button");
    b.className = "navitem";
    b.id = id;
    b.type = "button";
    b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${esc(label)}`;
    const after = q("#plansNav") || q("#earnNav") || q("#agentNav");
    if (after && after.parentNode) after.parentNode.insertBefore(b, after.nextSibling);
    b.onclick = () => {
      fn();
      try {
        if (typeof closeSide === "function") closeSide();
      } catch (e) {
      }
    };
    return b;
  }
  function boss() {
    return !!(A && A.owner && A.session);
  }
  function nav() {
    const acc = navBtn("accountNav", tr("Account"), '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', openAccount);
    acc.hidden = false;
    acc.lastChild.textContent = A ? tr("Account") : tr("Sign in");
    if (boss()) navBtn("ownerNav", "Owner panel", '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>', () => openOwner()).setAttribute("data-noi18n", "");
    else {
      const own = q("#ownerNav"), p = q("#kcPanel");
      if (own) own.remove();
      if (p) p.remove();
    }
    try {
      window.updateUsageHint();
    } catch (_) {
    }
    if (boss() && !payTimer) {
      payTimer = setInterval(payWatch, 30 * 60 * 1e3);
      setTimeout(payWatch, 4e3);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() - payLast > 5 * 60 * 1e3) payWatch();
      });
    }
  }
  let payTimer = 0, payLast = 0;
  const loaded = (f) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f);
    else setTimeout(f, 0);
  };
  function start() {
    nav();
    if (A && A.session && Date.now() - (A.ping || 0) > 6 * 36e5) {
      call("ping", Object.assign({ session: A.session }, context())).then((j) => {
        A.owner = !!j.owner;
        A.ping = Date.now();
        save(A);
        nav();
        if (j.revoked && window.kcPlan && kcPlan.drop) kcPlan.drop();
      }).catch(() => {
      });
    }
  }
  function ownerLink() {
    const m = /^#owner(?:\/([\w/]*))?$/.exec(location.hash);
    if (!m) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (_) {
    }
    openOwner(m[1]);
  }
  backFrom();
  fromLink();
  gate(/^#owner/.test(location.hash));
  loaded(start);
  loaded(ownerLink);
  addEventListener("hashchange", ownerLink);
  window.kcAccount = { on: true, sheet: sheetEl, user: () => A, boss, pass: () => boss() ? A.session : void 0, open: openAccount, owner: openOwner, context, finish: done };
})();
