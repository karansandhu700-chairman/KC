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
      throw new Error(j.error || tr("Something went wrong"));
    }
    return j;
  }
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
    return { plan, until, lic, lang, country, tz };
  }
  const css = document.createElement("style");
  css.textContent = `
/* The sign-in screen. One flat gold field with KC's promise, one plain form. Phone: gold on top, form right below, nothing to
   swipe. Computer: side by side, with an example of what KC makes. No animation: it must open at once on an old phone. */
#kcGate{--ink:#14110a;--gold:#cda650;--ground:#0f1115;--ivory:#f1ebdd;--soft:#a9a392;--rule:#3b3d42;position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;color-scheme:dark;background:var(--ground);color:var(--ivory);
  overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;text-align:start}
#kcGate [hidden]{display:none!important}
#kcGate .g-side{background:var(--gold);color:var(--ink);padding:max(18px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) 20px max(22px,env(safe-area-inset-left))}
#kcGate .g-brand{display:flex;align-items:center;font:700 19px/1 var(--kc-display,system-ui)}
#kcGate .g-brand i{width:34px;height:34px;margin-inline-end:9px;background:url(kc-mark-192.png) center/contain no-repeat;filter:brightness(0)}
#kcGate .g-line{font:700 25px/1.14 var(--kc-display,system-ui);letter-spacing:-.015em;margin:14px 0 0;max-width:15em;text-wrap:balance}
#kcGate .g-more,#kcGate .g-ex{display:none}
#kcGate .g-x{position:absolute;top:max(12px,env(safe-area-inset-top));right:14px;width:44px;height:44px;border:0;background:none;color:var(--ink);padding:11px;cursor:pointer}
[dir=rtl] #kcGate .g-x{right:auto;left:14px}
#kcGate .g-x svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
#kcGate .g-main{padding:22px max(22px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
#kcGate .g-form-wrap,#kcGate .g-priv{width:100%;max-width:400px;margin-left:auto;margin-right:auto}
#kcGate h1{font:700 22px/1.2 var(--kc-display,system-ui);letter-spacing:-.01em;margin:0 0 4px}
#kcGate .g-sub{color:var(--soft);margin:0 0 16px;font-size:15px;line-height:1.45}
#kcGate .g-google{display:flex;min-height:44px;margin-bottom:12px;color-scheme:light}
#kcGate .g-apple{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:400px;min-height:44px;margin:0 0 12px;border:0;border-radius:4px;background:#fff;color:#000;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
#kcGate .g-apple[hidden]{display:none}
#kcGate .g-apple svg{width:20px;height:20px;margin-top:-2px;fill:currentColor;stroke:none}
#kcGate .g-google:empty{display:none}
#kcGate .g-or{color:var(--soft);font-size:14px;margin:0 0 12px}
#kcGate .g-f{margin-bottom:12px}
#kcGate .g-f label{display:block;font-size:14px;font-weight:600;line-height:1.35;margin:0 0 6px}
#kcGate .g-in{position:relative}
#kcGate input{display:block;width:100%;box-sizing:border-box;height:50px;font:inherit;font-size:16px;padding:0 14px;border:1px solid var(--rule);border-radius:8px;background:#17191e;color:inherit;-webkit-appearance:none;appearance:none}
#kcGate input::placeholder{color:#8b8778}
#kcGate input:focus{outline:2px solid var(--gold);outline-offset:-1px;border-color:var(--gold)}
#kcGate .g-in input{padding-inline-end:92px}
#kcGate .g-eye{position:absolute;top:3px;bottom:3px;right:3px;min-width:64px;border:0;background:none;color:var(--soft);font:600 14px/1 inherit;font-family:inherit;padding:0 12px;cursor:pointer}
[dir=rtl] #kcGate .g-eye{right:auto;left:3px}
#kcGate .g-btn,#kcGate #gSkip{display:block;width:100%;min-height:52px;border-radius:8px;font:inherit;font-size:16px;font-weight:700;padding:0 16px;cursor:pointer}
#kcGate .g-btn{border:0;background:var(--gold);color:var(--ink);margin-top:16px}
#kcGate #gSkip{border:1px solid #5a5c62;background:none;color:var(--ivory);font-weight:600;margin-top:10px}
#kcGate .g-btn:active,#kcGate #gSkip:active{opacity:.8}
#kcGate .g-btn:disabled{opacity:.55;cursor:default}
#kcGate .g-link{display:block;background:none;border:0;color:#e3c987;font:inherit;font-size:15px;min-height:44px;padding:0;margin-top:6px;cursor:pointer;text-align:start}
#kcGate button:focus-visible,#kcGate a:focus-visible{outline:3px solid #fff;outline-offset:2px}
#kcGate .g-side button:focus-visible{outline-color:var(--ink);outline-offset:-3px}
#kcGate .g-err{color:#ffa6a3;font-size:15px;line-height:1.45;margin:12px 0 0}
#kcGate .g-err:empty{display:none}
#kcGate #gRecCode{font:700 20px/1.6 ui-monospace,Menlo,monospace;letter-spacing:1px;border:1px solid var(--rule);border-radius:8px;padding:12px;margin-bottom:6px;user-select:all;-webkit-user-select:all}
#kcGate .g-priv{font-size:13px;color:var(--soft);line-height:1.5;margin-top:16px;padding-top:14px;border-top:1px solid #26282d}
#kcGate .g-priv a{color:inherit}
/* Japanese and Chinese: break the headline after the full stop, not inside a word */
#kcGate:lang(ja),#kcGate:lang(zh){word-break:keep-all;overflow-wrap:anywhere}
@media (hover:hover){#kcGate .g-btn:hover:not(:disabled){background:#dab765}#kcGate #gSkip:hover{border-color:var(--ivory)}#kcGate .g-link:hover,#kcGate .g-eye:hover{color:var(--ivory)}}
@media (min-width:900px){
  #kcGate{display:flex}
  #kcGate .g-side{position:relative;flex:1.15;min-height:100%;box-sizing:border-box;padding:40px 56px 0;overflow:hidden;display:flex;flex-direction:column}
  #kcGate .g-brand{font-size:23px}#kcGate .g-brand i{width:42px;height:42px}
  #kcGate .g-line{font-size:clamp(38px,3.9vw,58px);line-height:1.04;letter-spacing:-.03em;margin-top:clamp(28px,6vh,64px);max-width:11em}
  #kcGate .g-more{display:block;font-size:18px;line-height:1.5;margin:18px 0 0;max-width:33em}
  #kcGate .g-main{flex:1;box-sizing:border-box;padding:32px 40px;display:flex;flex-direction:column;overflow:auto}
  #kcGate .g-form-wrap{margin-top:auto}#kcGate .g-priv{margin-bottom:auto}
  #kcGate .g-x{color:var(--ivory);top:18px;right:18px}[dir=rtl] #kcGate .g-x{right:auto;left:18px}
  #kcGate h1{font-size:28px}
}
/* What someone types and the paper KC hands back: a real quotation, cut by the edge of the screen like a sheet on a desk. */
@media (min-width:900px) and (min-height:620px){
  #kcGate .g-ex{display:block;margin-top:auto;padding-top:28px;max-width:600px;width:100%}
  #kcGate .g-ask{background:var(--ink);color:var(--ivory);border-radius:18px 18px 18px 4px;padding:13px 18px;font-size:16px;line-height:1.45;max-width:30em;width:-webkit-fit-content;width:fit-content;margin:0 0 14px}
  #kcGate .g-doc{background:#fff;color:#1c1a16;padding:26px 32px 22px;font-size:14.5px;line-height:1.45;border-radius:3px 3px 0 0}
  #kcGate .g-doc b{font-size:22px;letter-spacing:-.01em}
  #kcGate .g-doc p{margin:2px 0 14px;color:#5e5a50}
  #kcGate .g-doc table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
  #kcGate .g-doc th{text-align:left;font-weight:600;border-bottom:1.5px solid #1c1a16;padding:6px 0}
  #kcGate .g-doc td{border-bottom:1px solid #dedbd2;padding:8px 0}
  #kcGate .g-doc :is(th,td):not(:first-child){text-align:right}
  #kcGate .g-doc tr:last-child td{border:0;font-weight:700}
}
.kc-acc .bd{overflow:auto;padding:8px 16px 20px}
.kc-acc table{border-collapse:collapse;font-size:12.5px;width:100%}
.kc-acc th,.kc-acc td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:start;white-space:nowrap}
.kc-acc th{position:sticky;top:0;background:var(--panel,var(--bg))}
.kc-acc .row{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.kc-acc .stat{font-size:28px;font-weight:800;margin:0 0 2px}
.kc-sk{display:grid;gap:10px;padding:6px 0}
.kc-sk div{height:34px;border-radius:10px;background:linear-gradient(90deg,var(--raise2,rgba(127,127,127,.12)) 25%,rgba(127,127,127,.22) 50%,var(--raise2,rgba(127,127,127,.12)) 75%);background-size:300% 100%;animation:kcSk 1.3s ease-in-out infinite}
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
    gateEl.innerHTML = `<div class="g-side">
    <div class="g-brand" data-noi18n><i aria-hidden="true"></i>KC</div>
    <p class="g-line">${tr("Ask in any language. Get the finished file.")}</p>
    <p class="g-more">${tr("KC writes your PDF, Word and Excel files, builds websites and makes images, all from one chat.")}</p>
    <div class="g-ex" aria-hidden="true" data-noi18n dir="ltr"><div class="g-ask">Quotation for Noor Bakery: 40 cupcake boxes at \xA312, delivery \xA335, 20% deposit.</div>
      <div class="g-doc"><b>Quotation</b><p>Prepared for Noor Bakery</p><table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr><tr><td>Cupcake box</td><td>40</td><td>\xA312.00</td><td>\xA3480.00</td></tr><tr><td>Delivery</td><td>1</td><td>\xA335.00</td><td>\xA335.00</td></tr><tr><td>Total, with \xA3103.00 deposit</td><td></td><td></td><td>\xA3515.00</td></tr></table></div></div>
  </div>
  <div class="g-main">
    ${explicit ? `<button type="button" class="g-x" id="gX" aria-label="${esc(tr("Close"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>` : ""}
    <div class="g-form-wrap">
    <h1 id="gTitle"></h1>
    <p class="g-sub" id="gSub"></p>
    <div class="g-google" id="gGoogle"></div>
    <button type="button" class="g-apple" id="gApple" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-3.9zM13.9 5.1c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>${tr("Continue with Apple")}</button>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false" novalidate>
      <div class="g-f"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="name@example.com" required></div>
      <div class="g-f" id="gCodeF" hidden><label for="gCode">${tr("Recovery code")}</label><input id="gCode" autocomplete="off" autocapitalize="characters"></div>
      <div class="g-f"><label for="gPw" id="gPwL"></label><div class="g-in"><input id="gPw" type="password" required><button type="button" class="g-eye" id="gEye" aria-controls="gPw">${tr("Show")}</button></div></div>
      <div class="g-err" id="gErr" role="alert"></div>
      <button class="g-btn" id="gGo" type="submit"></button>
    </form>
    <button type="button" id="gSkip">${tr("Try without an account")}</button>
    <button type="button" class="g-link" id="gSwap"></button>
    <button type="button" class="g-link" id="gForgot" hidden>${tr("Forgot password?")}</button>
    <div id="gRec" hidden><p class="g-sub">${tr("If you forget your password, this code lets you set a new one. It is shown only once. Write it down or screenshot it.")}</p>
      <div id="gRecCode"></div>
      <button type="button" class="g-btn" id="gRecOk">${tr("I've saved it")}</button></div>
    </div>
    <p class="g-priv">${tr("KC keeps your email, name, country, language and plan so we can run your account and support you. Your password is stored only as a scrambled hash. Your chats are saved on your phone. Your messages go to an AI company so it can write the answer. You can delete your account any time in the menu, under Account.")} <a href="privacy.html" target="_blank" rel="noopener">${tr("Privacy Policy")}</a></p>
  </div>`;
    document.body.appendChild(gateEl);
    let mode = "signup";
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
      q("#gSub", gateEl).textContent = tr(T[1]);
      q("#gGo", gateEl).textContent = tr(T[2]);
      q("#gSwap", gateEl).textContent = tr(T[3]);
      q("#gPwL", gateEl).textContent = tr(T[4]);
      q("#gPw", gateEl).autocomplete = m === "login" ? "current-password" : "new-password";
      q("#gCodeF", gateEl).hidden = m !== "reset";
      q("#gForgot", gateEl).hidden = m !== "login";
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
      say(tr("Using KC without an account. Sign in any time in the menu."));
    };
    const x = q("#gX", gateEl);
    if (x) x.onclick = skipGate;
    q("#gForm", gateEl).addEventListener("submit", async () => {
      const email = q("#gEmail", gateEl).value.trim(), pw = q("#gPw", gateEl).value;
      err("");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(tr("Type a valid email."));
      if (pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      const go = q("#gGo", gateEl);
      try {
        go.disabled = true;
        const base = Object.assign({ email, password: pw }, context());
        const j = mode === "signup" ? await call("signup", base) : mode === "login" ? await call("login", base) : await call("resetPassword", Object.assign(base, { code: q("#gCode", gateEl).value }));
        q("#gPw", gateEl).value = "";
        eye(false);
        if (j.recovery) {
          q("#gTitle", gateEl).textContent = tr("Save your recovery code");
          q("#gSub", gateEl).hidden = q("#gSkip", gateEl).hidden = q("#gForm", gateEl).hidden = q("#gSwap", gateEl).hidden = q("#gForgot", gateEl).hidden = true;
          q("#gRecCode", gateEl).textContent = j.recovery;
          q("#gRec", gateEl).hidden = false;
          q("#gRecOk", gateEl).onclick = () => done(j);
        } else done(j);
      } catch (e) {
        err(e.message);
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
  function socialButtons() {
    if (window.KCNative) return;
    const shown = () => {
      const or = gateEl && q("#gOr", gateEl);
      if (or) or.hidden = false;
    };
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
    if (CFG.clientId && !/FBAN|FBAV|Instagram|BytedanceWebview|musical_ly|TikTok|Snapchat|Line\/|; wv\)/i.test(navigator.userAgent)) {
      const draw = () => {
        const box = q("#gGoogle", gateEl);
        google.accounts.id.initialize({ client_id: CFG.clientId, callback: (r) => run("google", { idToken: r.credential }) });
        google.accounts.id.renderButton(box, { theme: "outline", size: "large", shape: "rectangular", text: "continue_with", logo_alignment: "center", width: Math.min(400, Math.round(box.parentNode.getBoundingClientRect().width)), locale: document.documentElement.lang || "en" });
        shown();
      };
      if (window.google && google.accounts) draw();
      else load2("https://accounts.google.com/gsi/client", draw);
    }
    if (CFG.appleId) load2("https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js", () => {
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
    } catch (_) {
    }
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
  function openAccount() {
    if (!A || !A.session) {
      gate(true);
      return;
    }
    const s = sheetEl("kcAccount", tr("Account"));
    q(".bd", s).innerHTML = `<p><b>${esc(A.name || A.email)}</b><br><span style="color:var(--muted)">${esc(A.email)}</span></p>
    <div class="row"><button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button><button class="btn ghost" data-a="del" style="color:#d33">${tr("Delete my account")}</button></div>
    <p style="font-size:12.5px;color:var(--muted)">${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p>`;
    if (A.owner) {
      const own = document.createElement("div");
      own.className = "row";
      own.id = "kcOwner";
      [[tr("Payments"), () => openPayments("pending")], [tr("Customers"), openCustomers], [tr("App errors"), () => openErrors("open")]].concat([[tr("Earn (owner only)"), openEarn]]).forEach(([t, f]) => {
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
      <p style="color:var(--muted);font-size:13px">${status === "open" ? j.rows.length ? tr("Errors customers hit, newest first. Nobody had to report them.") : tr("No open errors. KC is clean right now.") : tr("Marked fixed. If one comes back it moves to Open again.")}</p>
      ${j.rows.map((r) => `<div class="kc-err" style="border:1px solid var(--line,#3333);border-radius:12px;padding:10px 12px;margin:8px 0">
        <b style="word-break:break-word">${esc(r.message)}</b>
        <div style="font-size:12.5px;color:var(--muted);margin-top:4px">${r.count} ${tr("times")} \xB7 ${r.users} ${tr("phones")} \xB7 ${tr("last")} ${ago(r.last_at)} \xB7 ${esc(r.page || "")} \xB7 v${esc(r.app_ver || "?")}</div>
        ${r.steps ? `<div style="font-size:12.5px;margin-top:4px">${tr("Steps")}: ${esc(r.steps)}</div>` : ""}
        <details style="font-size:12px;margin-top:4px"><summary>${tr("Details")}</summary><div style="word-break:break-all">${esc(r.source || "")}<br>${esc(r.ua || "")}</div><pre style="white-space:pre-wrap;font-size:11px">${esc(r.stack || "")}</pre></details>
        ${status === "open" ? `<button class="btn ghost" data-fix="${esc(r.fp)}" style="margin-top:6px">${tr("Mark fixed")}</button>` : ""}
      </div>`).join("")}`;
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
  async function openPayments(status, quiet) {
    status = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    PAYTAB = status;
    fresh();
    const s = sheetEl("kcPayments", tr("Payments"));
    const bd = q(".bd", s), key = "pay-" + status;
    if (LAST[key]) drawPayments(bd, status, LAST[key]);
    else if (!quiet) bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("pendingPayments", { session: A.session, status });
      LAST[key] = j;
      payBadge(j.pending);
      drawPayments(bd, status, j);
    } catch (err) {
      if (!LAST[key]) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else if (!quiet) say(err.message);
    }
  }
  function drawPayments(bd, status, j) {
    const tab = (k, l) => `<button class="btn ${status === k ? "" : "ghost"}" data-ptab="${k}">${l}${k === "pending" && j.pending ? " \xB7 " + j.pending : ""}</button>`;
    const month = (j.month || []).map((m) => money(m.total, m.currency)).join(" + ") || money(0, "usd");
    const card = (c) => {
      const h = c.history || { claims: 1, rejected: 0 }, left2 = Math.ceil((c.provisional_until - Date.now()) / 864e5);
      const warn = h.rejected ? `<div style="color:#e5a33a;font-size:12.5px;margin-top:4px">${tr("Rejected before: {1} time(s). Check carefully.", h.rejected)}</div>` : "";
      return `<div class="kc-pay" data-id="${c.id}" style="border:1px solid var(--line,#3333);border-radius:14px;padding:12px 14px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:20px">${esc(money(c.amount, c.currency))}</b><span style="color:var(--muted);font-size:12.5px">${esc(agoTxt(c.created_at))}</span></div>
      <div style="margin-top:2px;word-break:break-all">${esc(c.email)}</div>
      <div style="color:var(--muted);font-size:12.5px;margin-top:2px">${c.plan === "year" ? tr("Yearly") : tr("Monthly")} \xB7 ${h.claims} ${tr("payment(s) so far")}${status === "pending" ? " \xB7 " + (left2 > 0 ? tr("short Pro ends in {1} d", left2) : tr("short Pro has ended")) : ""}</div>
      ${warn}
      ${status === "pending" ? `<div class="row" style="margin-top:10px;gap:8px"><button class="btn" data-pok="${c.id}">${tr("Received, confirm")}</button><button class="btn ghost" data-pno="${c.id}">${tr("Not received")}</button></div>` : ""}
    </div>`;
    };
    bd.innerHTML = `<div class="row" style="gap:24px;margin-bottom:6px"><div><div class="stat">${j.pending || 0}</div>${tr("to confirm")}</div><div><div class="stat" style="font-size:20px">${esc(month)}</div>${tr("confirmed this month")}</div></div>
    <div class="row">${tab("pending", tr("To confirm"))}${tab("approved", tr("Confirmed"))}${tab("rejected", tr("Rejected"))}</div>
    <p style="color:var(--muted);font-size:13px">${status === "pending" ? j.claims.length ? tr("Open Revolut, find a payment of this amount, then confirm it here. The customer already has Pro for 7 days; confirming gives the full month or year.") : tr("Nothing to confirm. New payments show here and KC tells you.") : ""}</p>
    ${j.claims.map(card).join("")}`;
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
  fromLink();
  gate();
  loaded(start);
  window.kcAccount = { on: true, user: () => A, open: openAccount, customers: openCustomers, errors: openErrors, payments: openPayments, context, finish: done };
})();
