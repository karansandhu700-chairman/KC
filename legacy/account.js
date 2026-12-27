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
      throw Object.assign(new Error(j.error || tr("Something went wrong")), { need: j.need, left: j.left });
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
/* The sign-in screen. Behind: an evening sky (a morning one in light mode) with soap bubbles, kc-sky.js. In front: one line about KC,
   two buttons, and a sheet that grows out of the button that was pressed. The colours are here, so the screen is right before any
   picture arrives. Everything that moves is off for people who asked for less motion. */
#kcGate{--ink:#14110a;--gold:#cda650;--text:#f1ebdd;--soft:#d3bfb4;--rule:rgba(255,236,224,.24);--field:rgba(255,240,232,.1);--track:rgba(255,240,232,.1);--pill:rgba(255,240,232,.2);--mid:#a4543c;--sheet:#43201c;--sheet2:linear-gradient(180deg,#43201c 0%,#33161c 42%,#1d0e16 100%);--over:#fff;--over2:rgba(255,255,255,.82);--b1:#fbf7ee;--b1t:#7a1f1c;--b2:rgba(20,10,14,.62);--b2l:rgba(255,255,255,.2);--foot:#d8cfc8;
  --sky:linear-gradient(180deg,#4d7fcf 0%,#8b7fa8 8%,#c9622f 19%,#c9441c 33%,#a32a21 47%,#641331 62%,#260a1b 78%,#07060a 100%);
  position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;color-scheme:dark;background:#07060a;color:var(--text);overflow:hidden;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;text-align:start}
html[data-light] #kcGate{--text:#14110a;--soft:#5d574c;--rule:#dccfc6;--field:#fff;--track:#f4e4da;--pill:#fff;--mid:#eba98e;--sheet:#fff1e8;--sheet2:linear-gradient(180deg,#fff1e8 0%,#fff 46%);--over:#2a0d12;--over2:#43212a;--b1:#1a0f14;--b1t:#fff;--b2:rgba(255,255,255,.72);--b2l:rgba(60,20,30,.16);--foot:#4b3038;
  --sky:linear-gradient(180deg,#8fc3ff 0%,#cfdcf6 9%,#ffdcb4 20%,#ffc18f 34%,#ffab90 48%,#f8b3c0 63%,#f6dbe9 80%,#fff 100%);color-scheme:light;background:#fff}
#kcGate [hidden]{display:none!important}
#kcGate .g-sky,#kcGate .g-sky canvas{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%}
#kcGate .g-sky{background:var(--sky)}#kcGate .g-cv{touch-action:manipulation}#kcGate .g-soft{pointer-events:none}
#kcGate .g-home{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;gap:8px;box-sizing:border-box;padding:max(64px,calc(env(safe-area-inset-top) + 56px)) 24px max(16px,env(safe-area-inset-bottom));overflow:auto;pointer-events:none;color:var(--over);text-align:center}
#kcGate .g-home button,#kcGate .g-home a{pointer-events:auto}
#kcGate .g-brand{display:block;flex:none;width:52px;height:52px;margin:0 auto 12px;background:url(kc-mark-192.png) center/contain no-repeat}
#kcGate .g-hero{flex:none;margin:0;max-width:16em;font:700 clamp(28px,8.6vw,38px)/1.12 var(--kc-display,system-ui);letter-spacing:-.03em;color:inherit;text-wrap:balance}
#kcGate .g-hero em{display:block;font-style:normal}#kcGate .g-hero b{display:block;font-weight:700}
#kcGate .g-hero.g-it em{font:italic 400 1.08em/1.1 "Iowan Old Style","Palatino Linotype",Palatino,ui-serif,Georgia,serif;letter-spacing:-.02em}
[dir=rtl] #kcGate .g-hero,#kcGate .g-hero:not(.g-it){letter-spacing:0;line-height:1.25}
@media (max-width:759px){#kcGate .g-hero.g-long{font-size:clamp(22px,6.7vw,31px)}}
:lang(ja) #kcGate .g-word{font-size:11.5px;letter-spacing:-.02em}:lang(ja) #kcGate :is(.g-hero,h1#gTitle){word-break:auto-phrase;line-break:strict;letter-spacing:0}:lang(ja) #kcGate .g-hero{font-size:clamp(24px,7vw,32px)}:lang(ja) #kcGate h1#gTitle{font-size:23px}
#kcGate .g-mid{flex:1 1 auto;min-height:104px;display:grid;place-items:center}
#kcGate .g-word{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;font-size:13px;font-weight:700;line-height:1.1;color:#fff;background:radial-gradient(circle at 50% 35%,rgba(120,20,50,.35),rgba(50,8,28,.72));box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55),inset 0 0 18px rgba(255,190,210,.35)}
html[data-light] #kcGate .g-word{color:#5a1428;background:radial-gradient(circle at 50% 35%,rgba(255,255,255,.75),rgba(255,226,230,.7));box-shadow:inset 0 0 0 1.5px #fff,inset 0 0 18px rgba(230,90,130,.35)}
#kcGate .g-word span{grid-area:1/1;display:block;width:76px;hyphens:auto}
#kcGate .g-acts{flex:none;width:100%;max-width:400px;display:grid;gap:10px}
#kcGate .g-acts button{min-height:52px;border-radius:999px;border:0;font:inherit;font-size:17px;font-weight:600;padding:0 16px;cursor:pointer}
#kcGate #gIn{background:var(--b1);color:var(--b1t)}
#kcGate #gUp{background:var(--b2);color:var(--over);box-shadow:inset 0 0 0 1px var(--b2l)}
#kcGate #gSkip{min-height:44px;background:none;color:var(--over);font-size:16px;text-decoration:underline;text-decoration-color:var(--over2);text-underline-offset:4px;text-decoration-thickness:1px}
html[data-light] #kcGate #gSkip{color:var(--ink)}
#kcGate .g-legal{margin:0;font-size:12px;line-height:1.5;color:var(--foot);text-wrap:balance}#kcGate .g-legal a{color:inherit;display:inline-block;padding:4px 2px}
#kcGate .g-top{position:absolute;z-index:3;top:max(8px,env(safe-area-inset-top));left:8px;right:8px;display:flex;align-items:center;gap:8px;height:44px;pointer-events:none}#kcGate .g-top>*{pointer-events:auto}
#kcGate .g-lang{margin-inline-end:auto}#kcGate .g-lang .kc-langbtn{border:0;background:rgba(15,10,14,.42);color:#fff;font-size:14px;font-weight:600;padding:6px 14px}
html[data-light] #kcGate .g-lang .kc-langbtn{background:rgba(255,255,255,.72);color:#14110a}
/* first visit on a phone: the blurred sky, a glow and a handle to pull up */
#kcGate .g-lift{position:absolute;z-index:2;left:0;right:0;bottom:0;height:min(46vh,340px);border:0;padding:0;background:radial-gradient(120% 62% at 50% 100%,#2f6bff 0%,#1f4fe0 34%,rgba(31,79,224,.35) 62%,rgba(31,79,224,0) 78%);color:#fff;font:inherit;font-size:14px;cursor:grab;touch-action:none;opacity:calc(1 - var(--p,0))}
#kcGate .g-lift span{position:absolute;left:0;right:0;bottom:max(64px,calc(env(safe-area-inset-bottom) + 58px))}
#kcGate .g-lift i{position:absolute;left:50%;bottom:max(98px,calc(env(safe-area-inset-bottom) + 92px));width:44px;height:44px;margin-left:-22px;border-radius:50%;background:#fff;color:#1f4fe0;display:grid;place-items:center;box-shadow:0 0 0 10px rgba(255,255,255,.12)}
#kcGate .g-lift svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#kcGate .g-knob{position:absolute;z-index:2;left:50%;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;pointer-events:none;opacity:0}
#kcGate[data-intro] .g-home>:not(.g-acts),#kcGate[data-intro] .g-acts>:not(#gSkip){visibility:hidden}#kcGate[data-intro] #gSkip{position:relative;z-index:4;color:#fff}#kcGate[data-intro] .g-home{z-index:4;overflow:hidden}
#kcGate[data-intro] .g-legal{display:none}
#kcGate[data-intro] .g-soft{opacity:calc(.12 + .88*var(--p,0))}
/* the sheet */
#kcGate .g-main{position:absolute;z-index:5;left:0;right:0;bottom:var(--kb,0px);max-height:calc(100% - var(--kb,0px) - max(56px,env(safe-area-inset-top) + 48px));box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:10px 20px max(20px,env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:var(--sheet2);color:var(--text)}
#kcGate:not([data-step=sheet]) .g-main{visibility:hidden}
#kcGate[data-step=sheet] .g-home{visibility:hidden;opacity:0}#kcGate[data-step=sheet] .g-top{z-index:3}
#kcGate .g-ghost{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;pointer-events:none}
#kcGate .g-in2{max-width:400px;margin:0 auto}
#kcGate .g-bar{position:sticky;top:-10px;z-index:2;display:flex;align-items:center;justify-content:space-between;height:52px;margin:-10px -20px 0;padding:0 12px;background:var(--sheet)}
#kcGate .g-bar::before{content:"";position:absolute;left:50%;top:8px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:var(--rule)}
#kcGate .g-bar button{width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;padding:10px;cursor:pointer}#kcGate .g-bar svg{width:24px;height:24px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}[dir=rtl] #kcGate #gBack svg{transform:scaleX(-1)}
#kcGate h1#gTitle{font:700 28px/1.1 var(--kc-display,system-ui);letter-spacing:-.03em;margin:4px 0 0;text-align:center;text-wrap:balance;outline:none}#kcGate h1#gTitle:not([hidden]){margin-bottom:18px}[dir=rtl] #kcGate h1#gTitle{letter-spacing:0}
#kcGate:lang(am) h1,#kcGate:lang(bn) h1,#kcGate:lang(gu) h1,#kcGate:lang(hi) h1,#kcGate:lang(hy) h1,#kcGate:lang(ja) h1,#kcGate:lang(ka) h1,#kcGate:lang(km) h1,#kcGate:lang(kn) h1,#kcGate:lang(ko) h1,#kcGate:lang(lo) h1,#kcGate:lang(ml) h1,#kcGate:lang(mr) h1,#kcGate:lang(my) h1,#kcGate:lang(ne) h1,#kcGate:lang(pa) h1,#kcGate:lang(si) h1,#kcGate:lang(ta) h1,#kcGate:lang(te) h1,#kcGate:lang(th) h1,#kcGate:lang(zh) h1{letter-spacing:0!important}
#kcGate:lang(bn) h1,#kcGate:lang(gu) h1,#kcGate:lang(hi) h1,#kcGate:lang(km) h1,#kcGate:lang(kn) h1,#kcGate:lang(lo) h1,#kcGate:lang(ml) h1,#kcGate:lang(mr) h1,#kcGate:lang(my) h1,#kcGate:lang(ne) h1,#kcGate:lang(pa) h1,#kcGate:lang(si) h1,#kcGate:lang(ta) h1,#kcGate:lang(te) h1,#kcGate:lang(th) h1{line-height:1.3!important}
#kcGate .g-sub{color:var(--soft);margin:-10px 0 18px;font-size:15px;line-height:1.45;text-align:center;text-wrap:balance}#kcGate .g-sub:empty{display:none}
#kcGate .g-google{display:flex;justify-content:center;min-height:44px;margin-bottom:12px;color-scheme:light}#kcGate .g-google:empty{display:none}
#kcGate .g-apple svg{width:20px;height:20px;margin-top:-2px;fill:currentColor;stroke:none}
/* the other quick ways in: side by side when there are two, under each other when the words need the room */
#kcGate .g-fast{display:grid;grid-template-columns:repeat(auto-fit,minmax(156px,1fr));gap:10px;margin:0 0 12px}
#kcGate .g-fast:not(:has(>:not([hidden]))){display:none}
#kcGate .g-fast button{display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;min-height:48px;margin:0;padding:6px 14px;border:1px solid var(--rule);border-radius:999px;background:var(--field);color:var(--text);font:inherit;font-size:16px;line-height:1.2;font-weight:600;cursor:pointer}
#kcGate .g-fast button.g-apple{border:0;background:#fff;color:#000}html[data-light] #kcGate .g-fast button.g-apple{background:#000;color:#fff}
#kcGate .g-fast svg{flex:none;width:20px;height:20px}
#kcGate button:active{opacity:.82}
#kcGate.g-wait .g-in2>:not(#gTitle){visibility:hidden}
#kcGate .g-or{display:flex;align-items:center;gap:12px;color:var(--soft);font-size:14px;margin:4px 0 12px}
#kcGate .g-or::before,#kcGate .g-or::after{content:"";flex:1;height:1px;background:var(--rule)}
/* email or phone: the chosen one stretches across to its new place */
#kcGate .g-kind{position:relative;display:grid;grid-template-columns:1fr 1fr;height:44px;margin:0 0 14px;padding:4px;box-sizing:border-box;border-radius:999px;background:var(--track)}
#kcGate .g-kind button{position:relative;z-index:1;border:0;background:none;border-radius:999px;color:var(--soft);font:inherit;font-size:15px;font-weight:600;padding:0 8px;cursor:pointer}
#kcGate .g-kind button::before{content:"";position:absolute;left:0;right:0;top:-6px;bottom:-6px}
#kcGate .g-kind button[aria-selected=true]{color:var(--text)}
#kcGate .g-kind i{pointer-events:none;position:absolute;top:4px;right:4px;bottom:4px;left:4px;border-radius:999px;background:var(--sheet);-webkit-clip-path:inset(0 50% 0 0 round 999px);clip-path:inset(0 50% 0 0 round 999px);background:var(--pill)}
#kcGate .g-f{margin-bottom:12px}
#kcGate .g-f>label{display:block;font-size:14px;font-weight:500;line-height:1.35;margin:0 0 6px}
#kcGate .g-in{position:relative}
#kcGate .g-in2 input:not(.kcd-in){display:block;width:100%;box-sizing:border-box;height:50px;font:inherit;font-size:16px;padding:0 16px;border:1px solid var(--rule);border-radius:14px;background:var(--field);color:inherit;-webkit-appearance:none;appearance:none}
#kcGate input::placeholder{color:var(--soft);opacity:.85}
#kcGate .g-in2 input:not(.kcd-in):focus{outline:2px solid var(--text);outline-offset:-1px;border-color:var(--text)}
#kcGate .g-in #gPw{padding-inline-end:92px}
#kcGate .g-eye{position:absolute;top:3px;bottom:3px;right:4px;min-width:64px;border:0;border-radius:12px;background:none;color:var(--soft);font-family:inherit;font-size:14px;font-weight:600;padding:0 12px;cursor:pointer}
[dir=rtl] #kcGate .g-eye{right:auto;left:4px}
#kcGate .g-tel{display:flex;direction:ltr;border:1px solid var(--rule);border-radius:14px;background:var(--field)}#kcGate .g-tel:focus-within{outline:2px solid var(--text);outline-offset:-1px;border-color:var(--text)}
#kcGate .g-land{position:relative;flex:none;display:flex;align-items:center;gap:6px;margin:5px 0 5px 5px;padding:0 10px 0 12px;border-radius:10px;background:var(--rule);font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}
#kcGate .g-land svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.7}
#kcGate .g-land select{position:absolute;top:-5px;left:0;width:100%;height:calc(100% + 10px);opacity:0;font-size:16px;cursor:pointer}#kcGate .g-land:focus-within{outline:2px solid var(--text);outline-offset:1px}
#kcGate .g-in2 .g-tel input:not(.kcd-in){flex:1;min-width:0;border:0;background:none;padding-inline:12px;letter-spacing:.02em}#kcGate .g-in2 .g-tel input:not(.kcd-in):focus{outline:0}
#kcGate .g-btn{display:block;width:100%;min-height:52px;border-radius:999px;border:0;background:var(--gold);color:var(--ink);font:inherit;font-size:17px;font-weight:600;padding:0 16px;cursor:pointer;margin-top:16px}
#kcGate .g-btn:disabled{opacity:.55;cursor:default}
#kcGate .g-link{display:block;width:100%;background:none;border:0;color:var(--text);font:inherit;font-size:15px;min-height:44px;padding:0;margin-top:4px;cursor:pointer;text-align:center;text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:4px}
#kcGate .g-link + .g-link{margin-top:-4px}
#kcGate #gNoPw svg,#kcGate #gGo svg{width:20px;height:20px;margin-inline-end:8px;vertical-align:-4px}
#kcGate button:focus-visible,#kcGate a:focus-visible,#kcGate summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}
/* where should the code go */
#kcGate .g-ways{display:grid;gap:10px}
#kcGate .g-ways button{display:grid;grid-template-columns:44px 1fr 20px;align-items:center;gap:14px;min-height:76px;padding:12px 16px 12px 14px;border:1px solid var(--rule);border-radius:20px;background:var(--field);color:var(--text);font:inherit;text-align:start;cursor:pointer}
#kcGate .g-ways i{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--gold);color:var(--ink)}#kcGate .g-ways button:last-child:not(:first-child) i{background:none;color:var(--text);box-shadow:inset 0 0 0 1px var(--rule)}
#kcGate .g-ways b{display:block;font-size:17px;font-weight:600;line-height:1.25}#kcGate .g-ways small{display:block;margin-top:2px;font-size:14px;line-height:1.35;color:var(--soft)}
#kcGate .g-ways svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}[dir=rtl] #kcGate .g-ways button>svg{transform:scaleX(-1)}
#kcGate .g-tick{display:flex;align-items:flex-start;gap:12px;min-height:24px;margin:8px 0 0;font-size:14px;line-height:1.4;color:var(--soft);cursor:pointer}
#kcGate .g-in2 .g-tick input[type=checkbox]{-webkit-appearance:none;appearance:none;flex:none;width:22px;height:22px;margin:-1px 0 0;padding:0;border:2px solid var(--soft);border-radius:7px;background:transparent;cursor:pointer}
#kcGate .g-tick input[type=checkbox]::after{content:none}
#kcGate .g-in2 .g-tick input[type=checkbox]:checked{border-color:var(--gold);background:var(--gold) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2314110a' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12.5 4.6 4.6L19 7.6'/%3E%3C/svg%3E") center/16px no-repeat}
#kcGate .g-err{color:#ffa6a3;font-size:14px;line-height:1.45;margin:12px 0 0}html[data-light] #kcGate .g-err{color:#b3262b}
#kcGate .g-err:empty{display:none}
#kcGate .kcd h2{outline:none}
#kcGate #gRecCode{font:600 18px/1.6 ui-monospace,Menlo,monospace;letter-spacing:1px;border:1px solid var(--rule);border-radius:14px;padding:12px;margin-bottom:6px;text-align:center;user-select:all;-webkit-user-select:all}
#kcGate .g-priv{font-size:12px;color:var(--soft);line-height:1.5;margin-top:8px;text-align:center}
#kcGate .g-priv p{margin:0;text-wrap:balance}
#kcGate .g-priv a{color:inherit}
#kcGate .g-priv summary{display:inline-block;padding:8px 0;cursor:pointer;list-style:none;text-decoration:underline;text-underline-offset:3px}
#kcGate .g-priv summary::-webkit-details-marker{display:none}
#kcGate .g-priv details p{text-align:start}
/* Japanese and Chinese: break the headline after the full stop, not inside a word */
#kcGate:lang(ja),#kcGate:lang(zh){word-break:keep-all;overflow-wrap:anywhere}
@media (hover:hover){#kcGate .g-fast button:not(.g-apple):hover,#kcGate .g-ways button:hover{border-color:var(--text)}#kcGate .g-btn:hover:not(:disabled){background:#dab765}#kcGate .g-link:hover{text-decoration-color:currentColor}#kcGate .g-eye:hover{color:var(--text)}}
@media (max-height:640px){#kcGate .g-home{padding-top:max(52px,calc(env(safe-area-inset-top) + 44px))}#kcGate .g-brand{width:40px;height:40px;margin-bottom:6px}#kcGate .g-hero{font-size:26px}}
@media (max-height:460px){#kcGate .g-mid{display:none}#kcGate .g-home{gap:16px;justify-content:center}}
@media (min-width:760px) and (min-height:560px){#kcGate .g-home{padding-top:9vh;padding-bottom:max(24px,5vh)}#kcGate .g-hero{font-size:clamp(40px,5.2vw,64px);line-height:1.04}#kcGate .g-brand{width:64px;height:64px;margin-bottom:18px}#kcGate .g-word{width:104px;height:104px;font-size:15px}
  #kcGate .g-main{left:50%;right:auto;bottom:auto;top:50%;width:468px;max-height:calc(100% - 48px);margin-left:-234px;transform:translateY(-50%);border-radius:28px;padding:10px 34px 28px}#kcGate .g-bar{margin-inline:-34px}#kcGate .g-bar::before{display:none}}
@media (prefers-reduced-motion:no-preference){#kcGate .g-home{transition:opacity .22s,visibility 0s}#kcGate[data-step=sheet] .g-home{transition:opacity .22s,visibility 0s .22s}
  #kcGate[data-rise] .g-hero,#kcGate[data-rise] .g-brand,#kcGate[data-rise] .g-acts,#kcGate[data-rise] .g-legal,#kcGate[data-rise] .g-word{animation:gRise .6s cubic-bezier(.22,1,.36,1) .45s both}@keyframes gRise{from{opacity:0;transform:translateY(14px)}}#kcGate .g-lift i{animation:gLift 1.9s cubic-bezier(.4,0,.3,1) infinite}@keyframes gLift{0%,60%,100%{transform:none}30%{transform:translateY(-12px)}}#kcGate[data-pull] .g-lift i{animation:none}}
.kc-acc .bd{overflow:auto;padding:8px 16px 20px}
.kc-acc table{border-collapse:collapse;font-size:14px;width:100%}
.kc-acc th,.kc-acc td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:start;white-space:nowrap}
.kc-acc th{position:sticky;top:0;background:var(--panel,var(--bg))}
.kc-acc .row{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.kc-keys{margin:20px 0;max-width:460px}.kc-keys p{margin:2px 0 12px;font-size:14px;color:var(--muted)}
.kc-key{display:flex;align-items:center;gap:10px;min-height:52px;border-top:1px solid var(--line)}.kc-key svg{width:20px;height:20px;flex:none}.kc-key small{color:var(--muted);font-size:12px;margin-inline-start:auto}
.kc-keys #kcAddKey{margin-top:10px}.kc-key span small{display:block;margin:2px 0 0}.kc-keys .row{margin:12px 0 0}.kc-pw{max-width:460px;margin:0 0 20px;padding:16px;border:1px solid var(--line);border-radius:16px}.kc-pw[hidden]{display:none}.kc-pw label{display:block;margin:0 0 12px;font-size:14px}.kc-pw .field{display:block;width:100%;box-sizing:border-box;margin-top:6px;font-size:16px}.kc-pw .row{margin:0}.kc-pwerr{margin:0 0 12px;font-size:14px;color:var(--kd-bad,#e5484d)}.kc-pwerr:empty{display:none}
.kc-lock{display:inline-flex;align-items:center;gap:12px;min-height:52px;margin-top:4px;padding:5px 20px 5px 6px;border:1px solid var(--kd-rule);border-radius:14px;background:var(--kd-raise);color:var(--kd-text);font:inherit;font-weight:500;cursor:pointer}[dir=rtl] .kc-lock{padding:5px 6px 5px 20px}.kc-lock i{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:var(--kd-rule);color:var(--kd-text)}.kc-lock[data-on="1"] i{background:var(--kd-gold,#cda650);color:#14110a}.kc-lock svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;overflow:visible}.kc-lock .s{transform:translate(0,-3px) rotate(-16deg);transform-origin:8px 11px}.kc-lock[data-on="1"] .s{transform:none}.kc-lock:disabled{opacity:.5}
@media (prefers-reduced-motion:no-preference){.kc-lock.go[data-on="1"] .s{animation:kcShut .5s .12s cubic-bezier(.3,1.5,.5,1) backwards}.kc-lock.go[data-on=""] .s{animation:kcShut .4s .12s cubic-bezier(.3,1.3,.5,1) reverse backwards}@keyframes kcShut{0%{transform:translate(0,-3px) rotate(-16deg)}100%{transform:none}}}
.kc-two b small{font-size:14px;font-weight:500;color:var(--muted);margin-inline-start:8px}.kc-two b small.on{color:var(--accent)}.kc-two ol{margin:8px 0 0;padding-inline-start:20px;font-size:14px;line-height:1.5}.kc-two li{margin:0 0 16px}
.kc-six{margin:14px 0 0}.kc-acc .kcd,.kc-acc .kcd-box,.kc-acc .kcd-row{margin-inline:0}.kc-acc .kcd{max-width:344px}
.kc-acc .g-tel{display:flex;max-width:420px;border:1px solid var(--line);border-radius:14px;background:var(--panel2,transparent)}.kc-acc .g-tel:focus-within{outline:2px solid var(--accent);outline-offset:-1px}
.kc-acc .g-land{position:relative;flex:none;display:flex;align-items:center;gap:6px;margin:5px 0 5px 5px;padding:0 10px 0 12px;border-radius:10px;background:var(--line);font-weight:600}.kc-acc .g-land svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;opacity:.7}.kc-acc .g-land select{position:absolute;top:-5px;left:0;width:100%;height:calc(100% + 10px);opacity:0;font-size:16px;cursor:pointer}
.kc-acc .g-tel input{flex:1;min-width:0;height:48px;padding:0 12px;border:0;background:none;color:inherit;font:inherit;font-size:16px;outline:0}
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
  function dropGate() {
    if (!gateEl) return;
    const g = gateEl;
    gateEl = null;
    if (g.end) g.end();
    g.remove();
  }
  function skipGate() {
    try {
      localStorage.setItem("kc-gate-skipped", "1");
      localStorage.setItem("kc-welcomed", "1");
    } catch (_) {
    }
    dropGate();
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
  const ICO = { back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', up: '<path d="m6 13 6-6 6 6M6 19l6-6 6 6"/>', next: '<path d="m9 6 6 6-6 6"/>', phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.6 18.2h2.8"/>', mail: '<path d="M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5"/>' };
  const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  const calm = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches || !!window.KC_BATTERY;
    } catch (_) {
      return false;
    }
  };
  const PEND = { get() {
    try {
      const v = JSON.parse(sessionStorage.getItem("kc-code") || "null");
      return v && Date.now() - v.at < 6e5 ? v : null;
    } catch (_) {
      return null;
    }
  }, set(v) {
    try {
      v ? sessionStorage.setItem("kc-code", JSON.stringify(v)) : sessionStorage.removeItem("kc-code");
    } catch (_) {
    }
  } };
  const smsTo = (id) => (WAYS.sms || []).some((c) => String(id).startsWith("+" + c)), byPhone = () => !!(WAYS.telegram || (WAYS.sms || []).length);
  const codeFile = () => window.kcCode ? Promise.resolve() : new Promise((ok, no) => loaded(() => loadScript("legacy/kc-code.js?v=1").then(ok, no)));
  const TEL = (id) => `<div class="g-tel" dir="ltr"><span class="g-land"><span class="g-flag" aria-hidden="true"></span><span class="g-dial">+</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select aria-label="${esc(tr("Country"))}"></select></span><input id="${id}" type="tel" inputmode="tel" autocomplete="tel" placeholder="${esc(tr("Phone number"))}"></div>`;
  async function telField(box, ready) {
    await codeFile();
    const s = q("select", box), f = q("input", box);
    if (!s || s.options.length) return;
    let names = null;
    try {
      names = new Intl.DisplayNames([document.documentElement.lang || "en"], { type: "region" });
    } catch (_) {
    }
    const L = kcCode.lands.map((l) => {
      let n = l.id;
      try {
        n = names ? names.of(l.id) : l.id;
      } catch (_) {
      }
      return [n, l];
    }).sort((a, b) => a[0].localeCompare(b[0]));
    s.innerHTML = L.map(([n, l]) => `<option value="${l.id}">${esc(n)} +${l.dial}</option>`).join("");
    let own = "";
    try {
      own = localStorage.getItem("kc-land") || WAYS.here || (navigator.language || "").split("-")[1] || "";
    } catch (_) {
    }
    own = own.toUpperCase();
    s.value = kcCode.lands.some((l) => l.id === own) ? own : "US";
    const paint = () => {
      const l = kcCode.lands.find((x) => x.id === s.value);
      q(".g-flag", box).textContent = kcCode.flag(l.id);
      q(".g-dial", box).textContent = "+" + l.dial;
    };
    s.onchange = () => {
      paint();
      f.focus();
    };
    f.addEventListener("change", () => {
      if (!/^\s*(\+|00)/.test(f.value)) return;
      const t = kcCode.tel(s.value, f.value);
      if (t && t.id) {
        s.value = t.land;
        f.value = t.rest;
        paint();
      }
    });
    paint();
    if (ready) ready();
  }
  const telOf = (box) => {
    if (!window.kcCode) return "";
    const t = kcCode.tel(q("select", box).value, q("input", box).value);
    if (t && t.id) try {
      localStorage.setItem("kc-land", t.land);
    } catch (_) {
    }
    return t && t.id || "";
  };
  function gate(explicit) {
    if (A && A.session) {
      dropGate();
      return;
    }
    try {
      if (!explicit && localStorage.getItem("kc-gate-skipped") === "1") return;
    } catch (_) {
    }
    if (gateEl) {
      if (explicit) gateEl.toLogin();
      return;
    }
    const G = gateEl = document.createElement("div"), el = (s) => q(s, G);
    G.id = "kcGate";
    G.setAttribute("role", "dialog");
    G.setAttribute("aria-modal", "true");
    G.tabIndex = -1;
    const said = tr("Ask in any language. Get the finished file."), cut = /^(.+?[.。।!?۔։።។။…])\s*(\S.*)$/.exec(said) || [0, said, ""];
    const thin = /^[\u0000-\u024f\u1e00-\u1eff\u2000-\u206f\u0370-\u03ff\u0400-\u04ff]+$/.test(cut[1]), big = (thin ? " g-it" : "") + (said.replace(/\p{M}/gu, "").length > (thin ? 50 : 40) ? " g-long" : "");
    G.innerHTML = `<div class="g-sky" aria-hidden="true"></div>
  <div class="g-top"><div class="g-lang" data-kclangslot data-noi18n>${window.kcI18n && kcI18n.button ? kcI18n.button() : ""}</div><div class="g-light" data-kclight="60" style="margin-inline-start:auto"></div></div>
  <div class="g-home">
    <i class="g-brand" role="img" aria-label="KC"></i>
    <h2 class="g-hero${big}" id="gHero"><em>${esc(cut[1])}</em> <b>${esc(cut[2])}</b></h2>
    <div class="g-mid"><div class="g-word" aria-hidden="true"><span></span></div></div>
    <div class="g-acts"><button type="button" id="gIn">${tr("Sign in")}</button><button type="button" id="gUp">${tr("Create account")}</button><button type="button" id="gSkip">${tr("Try without an account")}</button></div>
    <p class="g-legal">${tr("Your messages go to an AI company so it can write the answer.")} <a href="terms.html" target="_blank" rel="noopener">${tr("Terms of Service")}</a> <a href="privacy.html" target="_blank" rel="noopener">${tr("Privacy Policy")}</a></p>
  </div>
  <section class="g-main"><div class="g-in2">
    <div class="g-bar"><button type="button" id="gBack" aria-label="${esc(tr("Back"))}">${ico("back")}</button>${explicit ? `<button type="button" id="gX" aria-label="${esc(tr("Close"))}">${ico("x")}</button>` : ""}</div>
    <h1 id="gTitle" tabindex="-1"></h1>
    <p class="g-sub" id="gSub"></p>
    <div class="g-google" id="gGoogle"></div>
    <div class="g-fast">
      <button type="button" class="g-apple" id="gApple" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-3.9zM13.9 5.1c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>${tr("Continue with Apple")}</button>
      <button type="button" id="gGit" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.4-2.3-.2-4.6-1.1-4.6-5a4 4 0 0 1 1-2.7 3.7 3.7 0 0 1 .1-2.7s.9-.3 2.8 1.1a9.7 9.7 0 0 1 5.2 0c1.9-1.4 2.8-1.1 2.8-1.1.5 1.4.2 2.4.1 2.7a4 4 0 0 1 1 2.7c0 3.9-2.3 4.8-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.2 10.2 0 0 0 12 1.8z"/></svg><span></span></button>
      <button type="button" id="gFinger" hidden>${FINGER}<span>${tr("Fingerprint or face")}</span></button>
      <button type="button" id="gMail" hidden></button>
    </div>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false" novalidate>
      <div class="g-kind" id="gKind" role="tablist" hidden><i aria-hidden="true"></i><button type="button" role="tab" data-kind="mail" id="gByMail">${tr("Email")}</button><button type="button" role="tab" data-kind="phone" id="gByPhone">${tr("Phone")}</button></div>
      <div class="g-f" id="gEmailF"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="name@example.com" required></div>
      <div class="g-f" id="gTelF" hidden><label for="gTel">${tr("Your phone number")}</label>${TEL("gTel")}</div>
      <div class="g-f" id="gCodeF" hidden><label for="gOld">${tr("Recovery code")}</label><input id="gOld" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>
      <div class="g-f" id="gPwF"><label for="gPw" id="gPwL"></label><div class="g-in"><input id="gPw" type="password" required><button type="button" class="g-eye" id="gEye" aria-controls="gPw">${tr("Show")}</button></div></div>
      <label class="g-tick" id="gNewsF" hidden><input type="checkbox" class="tog" id="gNews"><span>${tr("Send me news and offers about KC by email. I can stop this at any time.")}</span></label>
      <label class="g-tick" id="gShortF" hidden><input type="checkbox" class="tog" id="gShort"><span>${tr("Shared computer: sign me out when I close this tab. My chats stay in this browser.")}</span></label>
      <div class="g-err" id="gErr" role="alert"></div>
      <button class="g-btn" id="gGo" type="submit"></button>
      <button type="button" class="g-link" id="gSms" hidden>${tr("Send it as a text message instead")}</button>
      <button type="button" class="g-link" id="gNoPw" hidden></button>
    </form>
    <div class="g-ways" id="gWays" hidden></div>
    <div id="gSix" hidden></div>
    <button type="button" class="g-link" id="gUseOld" hidden>${tr("Use my recovery code")}</button>
    <button type="button" class="g-link" id="gForgot" hidden>${tr("Forgot password?")}</button>
    <button type="button" class="g-link" id="gSwap"></button>
    <div id="gRec" hidden><p class="g-sub">${tr("If you forget your password, this code lets you set a new one. It is shown only once. Write it down or screenshot it.")}</p>
      <div id="gRecCode"></div>
      <button type="button" class="g-btn" id="gRecOk">${tr("I've saved it")}</button></div>
    <div class="g-priv" id="gPriv"><details><summary>${tr("What KC keeps about you")}</summary><p>${tr("KC keeps your email, name, country, language and plan so we can run your account and support you. Your password is stored only as a scrambled hash. Your chats are saved on your phone. Your messages go to an AI company so it can write the answer. You can delete your account any time in the menu, under Account.")} <a href="privacy.html" target="_blank" rel="noopener">${tr("Privacy Policy")}</a></p></details></div>
  </div></section>`;
    document.body.appendChild(G);
    let pc = false, wide = false;
    try {
      pc = !window.KCNative && matchMedia("(hover:hover) and (pointer:fine)").matches;
      wide = matchMedia("(min-width:760px)").matches;
    } catch (_) {
    }
    let mode = "signup", kind = "mail", why = "in", got = "", goText = "", finger = false, trail = [], box = null, sky = null;
    const err = (t) => {
      el("#gErr").textContent = t || "";
    }, hide = (s, on) => {
      el(s).hidden = !!on;
    };
    const TITLE = {
      signup: ["Create your KC account", "Create account", "Already have an account? Sign in", "Make a password (8+ characters)"],
      login: ["Sign in to KC", "Sign in", "New to KC? Create an account", "Your password"],
      ask: ["Where should we send your code?", "", "Back to sign in", ""],
      who: ["Get a code", "Send the code", "Back to sign in", ""],
      code: ["", "", "Back to sign in", ""],
      two: ["", "", "Back to sign in", ""],
      reset: ["Set a new password", "Save new password", "Back to sign in", "New password (8+ characters)"]
    };
    const show = (m, back2) => {
      if (!back2 && m !== mode && G.dataset.step === "sheet") trail.push(mode);
      mode = m;
      err("");
      const T = TITLE[m], id = m === "signup" || m === "login" || m === "who" || m === "reset" && !got, six2 = m === "code" || m === "two";
      if (box) {
        box.end();
        box = null;
        el("#gSix").innerHTML = "";
      }
      el("#gTitle").textContent = T[0] ? tr(T[0]) : "";
      goText = T[1] ? tr(T[1]) : "";
      el("#gGo").textContent = goText;
      el("#gSwap").textContent = tr(T[2]);
      el("#gPwL").textContent = T[3] ? tr(T[3]) : "";
      el("#gSub").textContent = m === "signup" ? tr("Free. No card needed.") : m === "login" && kind === "mail" ? tr("Use the email and password you made for KC.") : m === "reset" && !got ? tr("Type your email or phone, the recovery code you saved, and a new password.") : m === "who" && kind === "phone" ? WAYS.telegram ? tr("The code comes in Telegram and costs nothing.") : tr("We text you a 6-digit code.") : m === "who" ? tr("We email you a 6-digit code.") : "";
      el("#gPw").autocomplete = m === "login" ? "current-password" : "new-password";
      hide("#gTitle", six2);
      hide("#gForm", six2 || m === "ask");
      hide("#gWays", m !== "ask");
      hide("#gSix", !six2);
      hide("#gCodeF", m !== "reset" || !!got);
      hide("#gNewsF", m !== "signup" || kind === "phone");
      hide("#gShortF", m !== "login" || !pc);
      hide("#gForgot", m !== "login");
      hide("#gUseOld", !(m === "ask" || m === "who" && why === "forgot"));
      hide("#gSwap", m === "ask" || m === "who" || six2);
      hide("#gPriv", m !== "signup" && m !== "login");
      hide("#gGoogle", m !== "signup" && m !== "login");
      el("#gBack").style.visibility = explicit && !trail.length ? "hidden" : "";
      which(kind, !id);
      lockWay(m === "signup" && finger);
      el(".g-main").scrollTop = 0;
    };
    const which = (k, gone) => {
      const was = kind;
      kind = k;
      const phone = k === "phone";
      hide("#gKind", gone || !WAYS.phone || mode === "who" && !(why === "in" && WAYS.mail && byPhone()));
      hide("#gEmailF", gone || phone);
      hide("#gTelF", gone || !phone);
      G.querySelectorAll("[data-kind]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.kind === k)));
      const i = el("#gKind i"), rtl = document.documentElement.dir === "rtl", right = phone !== rtl, at = (l, r) => `inset(0 ${r}% 0 ${l}% round 99px)`, end = right ? at(50, 0) : at(0, 50);
      i.style.webkitClipPath = i.style.clipPath = end;
      if (was !== k && !gone && !calm() && i.animate) i.animate([{ clipPath: right ? at(0, 50) : at(50, 0) }, { clipPath: right ? at(12, 0) : at(0, 12), offset: 0.42 }, { clipPath: right ? at(54, 0) : at(0, 54), offset: 0.74 }, { clipPath: end }], { duration: 420, easing: "cubic-bezier(.3,.7,.3,1)" });
      hide("#gSms", !(mode === "who" && phone && WAYS.telegram && (WAYS.sms || []).length));
      if (phone) telField(el("#gTelF")).catch(() => err(tr("Couldn't load a helper (are you offline?)")));
    };
    const lockWay = (on) => {
      const m = mode, fast = m === "signup" || m === "login";
      finger = on;
      hide("#gPwF", on || m === "who");
      const can = fast && (kind === "phone" ? byPhone() : WAYS.mail), mail = el("#gMail");
      mail.hidden = !can;
      mail.innerHTML = ico(kind === "phone" ? "phone" : "mail") + `<span>${esc(tr(kind === "phone" ? "Send me a code" : "Email me a code"))}</span>`;
      const b = el("#gNoPw");
      b.hidden = m !== "signup" || !PASS.ok;
      b.innerHTML = on ? esc(tr("Use a password instead")) : FINGER + "<span>" + esc(tr("No password: use my fingerprint or face")) + "</span>";
      el("#gGo").innerHTML = (on ? FINGER : "") + "<span>" + esc(goText) + "</span>";
      hide("#gFinger", m !== "login" || !PASS.ok);
      el("#gGit").hidden = !WAYS.github || !fast;
      if (CFG.appleId && G.apple) hide("#gApple", !fast);
      orLine();
    };
    G.redraw = () => {
      which(kind, el("#gEmailF").hidden && el("#gTelF").hidden);
      lockWay(finger);
    };
    PASS.ready.then(() => {
      if (gateEl === G) lockWay(finger);
    });
    const mailOk = () => {
      const v = el("#gEmail").value.trim();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : "";
    }, me = () => kind === "phone" ? telOf(el("#gTelF")) : mailOk(), field = () => el(kind === "phone" ? "#gTel" : "#gEmail");
    const noId = () => {
      err(tr(kind === "phone" ? "Type your phone number." : field().value.trim() ? "Type a valid email." : "Type your email first."));
      field().focus();
    };
    el("#gKind").onclick = (e) => {
      const b = e.target.closest("[data-kind]");
      if (!b || b.dataset.kind === kind) return;
      err("");
      kind === "mail" ? which("phone") : which("mail");
      show(mode, true);
    };
    el("#gKind").onkeydown = (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const b = el(kind === "mail" ? "#gByPhone" : "#gByMail");
      b.click();
      b.focus();
    };
    el("#gNoPw").onclick = () => {
      err("");
      lockWay(!finger);
    };
    el("#gFinger").onclick = async () => {
      err("");
      try {
        done(await PASS.enter());
      } catch (e) {
        err(e.message);
      }
    };
    const eye = (on) => {
      el("#gPw").type = on ? "text" : "password";
      el("#gEye").textContent = tr(on ? "Hide" : "Show");
    };
    el("#gEye").onclick = () => eye(el("#gPw").type === "password");
    el("#gSwap").onclick = () => {
      got = "";
      trail = trail.slice(0, mode === "signup" || mode === "login" ? trail.length : 0);
      show(mode === "signup" ? "login" : mode === "login" ? "signup" : "login", true);
    };
    el("#gForgot").onclick = () => {
      why = "forgot";
      got = "";
      const ways = [byPhone() && "phone", WAYS.mail && "mail"].filter(Boolean);
      if (!ways.length) return show("reset");
      if (ways.length === 1) {
        kind = ways[0];
        return show("who");
      }
      el("#gWays").innerHTML = ways.map((w) => `<button type="button" data-way="${w}"><i aria-hidden="true">${ico(w)}</i><span><b>${tr(w === "phone" ? "Phone" : "Email")}</b><small>${tr(w === "phone" ? WAYS.telegram ? "The code comes in Telegram and costs nothing." : "We text you a 6-digit code." : "We email you a 6-digit code.")}</small></span>${ico("next")}</button>`).join("");
      show("ask");
      el("#gTitle").focus({ preventScroll: true });
    };
    el("#gWays").onclick = (e) => {
      const b = e.target.closest("[data-way]");
      if (!b) return;
      kind = b.dataset.way;
      show("who");
      field().focus();
    };
    el("#gUseOld").onclick = () => {
      got = "";
      show("reset");
    };
    const send = async (b, sms) => {
      err("");
      const id = me();
      if (!id) return noId();
      b.disabled = true;
      try {
        const r = await call("sendCode", { email: id, by: sms ? "sms" : void 0 });
        if (gateEl !== G) return;
        const p2 = { id, kind, why, sms: !!sms, by: r.by || (kind === "phone" ? "sms" : "mail"), open: r.open || "", at: Date.now(), short: !!asked().short };
        PEND.set(p2);
        await six(p2);
      } catch (e) {
        err(e.message);
      }
      b.disabled = false;
    };
    el("#gMail").onclick = () => {
      why = "in";
      got = "";
      if (me()) return send(el("#gMail"));
      show("who");
      field().focus();
    };
    el("#gSms").onclick = () => {
      const id = me();
      if (id && !smsTo(id)) return err(tr("KC can't send codes to this country yet. Please sign in another way."));
      send(el("#gSms"), true);
    };
    const put = (k, h) => esc(tr(k)).replace("{1}", h);
    const six = async (p2) => {
      await codeFile();
      if (gateEl !== G) return;
      why = p2.why;
      show("code");
      const phone = p2.kind === "phone", tg = p2.by === "telegram", big2 = `<b dir="ltr">${esc(p2.id)}</b>`, used = (c) => ({ email: p2.id, code: c });
      box = kcCode(el("#gSix"), {
        id: "gCode",
        againId: "gAgain",
        icon: phone ? "phone" : "mail",
        title: tr(tg ? "Get your code in Telegram" : phone ? "Check your phone" : "Check your email"),
        to: tg ? put("Telegram shows us that {1} is really yours.", big2) : put("We sent a code to {1}.", big2) + (phone ? "" : " " + esc(tr("Look in the spam folder too."))),
        open: p2.open,
        sms: p2.by === "sms",
        wait: tg ? 0 : Math.max(0, 60 - (Date.now() - p2.at) / 1e3),
        good: why === "forgot" ? void 0 : tr("You're in"),
        check: async (c) => {
          if (why === "forgot") {
            await call("checkCode", used(c));
            return { code: c };
          }
          try {
            return await call("verifyCode", Object.assign(context(), used(c)));
          } catch (e) {
            if (e.need !== "code2") throw e;
            return { ask2: (x2) => call("verifyCode", Object.assign(context(), used(c), { code2: x2 })) };
          }
        },
        again: async () => {
          const r = await call("sendCode", { email: p2.id, by: p2.sms ? "sms" : void 0, again: Date.now() });
          PEND.set(Object.assign(p2, { at: Date.now(), open: r.open || "" }));
          return r;
        },
        done: (r) => {
          if (gateEl !== G) return;
          PEND.set(null);
          if (r.ask2) return two(r.ask2);
          if (why === "forgot") {
            got = r.code;
            fixed = p2.id;
            show("reset");
            el("#gSub").textContent = p2.id;
            el("#gPw").focus();
            return;
          }
          finish(r);
        }
      });
    };
    let fixed = "";
    const two = async (go) => {
      await codeFile();
      if (gateEl !== G) return;
      show("two");
      box = kcCode(el("#gSix"), { id: "gTwo", icon: "app", title: tr("Two-step sign-in"), to: esc(tr("Type the 6 digits your authenticator app shows now.")), good: tr("You're in"), check: async (c) => {
        try {
          return await go(c);
        } catch (e) {
          return { error: e.message, miss: true };
        }
      }, done: finish });
    };
    const finish = (j) => {
      if (gateEl !== G) return;
      PEND.set(null);
      el("#gPw").value = "";
      eye(false);
      if (!j.recovery) return done(j);
      if (box) {
        box.end();
        box = null;
      }
      j.short = asked().short;
      el("#gTitle").textContent = tr("Save your recovery code");
      hide("#gTitle", false);
      ["#gSub", "#gForm", "#gSix", "#gWays", "#gSwap", "#gForgot", "#gUseOld", "#gGoogle", "#gOr", "#gPriv", ".g-fast"].forEach((s) => hide(s, true));
      el("#gBack").style.visibility = "hidden";
      el("#gRecCode").textContent = j.recovery;
      hide("#gRec", false);
      el("#gRecOk").onclick = () => done(j);
      el(".g-main").scrollTop = 0;
      el("#gTitle").focus({ preventScroll: true });
    };
    el("#gForm").addEventListener("submit", async () => {
      const go = el("#gGo");
      if (mode === "who") return send(go);
      err("");
      const id = mode === "reset" && got ? fixed : me(), pw = el("#gPw").value, own = mode === "signup" && finger;
      if (!id) return noId();
      if (mode === "reset" && !got && !el("#gOld").value.trim()) {
        err(tr("Type the recovery code you saved."));
        return el("#gOld").focus();
      }
      if (!own && pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      go.disabled = true;
      let key = null, base;
      const what = mode === "signup" || mode === "login" ? mode : "resetPassword", old = what === "resetPassword" ? { code: got || el("#gOld").value } : {}, ask = (x2) => call(what, Object.assign({}, base, old, x2 ? { code2: x2 } : {}));
      try {
        base = Object.assign({ email: id, password: own ? PASS.word() : pw }, context());
        key = own ? await PASS.make(id) : null;
        const j = await ask();
        if (key) {
          await call("passAdd", Object.assign({ session: j.session }, key));
          PASS.here(true);
        }
        got = "";
        finish(j);
      } catch (e) {
        if (e.need === "code2") two(ask).catch((x2) => err(x2.message));
        else err(e.message);
      }
      go.disabled = false;
    });
    const grow = (b, open) => {
      if (calm() || !b || !G.animate) return;
      const m = el(".g-main"), R = G.getBoundingClientRect(), a = b.getBoundingClientRect(), z = m.getBoundingClientRect(), look = getComputedStyle(b), ghost = document.createElement("div");
      if (!a.width || !z.width) return;
      ghost.className = "g-ghost";
      G.append(ghost);
      const cut2 = (r2, c) => `inset(${r2.top - R.top}px ${R.right - r2.right}px ${R.bottom - r2.bottom}px ${r2.left - R.left}px round ${c})`, small = { clipPath: cut2(a, "26px 26px 26px 26px"), backgroundColor: look.backgroundColor }, large = { clipPath: cut2(z, wide ? "28px 28px 28px 28px" : "28px 28px 0px 0px"), backgroundColor: getComputedStyle(G).getPropertyValue("--sheet").trim() };
      const t = open ? 460 : 340, e = "cubic-bezier(.22,1,.36,1)", mid = getComputedStyle(G).getPropertyValue("--mid").trim(), r = ghost.animate([small, large][open ? "slice" : "reverse"](), { duration: t, easing: e, fill: "forwards" });
      ghost.animate(open ? [{ backgroundColor: small.backgroundColor }, { backgroundColor: mid, offset: 0.16 }, { backgroundColor: large.backgroundColor, offset: 0.6 }, { backgroundColor: large.backgroundColor }] : [{ backgroundColor: large.backgroundColor }, { backgroundColor: mid, offset: 0.5 }, { backgroundColor: small.backgroundColor }], { duration: t });
      r.onfinish = r.oncancel = () => ghost.remove();
      if (open) m.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: t });
    };
    const sheet = (m, b) => {
      trail = [];
      show(m, true);
      G.dataset.step = "sheet";
      label();
      grow(b, true);
      if (sky) sky.quiet(!wide);
      el("#gBack").focus({ preventScroll: true });
      if (pc) field().focus({ preventScroll: true });
      codeFile().catch(() => {
      });
    };
    const home = () => {
      const b = el(mode === "login" ? "#gIn" : "#gUp");
      if (document.activeElement && G.contains(document.activeElement)) document.activeElement.blur();
      grow(b, false);
      G.dataset.step = "home";
      label();
      if (sky) sky.quiet(false);
      b.focus({ preventScroll: true });
    };
    const label = () => G.setAttribute("aria-labelledby", G.dataset.step === "sheet" ? "gTitle" : "gHero");
    const back = () => {
      PEND.set(null);
      if (trail.length) return show(trail.pop(), true);
      if (explicit) return;
      home();
    };
    el("#gBack").onclick = back;
    el("#gIn").onclick = () => sheet("login", el("#gIn"));
    el("#gUp").onclick = () => sheet("signup", el("#gUp"));
    G.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (G.dataset.step === "sheet" && (trail.length || !explicit)) back();
      else if (explicit) skipGate();
    });
    el("#gSkip").onclick = () => {
      skipGate();
      if (!q("#cookieBanner:not(.hidden)")) say(tr("Using KC without an account. Sign in any time in the menu."));
    };
    const x = el("#gX");
    if (x) x.onclick = skipGate;
    const WORDS = ["Website", "Logo", "Image", "Code", "Video", "Files", "Chat"];
    let wn = 0;
    const word = el(".g-word span"), write = (t) => {
      word.textContent = t;
      word.style.fontSize = "";
      for (let z = 0.92; z > 0.6 && word.scrollWidth > word.clientWidth; z -= 0.08) word.style.fontSize = z + "em";
    };
    write(tr(WORDS[0]));
    const turn = setInterval(() => {
      if (document.hidden || G.dataset.step === "sheet" || calm()) return;
      const next = () => {
        write(tr(WORDS[wn = (wn + 1) % WORDS.length]));
      };
      if (!word.animate) return next();
      word.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }], { duration: 180, easing: "ease-in" }).onfinish = () => {
        next();
        word.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" });
      };
    }, 1900);
    let lift = null, seen = true;
    try {
      seen = !!localStorage.getItem("kc-lifted");
    } catch (_) {
    }
    const intro = !explicit && !seen && !wide && !calm() && !PEND.get();
    const rise = () => {
      if (!lift) return;
      clearTimeout(lift.t);
      lift.b.remove();
      lift.k.remove();
      lift = null;
      try {
        localStorage.setItem("kc-lifted", "1");
      } catch (_) {
      }
      G.removeAttribute("data-intro");
      G.removeAttribute("data-pull");
      G.setAttribute("data-rise", "");
      G.style.removeProperty("--p");
      if (sky) sky.open();
    };
    if (intro) {
      G.setAttribute("data-intro", "");
      const b = document.createElement("button"), k = document.createElement("i");
      b.type = "button";
      b.className = "g-lift";
      b.id = "gLift";
      b.innerHTML = `<i aria-hidden="true">${ico("up")}</i><span>${tr("Swipe up to get started")}</span>`;
      k.className = "g-knob";
      G.append(b, k);
      lift = { b, k, t: setTimeout(rise, 3e3) };
      let y0 = 0, on = false, moved = 0;
      b.onpointerdown = (e) => {
        on = true;
        y0 = e.clientY;
        moved = 0;
        clearTimeout(lift.t);
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {
        }
      };
      b.onpointermove = (e) => {
        if (!on || !lift) return;
        moved = Math.max(0, y0 - e.clientY);
        const p2 = Math.min(1, moved / (innerHeight * 0.42));
        G.toggleAttribute("data-pull", moved > 4);
        G.style.setProperty("--p", p2.toFixed(3));
        k.style.opacity = moved > 4 ? 1 : 0;
        k.style.transform = `translate(${e.clientX - innerWidth / 2}px,${e.clientY}px)`;
      };
      const up = () => {
        if (!on || !lift) return;
        on = false;
        if (moved > innerHeight * 0.12) return rise();
        if (moved > 4) {
          G.style.setProperty("--p", "0");
          k.style.opacity = 0;
          G.removeAttribute("data-pull");
          lift.t = setTimeout(rise, 3e3);
        }
      };
      b.onpointerup = up;
      b.onpointercancel = up;
      b.onclick = () => {
        if (moved <= 4) rise();
      };
    }
    if (window.kcLight) kcLight.fill(G);
    const see = new MutationObserver(() => {
      if (sky) sky.light(document.documentElement.hasAttribute("data-light"));
    });
    see.observe(document.documentElement, { attributes: true, attributeFilter: ["data-light"] });
    const vv = window.visualViewport, kb = () => {
      const h = Math.max(0, innerHeight - vv.height - vv.offsetTop);
      G.style.setProperty("--kb", (h > 80 ? h : 0) + "px");
    };
    if (vv) {
      vv.addEventListener("resize", kb);
      vv.addEventListener("scroll", kb);
    }
    G.toLogin = () => {
      rise();
      if (G.dataset.step !== "sheet") sheet("login");
    };
    G.end = () => {
      clearInterval(turn);
      see.disconnect();
      if (lift) clearTimeout(lift.t);
      if (vv) {
        vv.removeEventListener("resize", kb);
        vv.removeEventListener("scroll", kb);
      }
      if (box) box.end();
      if (sky) sky.end();
    };
    loaded(() => loadScript("legacy/kc-sky.js?v=1").then(() => {
      if (gateEl !== G) return;
      sky = kcSky(el(".g-sky"), { intro: !!lift, light: document.documentElement.hasAttribute("data-light"), keep: () => [".g-hero", ".g-brand", ".g-acts", ".g-legal"].map((s) => el(s).getBoundingClientRect()).filter((r) => r.width), centre: () => {
        const w = el(".g-word").getBoundingClientRect();
        return w.width ? { x: w.left + w.width / 2, y: w.top + w.height / 2, r: w.width / 2 } : null;
      } });
      if (G.dataset.step === "sheet") sky.quiet(!wide);
    }).catch(() => {
    }));
    G.dataset.step = "home";
    label();
    const p = PEND.get();
    if (explicit || p) {
      sheet(p && p.why !== "forgot" || explicit || p ? "login" : "signup");
    }
    if (p) loaded(() => {
      if (gateEl !== G) return;
      kind = p.kind;
      el("#gShort").checked = !!p.short;
      if (kind === "phone") telField(el("#gTelF")).then(() => {
        el("#gTel").value = p.id;
        el("#gTel").dispatchEvent(new Event("change"));
      }).catch(() => {
      });
      else el("#gEmail").value = p.id;
      six(p).catch(() => {
      });
    });
    if (!explicit && !p && pc) G.focus({ preventScroll: true });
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
    if (askedWays) return Promise.resolve();
    askedWays = true;
    return fetch(CFG.url + "/").then((r) => r.json()).then((j) => {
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
    say(j.nopw ? tr(A.email[0] === "+" ? "Your number is confirmed. The password from before was removed for your safety. Set a new one in Account." : "Your email is confirmed. The password from before was removed for your safety. Set a new one in Account.") : tr("Signed in as {1}", j.email));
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
    q(".bd", s).innerHTML = `<div class="kd-scene kd-w-blue"><div class="kc-who"><b data-noi18n dir="auto">${esc(A.name || A.email.split("@")[0])}</b>${A.name || A.email[0] !== "+" ? `<span data-noi18n>${esc(A.email)}</span>` : ""}</div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>
    <div class="row">${plan ? `<button class="btn ${pro ? "ghost" : ""}" data-a="plans"${boss() ? " data-noi18n" : ""}>${boss() ? "Your plan: no limits" : pro ? tr("You have KC Pro") : tr("Get KC Pro")}</button>` : ""}<button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button></div>
    <form class="kc-pw" hidden><label>${tr("Your current password")}<input class="field" name="old" type="password" autocomplete="current-password"></label><label>${tr("New password (8+ characters)")}<input class="field" name="nw" type="password" autocomplete="new-password"></label><p class="kc-pwerr" role="alert"></p><div class="row"><button type="submit" class="btn">${tr("Save new password")}</button><button type="button" class="btn ghost" data-a="pwno">${tr("Cancel")}</button></div></form>
    <div id="kcKeys"></div><div id="kcTel"></div><div id="kcTwo"></div><div id="kcDevs"></div><div id="kcNews"></div>
    <div class="kc-keys"><b>${tr("Delete my account")}</b><p>${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p><div class="kc-del"><button type="button" class="btn danger" data-a="del">${tr("Delete my account")}</button></div></div>`;
    askedWays = false;
    const ways = askWays();
    passRows(q("#kcKeys", s));
    twoRows(q("#kcTwo", s));
    devRows(q("#kcDevs", s), ways);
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
  async function devRows(box, ways) {
    let sure = false;
    const list = async () => {
      let j;
      try {
        j = await call("devices", { session: A.session });
        await ways;
      } catch (_) {
        return;
      }
      if (!box.isConnected || !j.rows) return;
      draw(j);
      telRow(q("#kcTel"), j.phone, list);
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
          await codeFile();
          await call("sendCode", { email: A.email });
        } catch (e) {
          say(e.message);
          b.disabled = false;
          return;
        }
        if (!box.isConnected) return;
        kcCode(q(".kc-prove", box), { id: "kcMailCode", icon: "mail", title: tr("Check your email"), to: esc(tr("We sent a code to {1}.", A.email)) + " " + esc(tr("Look in the spam folder too.")), again: () => call("sendCode", { email: A.email, again: Date.now() }), check: (c) => call("confirmMail", { session: A.session, code: c }), done: () => {
          say(tr("Your email is confirmed."));
          list();
        } });
      });
    };
    await list();
  }
  let wasTel = null;
  function telRow(box, have, list) {
    if (!box || boss() || A.email[0] === "+" || !WAYS.phone || !byPhone() && !have) return;
    if (box.firstChild && wasTel === have) return;
    wasTel = have;
    const head = (t) => `<div class="kc-keys kc-two"><b>${tr("Phone number")} <small class="${have ? "on" : ""}">${have ? tr("On") : tr("Off")}</small></b>${t}</div>`, hint = `<p>${tr("Sign in with your phone number, and get a code there if you forget your password.")}</p>`;
    const start2 = () => {
      box.innerHTML = head(have ? `${hint}<div class="kc-key"><span dir="ltr" data-noi18n>${esc(have)}</span><button type="button" class="btn ghost" data-no style="margin-inline-start:auto">${tr("Remove")}</button></div>` : `${hint}<button type="button" class="btn ghost" data-add>${tr("Add my phone number")}</button>`);
      const no = q("[data-no]", box), add = q("[data-add]", box);
      if (no) no.onclick = async () => {
        no.disabled = true;
        try {
          await call("phoneOff", { session: A.session });
          say(tr("Removed"));
        } catch (e) {
          say(e.message);
        }
        await list();
      };
      if (add) add.onclick = form;
    };
    const form = () => {
      box.innerHTML = head(`<p>${tr(WAYS.telegram ? "The code comes in Telegram and costs nothing." : "We text you a 6-digit code.")}</p><form novalidate>${TEL("kcTelIn")}<p class="kc-pwerr" role="alert"></p><div class="row"><button type="submit" class="btn">${tr("Send the code")}</button><button type="button" class="btn ghost" data-back>${tr("Cancel")}</button></div></form>`);
      const f = q("form", box), bad = (t) => {
        q(".kc-pwerr", f).textContent = t;
      };
      telField(f, () => q("input", f).focus()).catch((e) => bad(e.message));
      q("[data-back]", f).onclick = start2;
      f.onsubmit = async (e) => {
        e.preventDefault();
        bad("");
        const phone = telOf(f), b = q("[type=submit]", f);
        if (!phone) {
          bad(tr("Type your phone number."));
          return q("input", f).focus();
        }
        b.disabled = true;
        let r;
        const ask = () => call("phoneAdd", { session: A.session, phone, at: Date.now() });
        try {
          r = await ask();
        } catch (x) {
          bad(x.message);
          b.disabled = false;
          return;
        }
        if (!box.isConnected) return;
        const tg = r.by === "telegram";
        box.innerHTML = head('<div class="kc-six"></div>');
        kcCode(q(".kc-six", box), { id: "kcTelCode", icon: "phone", title: tr(tg ? "Get your code in Telegram" : "Check your phone"), to: esc(tr(tg ? "Telegram shows us that {1} is really yours." : "We sent a code to {1}.")).replace("{1}", `<b dir="ltr">${esc(phone)}</b>`), open: r.open, sms: !tg, wait: tg ? 0 : 60, again: ask, check: (c) => call("phoneOn", { session: A.session, phone, code: c }), done: () => {
          say(tr("Done. This number opens your account now."));
          wasTel = null;
          list();
        } });
      };
    };
    start2();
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
    const six = (a, done2) => codeFile().then(() => {
      const h = q(".kc-six", box);
      if (h) kcCode(h, { id: "kcTwoCode", bare: true, check: async (c) => {
        try {
          return await ask(a, { code2: c });
        } catch (e) {
          return { error: e.message, miss: true };
        }
      }, done: (r) => {
        on = r.on;
        draw(true);
        say(done2);
      } });
    }).catch((e) => say(e.message));
    function draw(moved) {
      if (!box.isConnected) return;
      box.innerHTML = T(`<p>${on ? tr("Signing in with your password also asks for a code from your authenticator app. Lost that phone? Forgot password and your recovery code let you back in.") : tr("After your password, KC also asks for a code from an app on your phone. Someone who steals your password still can't get in.")}</p><button type="button" class="kc-lock${moved ? " go" : ""}" data-on="${on ? 1 : ""}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path class="s" d="M8 11V7.500a4 4 0 0 1 8 0V11"/><rect x="5" y="11" width="14" height="9.500" rx="2.500"/></svg></i><span>${on ? tr("Turn off") : tr("Turn on")}</span></button>`);
      q("button", box).onclick = on ? off : start2;
    }
    function off() {
      box.innerHTML = T(`<p>${tr("Type the 6 digits your authenticator app shows now.")}</p><div class="kc-six"></div>`);
      six("twoOff", tr("Two-step sign-in is off."));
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
      box.innerHTML = T(`<ol><li>${tr("Open an authenticator app. Any free one works.")}</li><li>${tr("Add KC to it: scan this picture, or copy the key.")}<div class="kc-qr">${pic}<div><code data-noi18n>${esc(j.key.replace(/(.{4})(?=.)/g, "$1 "))}</code><button type="button" class="btn ghost" data-copy>${tr("Copy key")}</button><a class="btn ghost" data-open href="${esc(j.link)}">${tr("Open the app")}</a></div></div></li><li>${tr("Type the 6 digits the app shows.")}<div class="kc-six"></div></li></ol>`);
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
      six("twoOn", tr("Two-step sign-in is on."));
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
      if (!window.kcOwner || !kcOwner.open) await loadScript("legacy/kc-owner.js?v=4");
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
          WAYS.telegram = !!j.telegram;
          WAYS.sms = j.sms && j.sms.lands || [];
          WAYS.phone = true;
          try {
            localStorage.setItem("kc-logins", JSON.stringify(WAYS));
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
