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
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function save(a) {
    try {
      a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY);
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
    return { plan, until, lic, lang, country, tz, from: cameFrom };
  }
  const css = document.createElement("style");
  css.textContent = `
/* The sign-in screen: KC's mark, one title, one column, the same on a phone and a computer. Brass is only on the button to press.
   No animation. The words and the form never wait for the picture: its place is plain gold until it arrives. */
#kcGate{--ink:#14110a;--gold:#cda650;--ground:#0f1115;--ivory:#f1ebdd;--soft:#a9a392;--rule:#3b3d42;position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;color-scheme:dark;background:var(--ground);color:var(--ivory);
  display:flex;flex-direction:column;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;text-align:start}
#kcGate [hidden]{display:none!important}
#kcGate .g-pic{flex:none;height:max(132px,min(100vh - 620px,340px));background:#eebb4f url(art/login-wide.webp?v=1) center 42%/cover no-repeat;border-radius:0 0 28px 28px}
@media (max-height:619px){#kcGate .g-pic{display:none}}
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
.kc-acc .stat{font-size:24px;font-weight:600;margin:0 0 2px}
.kc-keys{margin:20px 0;max-width:460px}.kc-keys p{margin:2px 0 12px;font-size:14px;color:var(--muted)}
.kc-key{display:flex;align-items:center;gap:10px;min-height:52px;border-top:1px solid var(--line)}.kc-key svg{width:20px;height:20px;flex:none}.kc-key small{color:var(--muted);font-size:12px;margin-inline-start:auto}
.kc-keys #kcAddKey{margin-top:10px}
.kc-two b small{font-size:14px;font-weight:500;color:var(--muted);margin-inline-start:8px}.kc-two b small.on{color:var(--accent)}.kc-two ol{margin:8px 0 0;padding-inline-start:20px;font-size:14px;line-height:1.5}.kc-two li{margin:0 0 16px}
.kc-two form{display:flex;gap:8px;margin-top:8px}.kc-two form .field{flex:1 1 0;min-width:0;max-width:180px;font-size:18px;letter-spacing:.12em}
.kc-qr{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:10px}.kc-qr svg{width:168px;height:168px;border-radius:8px;flex:none}.kc-qr>div{flex:1 1 160px;display:grid;gap:8px;justify-items:start}.kc-qr a.btn{text-decoration:none}.kc-qr code{font-size:14px;line-height:1.6;word-spacing:.2em}
@media (hover:hover) and (pointer:fine){.kc-acc .kc-qr [data-open]{display:none}} /* on a computer the codes are on the phone */
.kc-part{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;max-width:560px;border-top:1px solid var(--line);font-size:16px}
.kc-sw{flex:none;width:52px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}.kc-sw i{display:block;width:48px;height:28px;border-radius:999px;background:var(--line);position:relative;transition:background-color .15s}.kc-sw i:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:var(--text)}
.kc-sw[aria-checked=true] i{background:#cda650}.kc-sw[aria-checked=true] i:after{inset-inline-start:23px;background:#14110a}
.kc-way{max-width:560px;padding:16px 0 20px;border-bottom:1px solid var(--line)}.kc-way:last-child{border:0}.kc-way h3{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 14px;margin:0 0 6px;font-size:18px}.kc-way h3 span{overflow-wrap:anywhere}.kc-way h3 small{font-size:14px;font-weight:500;color:var(--muted)}.kc-way h3 small.on{color:var(--accent)}
.kc-way p,.kc-way ol{margin:0 0 12px;font-size:14px;line-height:1.5}.kc-way ol{padding-inline-start:20px}.kc-way li{margin:0 0 6px}.kc-way code{font-size:12px;word-break:break-all}.kc-way .field{width:100%;box-sizing:border-box;margin:0 0 10px}.kc-way label{display:block;font-size:14px;margin:0 0 6px}.kc-lead{max-width:560px;font-size:15px;line-height:1.5;color:var(--muted)}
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
    </div>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false" novalidate>
      <div class="g-f"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="name@example.com" required></div>
      <div class="g-f" id="gCodeF" hidden><label for="gCode">${tr("Recovery code")}</label><input id="gCode" autocomplete="off" autocapitalize="characters"></div>
      <div class="g-f" id="gPwF"><label for="gPw" id="gPwL"></label><div class="g-in"><input id="gPw" type="password" required><button type="button" class="g-eye" id="gEye" aria-controls="gPw">${tr("Show")}</button></div></div>
      <div class="g-f" id="gTwoF" hidden><label for="gTwo">${tr("Code from your authenticator app")}</label><input id="gTwo" inputmode="numeric" autocomplete="one-time-code" maxlength="7" dir="ltr"></div>
      <div class="g-err" id="gErr" role="alert"></div>
      <button class="g-btn" id="gGo" type="submit"></button>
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
        reset: ["Set a new password", "Type your email, the recovery code you saved, and a new password.", "Save new password", "Back to sign in", "New password (8+ characters)"]
      }[m];
      q("#gTitle", gateEl).textContent = tr(T[0]);
      q("#gSub", gateEl).innerHTML = (m === "signup" ? `<span>${esc(tr("Ask in any language. Get the finished file."))}</span> ` : "") + `<span>${esc(tr(T[1]))}</span>`;
      goText = tr(T[2]);
      q("#gGo", gateEl).textContent = goText;
      q("#gSwap", gateEl).textContent = tr(T[3]);
      q("#gPwL", gateEl).textContent = tr(T[4]);
      q("#gPw", gateEl).autocomplete = m === "login" ? "current-password" : "new-password";
      q("#gCodeF", gateEl).hidden = m !== "reset";
      q("#gTwoF", gateEl).hidden = true;
      q("#gTwo", gateEl).value = "";
      q("#gForgot", gateEl).hidden = m !== "login";
      lockWay(m === "signup" && finger);
    };
    const lockWay = (on) => {
      finger = on;
      q("#gPwF", gateEl).hidden = on;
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
      if (!own && pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      const go = q("#gGo", gateEl);
      try {
        go.disabled = true;
        const base = Object.assign({ email, password: own ? PASS.word() : pw }, context());
        const key = own ? await PASS.make(email) : null;
        const j = mode === "signup" ? await call("signup", base) : mode === "login" ? await call("login", Object.assign(base, { code2: q("#gTwo", gateEl).value })) : await call("resetPassword", Object.assign(base, { code: q("#gCode", gateEl).value }));
        if (key) {
          await call("passAdd", Object.assign({ session: j.session }, key));
          PASS.here(true);
        }
        q("#gPw", gateEl).value = "";
        eye(false);
        if (j.recovery) {
          q("#gTitle", gateEl).textContent = tr("Save your recovery code");
          q("#gSub", gateEl).hidden = q("#gSkip", gateEl).hidden = q("#gForm", gateEl).hidden = q("#gSwap", gateEl).hidden = q("#gForgot", gateEl).hidden = q(".g-fast", gateEl).hidden = q("#gGoogle", gateEl).hidden = q("#gOr", gateEl).hidden = true;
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
    q("#gOr", gateEl).hidden = !n && !q("#gGoogle > *", gateEl);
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
      async enter() {
        const ask = (await call("passStart")).challenge;
        let c;
        try {
          c = await navigator.credentials.get({ publicKey: { challenge: bytes(ask), rpId: location.hostname, userVerification: "required", timeout: 9e4 } });
        } catch (e) {
          throw said(e);
        }
        const j = await call("passIn", Object.assign({ id: c.id, client: b64(c.response.clientDataJSON), auth: b64(c.response.authenticatorData), sig: b64(c.response.signature) }, context()));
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
        if (A && A.owner) openLogins();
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
    A = { session: j.session, email: j.email, name: j.name || "", owner: !!j.owner, ping: Date.now() };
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
    say(tr("Signed in as {1}", j.email));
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
  function openMoney() {
    (window.kcMoney ? Promise.resolve() : loadScript("legacy/kc-money.js?v=1")).then(() => kcMoney.open({ sheet: sheetEl, wait: SKEL, call, session: () => A && A.session, payments: (k) => openPayments(k || "pending"), say })).catch((e) => say(e.message));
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
    q(".bd", s).innerHTML = `<div class="kd-scene kd-w-blue"><div class="kc-who"><b data-noi18n>${esc(A.name || A.email.split("@")[0])}</b><span data-noi18n>${esc(A.email)}</span></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>
    <div class="row"><button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button><button class="btn danger" data-a="del">${tr("Delete my account")}</button></div>
    <p style="font-size:14px;color:var(--muted)">${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p><div id="kcKeys"></div><div id="kcTwo"></div>`;
    passRows(q("#kcKeys", s));
    twoRows(q("#kcTwo", s));
    if (A.owner) {
      const own = document.createElement("div");
      own.className = "row";
      own.id = "kcOwner";
      [[tr("Money"), openMoney], [tr("Payments"), () => openPayments("pending")], [tr("Card payments"), openCards], [tr("Customers"), openCustomers], [tr("App errors"), () => openErrors("open")], [tr("Sign-in buttons"), openLogins], [tr("Parts of KC"), openParts], [tr("Copies of KC"), openCopies]].concat([[tr("Earn (owner only)"), openEarn]]).forEach(([t, f]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn ghost";
        b.textContent = t;
        b.onclick = () => {
          s.classList.remove("show");
          f();
        };
        own.append(b);
      });
      q(".bd", s).append(own);
    }
    q(".bd", s).onclick = async (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      if (b.dataset.a === "pw") {
        const old = prompt(tr("Your current password"));
        if (old === null) return;
        const nw = prompt(tr("New password (8+ characters)"));
        if (!nw) return;
        try {
          const j = await call("changePassword", { session: A.session, old, password: nw });
          if (j.session) {
            A.session = j.session;
            save(A);
          }
          say(tr("Password changed. Your other devices are signed out."));
        } catch (err) {
          say(err.message);
        }
      }
      if (b.dataset.a === "out") {
        await quiet();
        save(null);
        A = null;
        left();
        s.classList.remove("show");
        nav();
        gate();
      }
      if (b.dataset.a === "del") {
        if (!confirm(tr("Delete your KC account? This cannot be undone.") + (document.documentElement.classList.contains("kc-store") ? "\n\n" + tr("A subscription bought through Apple or Google keeps charging until you cancel it in your phone's subscription settings.") : ""))) return;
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
  async function openParts() {
    const s = sheetEl("kcParts", tr("Parts of KC")), bd = q(".bd", s);
    bd.innerHTML = SKEL();
    s.classList.add("show");
    const ask = (o) => call("switches", Object.assign({ session: A.session }, o || {})), P = [["ai", tr("Free AI answers")], ["images", tr("Making pictures")], ["looks", tr("Photo looks")], ["voice", tr("Voice")], ["read", tr("Reading web pages")], ["agent", tr("KC agent while KC is closed")]];
    const draw = (j) => {
      bd.innerHTML = `<p style="color:var(--muted);font-size:14px;max-width:560px">${tr("If something breaks, turn that part off here. It takes up to a minute. The rest of KC keeps working.")}</p>` + P.map(([k, n]) => {
        const on = !j.off.includes(k);
        return `<div class="kc-part"><span>${n}</span><button type="button" class="kc-sw" role="switch" aria-checked="${on}" aria-label="${esc(n)}" data-part="${k}"><i></i></button></div>`;
      }).join("");
      bd.querySelectorAll("[data-part]").forEach((b) => {
        b.onclick = async () => {
          const on = b.getAttribute("aria-checked") !== "true";
          b.setAttribute("aria-checked", String(on));
          b.disabled = true;
          try {
            draw(await ask({ part: b.dataset.part, on }));
          } catch (e) {
            say(e.message);
            draw(j);
          }
        };
      });
    };
    try {
      draw(await ask());
    } catch (e) {
      bd.innerHTML = `<p>${esc(e.message)}</p>`;
    }
  }
  async function openLogins() {
    const s = sheetEl("kcLogins", tr("Sign-in buttons")), bd = q(".bd", s);
    bd.innerHTML = SKEL();
    s.classList.add("show");
    const ask = (o) => call("loginSetup", Object.assign({ session: A.session, origin: location.origin }, o || {}));
    const row = (name, on, body) => `<section class="kc-way"><h3><span>${name}</span><small class="${on ? "on" : ""}">${on ? tr("On") : tr("Off")}</small></h3>${body}</section>`;
    const draw = (j) => {
      WAYS.github = j.github;
      WAYS.google = j.google;
      try {
        localStorage.setItem("kc-logins", JSON.stringify({ google: j.google, github: j.github }));
      } catch (_) {
      }
      bd.innerHTML = row(tr("Fingerprint or face"), true, `<p>${tr("Works for everyone already. Nothing to set up.")}</p>`) + row("GitHub", j.github, j.github ? `<button type="button" class="btn ghost" data-off>${tr("Switch off")}</button>` : `<p>${tr("Free. GitHub opens with everything filled in. Press its green button and you come back here.")}</p><button type="button" class="btn" data-git>${tr("Switch on GitHub")}</button>`) + row("Google", !!j.google, `<p>${tr("Free, about 10 minutes, once. Google wants the owner to do it.")}</p><ol><li>${tr("Open {1} and sign in.", "<b data-noi18n>console.cloud.google.com/auth</b>")}</li><li>${tr("Get started: app name KC, your email, External.")}</li><li>${tr("Audience: press Publish app.")}</li><li>${tr("Clients, Create client, Web application. Add this JavaScript origin:")}<br><code data-noi18n>https://kc-app.pages.dev</code></li><li>${tr("Copy the client ID and paste it here. Not the secret.")}</li></ol><input class="field" id="kcGid" placeholder="\u2026apps.googleusercontent.com" aria-label="Google client ID" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(j.google)}"><button type="button" class="btn ghost" data-goo>${tr("Save")}</button>`) + row("Apple", !!CFG.appleId, `<p>${tr("Apple gives this only with its paid developer account, 99 dollars a year.")}</p>`);
      const act = (sel, fn) => {
        const b = q(sel, bd);
        if (b) b.onclick = async () => {
          b.disabled = true;
          try {
            await fn();
          } catch (e) {
            say(e.message);
          }
          b.disabled = false;
        };
      };
      act("[data-off]", async () => draw(await ask({ off: "github" })));
      act("[data-goo]", async () => {
        draw(await ask({ google: q("#kcGid", bd).value.trim() }));
        say(tr("Saved"));
      });
      act("[data-git]", async () => {
        const f = document.createElement("form"), i = document.createElement("input"), at = location.origin + location.pathname.replace(/[^/]*$/, "");
        f.method = "post";
        f.action = "https://github.com/settings/apps/new?state=" + encodeURIComponent(j.state);
        i.type = "hidden";
        i.name = "manifest";
        i.value = JSON.stringify({ name: "KC AI chat app", url: at, description: "Sign in to KC with GitHub. KC reads your confirmed email and your name, nothing else.", hook_attributes: { url: CFG.url + "/auth/github/hook", active: false }, redirect_url: CFG.url + "/auth/github/made", callback_urls: [CFG.url + "/auth/github/done"], public: true, default_permissions: { emails: "read" }, default_events: [] });
        f.append(i);
        document.body.append(f);
        f.submit();
      });
    };
    try {
      draw(await ask());
    } catch (e) {
      bd.innerHTML = `<p>${esc(e.message)}</p>`;
    }
  }
  async function openCards() {
    const s = sheetEl("kcCards", tr("Card payments")), bd = q(".bd", s), at = "<b data-noi18n>dashboard.stripe.com/apikeys</b>";
    bd.innerHTML = SKEL();
    s.classList.add("show");
    const ask = (o) => call("stripeSetup", Object.assign({ session: A.session }, o || {}));
    const draw = (j) => {
      const works = j.on && j.live && j.ready !== false, how = !j.on ? "" : !j.live ? tr("This is a test key: only you can try it, with Stripe's test card. No real money moves.") : j.ready === false ? tr("Stripe can't take money for you yet. Finish the form about you and your bank at {1}.", "<b data-noi18n>dashboard.stripe.com</b>") : j.payout === false ? tr("Customers can pay. To send the money to your bank, Stripe still needs something from you: look at {1}.", "<b data-noi18n>dashboard.stripe.com</b>") : tr("Everything works. Customers can pay by card, Apple Pay and Google Pay.");
      bd.innerHTML = `<section class="kc-way"><h3><span>${tr("Card, Apple Pay, Google Pay")}</span><small class="${works ? "on" : ""}">${!j.on ? tr("Off") : !j.live ? tr("Test") : works ? tr("On") : tr("Not yet")}</small></h3>${how ? `<p>${how}</p>` : `<p>${tr("Opening a Stripe account costs nothing. Stripe keeps a small part of each payment.")}</p>`}
      ${j.on && j.live ? "" : `<ol><li>${tr("Open {1} and sign in.", at)}</li><li>${tr("Finish the form about you and your bank, if Stripe asks for it.")}</li><li>${tr("Leave test mode (the sandbox). Then copy the secret key: it starts with {1}.", "<b data-noi18n>sk_live_</b>")}</li><li>${tr("Paste it here. KC does the rest, locks the key away and never shows it again.")}</li></ol>
      <label for="kcSk">${tr("Secret key")}</label><input class="field" id="kcSk" type="password" autocomplete="off" spellcheck="false" placeholder="sk_live_\u2026">`}
      <div class="row">${j.on && j.live ? "" : `<button type="button" class="btn" data-on>${tr("Switch on card payments")}</button>`}${j.on && j.live && !works ? `<button type="button" class="btn" data-again>${tr("Refresh")}</button>` : ""}${j.here ? `<button type="button" class="btn ghost" data-off>${tr("Switch off")}</button>` : ""}</div></section>`;
      const act = (sel, fn) => {
        const b = q(sel, bd);
        if (b) b.onclick = async () => {
          b.disabled = true;
          const was = b.textContent;
          b.textContent = tr("One moment\u2026");
          try {
            await fn();
          } catch (e) {
            say(e.message);
            b.disabled = false;
            b.textContent = was;
          }
        };
      };
      act("[data-on]", async () => {
        const f = q("#kcSk", bd), v = f.value.trim();
        if (!v) {
          f.focus();
          throw new Error(tr("Paste the secret key first."));
        }
        const r = await ask({ key: v });
        f.value = "";
        draw(r);
        if (r.live && r.ready !== false) say(tr("Card payments are on."));
      });
      act("[data-again]", async () => draw(await ask()));
      act("[data-off]", async () => draw(await ask({ off: true })));
    };
    try {
      draw(await ask());
    } catch (e) {
      bd.innerHTML = `<p>${esc(e.message)}</p>`;
    }
  }
  async function openCopies() {
    const s = sheetEl("kcCopies", tr("Copies of KC")), bd = q(".bd", s);
    bd.innerHTML = SKEL();
    s.classList.add("show");
    const ask = (o) => call("copies", Object.assign({ session: A.session }, o || {})), day = (t) => new Date(t).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
    const letter = (h) => `Subject: Copyright infringement notice, ${h}

I am the owner of the copyright in the software, texts and design of KC (https://kc-app.pages.dev/).

This address publishes a copy of it without my permission: https://${h}/
Please remove it, or disable access to it.

I have a good faith belief that this use is not authorised by the copyright owner, its agent or the law. The information in this notice is accurate and, under penalty of perjury, I am the owner of the copyright described above.

Name and signature: ${A.name || ""}
Email: ${A.email}
Date: ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`;
    const draw = (j) => {
      bd.innerHTML = j.copies.length ? `<p class="kc-lead">${tr("Look at the address first: is it really KC? Then send the letter to the company that hosts it.")}</p>` + j.copies.map((c) => `<section class="kc-way"><h3><span data-noi18n>${esc(c.host)}</span><small>${tr("Opened {1} times, last on {2}", c.hits, day(c.last))}</small></h3><div class="row"><button type="button" class="btn" data-letter="${esc(c.host)}">${tr("Copy the letter")}</button><button type="button" class="btn ghost" data-drop="${esc(c.host)}">${tr("Done")}</button></div></section>`).join("") : `<p class="kc-lead">${tr("No copy has been seen. If someone puts KC on another address, visitors there see a message and a button to the real KC, and the address appears here.")}</p>`;
    };
    bd.onclick = async (e) => {
      const b = e.target.closest("[data-letter],[data-drop]");
      if (!b) return;
      if (b.dataset.letter) {
        try {
          await navigator.clipboard.writeText(letter(b.dataset.letter));
          say(tr("Copied"));
        } catch (_) {
          say(tr("Couldn't copy"));
        }
        return;
      }
      b.disabled = true;
      try {
        draw(await ask({ drop: b.dataset.drop }));
      } catch (err) {
        say(err.message);
        b.disabled = false;
      }
    };
    try {
      draw(await ask());
    } catch (e) {
      bd.innerHTML = `<p>${esc(e.message)}</p>`;
    }
  }
  const MORE = (j) => j.more ? `<div class="row"><button type="button" class="btn ghost" data-more>${tr("Show more")}</button></div>` : "";
  function moreRows(bd, j, key, get, again) {
    const b = q("[data-more]", bd);
    if (b) b.onclick = async (e) => {
      e.stopPropagation();
      b.disabled = true;
      try {
        const p = await get(), id = (x) => x.id || x.fp, have = new Set(j[key].map(id));
        j[key] = j[key].concat(p[key].filter((x) => !have.has(id(x))));
        j.more = p.more && p[key].length > 0;
        again();
      } catch (err) {
        b.disabled = false;
        say(err.message);
      }
    };
  }
  let LAST = {};
  const fresh = () => {
    if (LAST.who !== A.session) LAST = { who: A.session };
  };
  async function openCustomers() {
    fresh();
    const s = sheetEl("kcCustomers", tr("Customers"));
    const bd = q(".bd", s);
    if (LAST.list) drawCustomers(bd, LAST.list);
    else bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("list", { session: A.session });
      LAST.list = j;
      drawCustomers(bd, j);
    } catch (err) {
      if (!LAST.list) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else say(err.message);
    }
  }
  function drawCustomers(bd, j) {
    const pc = Math.max(j.head.indexOf("Plan"), 0);
    const total = j.total != null ? j.total : j.rows.length, pro = j.pro != null ? j.pro : j.rows.filter((r) => /^Pro/.test(r[pc] || "")).length, more = j.rows.length < total;
    bd.innerHTML = `<div class="row" style="gap:24px"><div><div class="stat">${total}</div>${tr("customers")}</div><div><div class="stat">${pro}</div>${tr("on Pro")}</div></div>
      <div class="row"><button class="btn" data-a="pdf">${tr("Download PDF")}</button></div>
      <div style="overflow:auto"><table><thead><tr>${j.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${j.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${more ? `<div class="row"><button class="btn ghost" data-a="more">${tr("Show more")} (${j.rows.length} / ${total})</button></div>` : ""}`;
    q("[data-a=pdf]", bd).onclick = async () => {
      try {
        say(tr("Making the PDF\u2026"));
        const p = await call("pdf", { session: A.session });
        const bin = atob(p.base64), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u8], { type: "application/pdf" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = p.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4e3);
      } catch (err) {
        say(err.message);
      }
    };
    const mb = q("[data-a=more]", bd);
    if (mb) mb.onclick = async () => {
      mb.disabled = true;
      try {
        const p = await call("list", { session: A.session, offset: j.rows.length });
        j.rows = j.rows.concat(p.rows);
        j.total = p.rows.length ? p.total : j.rows.length;
        j.pro = p.pro;
        drawCustomers(bd, j);
      } catch (err) {
        mb.disabled = false;
        say(err.message);
      }
    };
  }
  async function openErrors(status) {
    status = status === "fixed" ? "fixed" : "open";
    fresh();
    const s = sheetEl("kcErrors", tr("App errors"));
    const bd = q(".bd", s), key = "err-" + status;
    if (LAST[key]) drawErrors(bd, status, LAST[key]);
    else bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("errors", { session: A.session, status });
      LAST[key] = j;
      drawErrors(bd, status, j);
    } catch (err) {
      if (!LAST[key]) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else say(err.message);
    }
  }
  function drawErrors(bd, status, j) {
    const ago = (t) => {
      const m = Math.round((Date.now() - t) / 6e4);
      return m < 60 ? m + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d";
    };
    const tab = (k, l) => `<button class="btn ${status === k ? "" : "ghost"}" data-tab="${k}">${l}</button>`;
    bd.innerHTML = `<div class="row">${tab("open", tr("Open"))}${tab("fixed", tr("Fixed"))}</div>
      <p style="color:var(--muted);font-size:14px">${status === "open" ? j.rows.length ? tr("Errors customers hit, newest first. Nobody had to report them.") : tr("No open errors. KC is clean right now.") : tr("Marked fixed. If one comes back it moves to Open again.")}</p>
      ${j.models ? `<details class="kc-err" style="border:1px solid var(--line,#3333);border-radius:12px;padding:10px 12px;margin:8px 0"><summary><b>${tr("AI models in use")}</b> <span style="font-size:14px;color:var(--muted)">${tr("checked")} ${ago(j.models.at)}</span></summary><div style="font-size:14px;margin-top:8px;word-break:break-word">${Object.entries(j.models.team || {}).map((x) => esc(x[0]) + ": " + esc(String(x[1]).split("/").pop())).join("<br>")}${(j.models.log || []).map((x) => `<p style="margin:8px 0 0">${esc(new Date(x.at).toLocaleDateString())}: ${esc(x.t)}</p>`).join("")}</div></details>` : ""}
      ${j.rows.map((r) => `<div class="kc-err" style="border:1px solid var(--line,#3333);border-radius:12px;padding:10px 12px;margin:8px 0">
        <b style="word-break:break-word">${esc(r.message)}</b>
        <div style="font-size:14px;color:var(--muted);margin-top:4px">${r.count} ${tr("times")} \xB7 ${r.users} ${tr("phones")} \xB7 ${tr("last")} ${ago(r.last_at)} \xB7 ${esc(r.page || "")} \xB7 v${esc(r.app_ver || "?")}</div>
        ${r.steps ? `<div style="font-size:14px;margin-top:4px">${tr("Steps")}: ${esc(r.steps)}</div>` : ""}
        <details style="font-size:12px;margin-top:4px"><summary>${tr("Details")}</summary><div style="word-break:break-all">${esc(r.source || "")}<br>${esc(r.ua || "")}</div><pre style="white-space:pre-wrap;font-size:12px">${esc(r.stack || "")}</pre></details>
        ${status === "open" ? `<button class="btn ghost" data-fix="${esc(r.fp)}" style="margin-top:6px">${tr("Mark fixed")}</button>` : ""}
      </div>`).join("")}${MORE(j)}`;
    moreRows(bd, j, "rows", () => call("errors", { session: A.session, status, offset: j.rows.length }), () => drawErrors(bd, status, j));
    bd.onclick = async (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        openErrors(t.dataset.tab);
        return;
      }
      const f = e.target.closest("[data-fix]");
      if (f) {
        const card = f.closest(".kc-err"), at = card.nextSibling, parent = card.parentNode, fp = f.dataset.fix;
        const kept = LAST["err-open"] && LAST["err-open"].rows.slice();
        card.remove();
        if (kept) LAST["err-open"].rows = kept.filter((r) => r.fp !== fp);
        delete LAST["err-fixed"];
        say(tr("Marked fixed"));
        try {
          await call("errorFixed", { session: A.session, fp });
        } catch (err) {
          parent.insertBefore(card, at);
          if (kept) LAST["err-open"].rows = kept;
          say(err.message);
        }
      }
    };
  }
  const money = (a, c) => {
    c = String(c || "usd").toUpperCase();
    try {
      return new Intl.NumberFormat(void 0, { style: "currency", currency: c, maximumFractionDigits: 2 }).format(Number(a) || 0);
    } catch (_) {
      return a + " " + c;
    }
  };
  const agoTxt = (t) => {
    const m = Math.max(0, Math.round((Date.now() - t) / 6e4));
    return m < 60 ? m + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d";
  };
  function payBadge(n) {
    const b = q("#paymentsNav");
    if (!b) return;
    let d = q(".kc-paybadge", b);
    if (!n) {
      if (d) d.remove();
      return;
    }
    if (!d) {
      d = document.createElement("span");
      d.className = "kc-paybadge";
      d.style.cssText = "margin-left:auto;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--accent,#d4af37);color:#111;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center";
      b.appendChild(d);
    }
    d.textContent = n > 99 ? "99+" : String(n);
  }
  async function payWatch() {
    if (!(A && A.owner && A.session) || document.hidden) return;
    payLast = Date.now();
    try {
      const j = await call("pendingPayments", { session: A.session, status: "pending" });
      LAST.who = A.session;
      LAST["pay-pending"] = j;
      payBadge(j.pending);
      let seen = [];
      try {
        seen = JSON.parse(localStorage.getItem("kc-pay-seen") || "[]");
      } catch (_) {
      }
      const fresh2 = j.claims.filter((c) => !seen.includes(c.id));
      if (fresh2.length) {
        const c = fresh2[0];
        say(fresh2.length === 1 ? tr("New payment to confirm: {1} from {2}. Check Revolut, then open Payments.", money(c.amount, c.currency), c.email) : tr("{1} new payments to confirm. Check Revolut, then open Payments.", fresh2.length));
        try {
          localStorage.setItem("kc-pay-seen", JSON.stringify(j.claims.map((c2) => c2.id).slice(0, 200)));
        } catch (_) {
        }
      }
      if (q("#kcPayments.show")) openPayments(PAYTAB, true);
    } catch (_) {
    }
  }
  let PAYTAB = "pending";
  async function openPayments(status, quiet2) {
    if (status === "back") return openBack();
    status = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    PAYTAB = status;
    fresh();
    const s = sheetEl("kcPayments", tr("Payments"));
    const bd = q(".bd", s), key = "pay-" + status;
    if (LAST[key]) drawPayments(bd, status, LAST[key]);
    else if (!quiet2) bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("pendingPayments", { session: A.session, status });
      LAST[key] = j;
      payBadge(j.pending);
      drawPayments(bd, status, j);
    } catch (err) {
      if (!LAST[key]) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else if (!quiet2) say(err.message);
    }
  }
  async function openBack(done2) {
    const s = sheetEl("kcPayments", tr("Payments")), bd = q(".bd", s);
    if (!done2) bd.innerHTML = SKEL();
    s.classList.add("show");
    let j;
    try {
      j = await call("withdrawals", { session: A.session, done: done2 || "" });
    } catch (e) {
      bd.innerHTML = `<p>${esc(e.message)}</p>`;
      return;
    }
    const draw = () => {
      const cash = (a, c) => money(a / 100, c), day = (t) => new Date(t).toLocaleDateString();
      bd.innerHTML = `<div class="row"><button class="btn ghost" data-ptab="pending">${tr("Payments")}</button></div><p style="color:var(--muted);font-size:14px;max-width:620px">${tr("The law gives you 14 days to send the money back, the same way it was paid. Do it at Stripe or in Revolut, then tap Done here.")}</p>` + (j.rows.length ? j.rows.map((r) => `<div class="kc-pay" style="border:1px solid var(--line,#3333);border-radius:12px;padding:12px 14px;margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:18px">${r.back != null ? esc(cash(r.back, r.currency)) : tr("Check by hand")}</b><span style="color:var(--muted);font-size:14px">${esc(day(r.at))}</span></div>
      <div data-noi18n style="margin-top:2px;word-break:break-word">${esc(r.name)}, ${esc(r.email)}</div><div data-noi18n style="color:var(--muted);font-size:14px;margin-top:2px">${esc(r.id)} \xB7 ${esc(r.said)}</div>${r.known ? "" : `<div style="color:#e5a33a;font-size:14px;margin-top:4px">${tr("This person was not signed in. Compare the email with your payments first.")}</div>`}
      <div style="font-size:14px;margin-top:6px">${r.status === "done" ? tr("Done on {1}", esc(day(r.done_at))) : tr("Answer before {1}", esc(day(r.at + 14 * 864e5)))}</div>${r.status === "done" ? "" : `<div class="row" style="margin-top:10px"><button class="btn" data-back="${esc(r.id)}">${tr("Done")}</button></div>`}</div>`).join("") : `<p>${tr("Nobody has asked for money back.")}</p>`) + MORE(j);
      moreRows(bd, j, "rows", () => call("withdrawals", { session: A.session, offset: j.rows.length }), draw);
    };
    draw();
    bd.onclick = (e) => {
      const t = e.target.closest("[data-ptab]");
      if (t) return openPayments("pending");
      const b = e.target.closest("[data-back]");
      if (b) {
        b.disabled = true;
        openBack(b.dataset.back);
      }
    };
  }
  function drawPayments(bd, status, j) {
    const tab = (k, l) => `<button class="btn ${status === k ? "" : "ghost"}" data-ptab="${k}">${l}${k === "pending" && j.pending ? " \xB7 " + j.pending : ""}</button>`;
    const month = (j.month || []).map((m) => money(m.total, m.currency)).join(" + ") || money(0, "usd");
    const card = (c) => {
      const h = c.history || { claims: 1, rejected: 0 }, left2 = Math.ceil((c.provisional_until - Date.now()) / 864e5);
      const warn = h.rejected ? `<div style="color:#e5a33a;font-size:14px;margin-top:4px">${tr("Rejected before: {1} time(s). Check carefully.", h.rejected)}</div>` : "";
      return `<div class="kc-pay" data-id="${c.id}" style="border:1px solid var(--line,#3333);border-radius:12px;padding:12px 14px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:18px">${esc(money(c.amount, c.currency))}</b><span style="color:var(--muted);font-size:14px">${esc(agoTxt(c.created_at))}</span></div>
      <div style="margin-top:2px;word-break:break-all">${esc(c.email)}</div>
      <div style="color:var(--muted);font-size:14px;margin-top:2px">${c.plan === "year" ? tr("Yearly") : tr("Monthly")} \xB7 ${h.claims} ${tr("payment(s) so far")}${status === "pending" ? " \xB7 " + (left2 > 0 ? tr("short Pro ends in {1} d", left2) : tr("short Pro has ended")) : ""}</div>
      ${warn}
      ${status === "pending" ? `<div class="row" style="margin-top:10px;gap:8px"><button class="btn" data-pok="${c.id}">${tr("Received, confirm")}</button><button class="btn ghost" data-pno="${c.id}">${tr("Not received")}</button></div>` : ""}
    </div>`;
    };
    bd.innerHTML = `<div class="row" style="gap:24px;margin-bottom:6px"><div><div class="stat">${j.pending || 0}</div>${tr("to confirm")}</div><div><div class="stat" style="font-size:18px">${esc(month)}</div>${tr("confirmed this month")}</div></div>
    <div class="row">${tab("pending", tr("To confirm"))}${tab("approved", tr("Confirmed"))}${tab("rejected", tr("Rejected"))}${tab("back", tr("Money back"))}</div>
    <p style="color:var(--muted);font-size:14px">${status === "pending" ? j.claims.length ? tr("Open Revolut, find a payment of this amount, then confirm it here. The customer already has Pro for 7 days; confirming gives the full month or year.") : tr("Nothing to confirm. New payments show here and KC tells you.") : ""}</p>
    ${j.claims.map(card).join("")}${MORE(j)}`;
    moreRows(bd, j, "claims", () => call("pendingPayments", { session: A.session, status, offset: j.claims.length }), () => drawPayments(bd, status, j));
    bd.onclick = async (e) => {
      const t = e.target.closest("[data-ptab]");
      if (t) {
        openPayments(t.dataset.ptab);
        return;
      }
      const okB = e.target.closest("[data-pok]"), noB = e.target.closest("[data-pno]");
      if (!okB && !noB) return;
      const id = Number((okB || noB).dataset[okB ? "pok" : "pno"]);
      const kept = { ...j, claims: j.claims.slice() }, now = { ...j, claims: j.claims.filter((c) => c.id !== id), pending: Math.max(0, (j.pending || 1) - 1) };
      LAST["pay-pending"] = now;
      payBadge(now.pending);
      drawPayments(bd, status, now);
      delete LAST["pay-approved"];
      delete LAST["pay-rejected"];
      const back = () => {
        LAST["pay-pending"] = kept;
        payBadge(kept.pending);
        if (bd.isConnected) drawPayments(bd, status, kept);
      };
      const send = async () => {
        try {
          await call(okB ? "approvePayment" : "rejectPayment", { session: A.session, id });
        } catch (err) {
          back();
          say(err.message);
        }
      };
      if (okB) {
        say(tr("Confirmed. Their full Pro is on."));
        send();
        return;
      }
      if (!window.kcUndoToast) {
        say(tr("Rejected. Pro is off for them."));
        send();
        return;
      }
      let undone = false, sent = false;
      const go = () => {
        if (undone || sent) return;
        sent = true;
        send();
      };
      const T = setTimeout(go, 6e3);
      addEventListener("pagehide", go, { once: true });
      window.kcUndoToast(tr("Rejected. Pro is off for them."), () => {
        if (sent) return;
        undone = true;
        clearTimeout(T);
        back();
      }, 6e3);
    };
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
  function nav() {
    const acc = navBtn("accountNav", tr("Account"), '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', openAccount);
    acc.hidden = false;
    acc.lastChild.textContent = A ? tr("Account") : tr("Sign in");
    const cus = navBtn("customersNav", tr("Customers"), '<path d="M16 19c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 19c0-1.9-1.3-3.5-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>', openCustomers);
    cus.hidden = !(A && A.owner);
    const er = navBtn("errorsNav", tr("App errors"), '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', () => openErrors("open"));
    er.hidden = !(A && A.owner);
    const pay = navBtn("paymentsNav", tr("Payments"), '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', () => openPayments("pending"));
    pay.hidden = !(A && A.owner);
    if (A && A.owner && !payTimer) {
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
  backFrom();
  fromLink();
  gate();
  loaded(start);
  window.kcAccount = { on: true, sheet: sheetEl, user: () => A, open: openAccount, customers: openCustomers, errors: openErrors, payments: openPayments, money: openMoney, cards: openCards, copies: openCopies, logins: openLogins, context, finish: done };
})();
