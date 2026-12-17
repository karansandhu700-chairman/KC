(function() {
  "use strict";
  if (window.__kcAccount) return;
  window.__kcAccount = true;
  const C = window.KC_CONFIG || {};
  const CFG = { url: C.accountsUrl || "", clientId: C.googleClientId || "" };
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
  }
  let A = load();
  async function call(action, data) {
    let r, j;
    try {
      r = await fetch(CFG.url, { method: "POST", body: JSON.stringify(Object.assign({ action }, data || {})) });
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
#kcGate{position:fixed;inset:0;z-index:100000;background:var(--bg,#fff);color:var(--text,#111);display:flex;align-items:flex-start;justify-content:center;padding:24px;overflow:auto}
#kcGate .g-card{width:100%;max-width:380px;text-align:center;margin:auto 0}
#kcGate .g-logo{width:64px;height:64px;margin:0 auto 14px;border-radius:18px;background:var(--accent,#2f5bd3);color:var(--accentText,#fff);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px}
#kcGate h1{font-size:26px;margin:0 0 6px;letter-spacing:-.02em}
#kcGate .g-sub{color:var(--muted,#666);margin:0 0 22px;font-size:15px}
#kcGate .g-google{display:flex;justify-content:center;min-height:44px;margin-bottom:14px}
#kcGate .g-google:empty{display:none}
#kcGate [hidden]{display:none!important}
#kcGate .g-or{display:flex;align-items:center;gap:10px;color:var(--muted,#666);font-size:12px;margin:8px 0 14px}
#kcGate .g-or:before,#kcGate .g-or:after{content:"";flex:1;height:1px;background:var(--line,#ddd)}
#kcGate .g-f{text-align:start;margin-bottom:12px}
#kcGate .g-f label{display:block;font-size:13px;font-weight:600;color:var(--text,#111);margin:0 0 5px 2px}
#kcGate input{width:100%;box-sizing:border-box;font-size:16px;padding:13px 14px;border:1px solid var(--line,#ccc);border-radius:12px;background:transparent;color:inherit}
#kcGate input:focus-visible{outline:2px solid var(--accent,#2f5bd3);outline-offset:1px}
#kcGate .g-val{list-style:none;padding:0;margin:0 auto 22px;text-align:start;display:grid;gap:9px;max-width:330px}
#kcGate .g-val li{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;line-height:1.4}
#kcGate .g-val svg{flex:none;width:18px;height:18px;margin-top:1px;color:var(--accent,#2f5bd3)}
#kcGate button.g-btn{width:100%;border:0;border-radius:999px;padding:14px;font-size:16px;font-weight:700;background:var(--text,#111);color:var(--bg,#fff)}
#kcGate button.g-link{background:none;border:0;color:var(--accent,#2f5bd3);font-size:14px;margin-top:6px;min-height:44px;padding:10px 12px}
#kcGate .g-err{color:#e5484d;font-size:14px;line-height:1.45;margin:10px 0 0}
#kcGate .g-err:empty{display:none}
#kcGate .g-priv{font-size:12px;color:var(--muted,#666);line-height:1.5;margin-top:18px;text-align:left}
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
  const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  let gateEl = null;
  function gate() {
    if (A && A.session) {
      if (gateEl) {
        gateEl.remove();
        gateEl = null;
      }
      return;
    }
    if (gateEl) return;
    gateEl = document.createElement("div");
    gateEl.id = "kcGate";
    gateEl.innerHTML = `<div class="g-card">
    <div class="g-logo">KC</div>
    <h1 id="gTitle">${tr("Create your KC account")}</h1>
    <p class="g-sub" id="gSub">${tr("Free. Use your own email and make your own password. The same login works on the website, Android and iPhone.")}</p>
    <ul class="g-val" id="gVal">${["Chat, write and research in any language", "Build websites and apps, and watch them live", "Make images, posters and videos"].map((x) => `<li>${TICK}<span>${tr(x)}</span></li>`).join("")}</ul>
    <div class="g-google" id="gGoogle"></div>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false">
      <div class="g-f" id="gNameF"><label for="gName">${tr("Your name (optional)")}</label><input id="gName" autocomplete="name"></div>
      <div class="g-f"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" required></div>
      <div class="g-f" id="gCodeF" hidden><label for="gCode">${tr("Recovery code")}</label><input id="gCode" autocomplete="off" autocapitalize="characters"></div>
      <div class="g-f"><label for="gPw" id="gPwL">${tr("Make a password (8+ characters)")}</label><input id="gPw" type="password" autocomplete="new-password" required></div>
      <button class="g-btn" id="gGo" type="submit">${tr("Create account")}</button>
      <div class="g-err" id="gErr" role="alert"></div>
    </form>
    <button class="g-link" id="gSwap">${tr("Already have an account? Sign in")}</button><br>
    <button class="g-link" id="gForgot" hidden>${tr("Forgot password?")}</button>
    <div id="gRec" hidden><p><b>${tr("Save your recovery code")}</b></p><p class="g-sub" style="margin-bottom:10px">${tr("If you forget your password, this code lets you set a new one. It is shown only once. Write it down or screenshot it.")}</p>
      <div id="gRecCode" style="font:700 20px/1.6 ui-monospace,Menlo,monospace;letter-spacing:1px;border:1px solid var(--line,#ccc);border-radius:14px;padding:12px;margin-bottom:14px;user-select:all;-webkit-user-select:all"></div>
      <button class="g-btn" id="gRecOk">${tr("I've saved it")}</button></div>
    <p class="g-priv">${tr("KC keeps your email, name, country, language and plan so we can run your account and support you. Your password is stored only as a scrambled hash. Your chats stay on your phone and are never uploaded. You can delete your account any time in the menu, under Account.")}</p>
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
        signup: ["Create your KC account", "Free. Use your own email and make your own password. The same login works on the website, Android and iPhone.", "Create account", "Already have an account? Sign in", "Make a password (8+ characters)"],
        login: ["Sign in to KC", "Use the email and password you made for KC.", "Sign in", "New to KC? Create an account", "Your password"],
        reset: ["Set a new password", "Type your email, the recovery code you saved, and a new password.", "Save new password", "Back to sign in", "New password (8+ characters)"]
      }[m];
      q("#gTitle", gateEl).textContent = tr(T[0]);
      q("#gSub", gateEl).textContent = tr(T[1]);
      q("#gGo", gateEl).textContent = tr(T[2]);
      q("#gSwap", gateEl).textContent = tr(T[3]);
      q("#gPwL", gateEl).textContent = tr(T[4]);
      q("#gPw", gateEl).autocomplete = m === "login" ? "current-password" : "new-password";
      q("#gNameF", gateEl).hidden = q("#gVal", gateEl).hidden = m !== "signup";
      q("#gCodeF", gateEl).hidden = m !== "reset";
      q("#gForgot", gateEl).hidden = m !== "login";
    };
    q("#gSwap", gateEl).onclick = () => show(mode === "signup" ? "login" : mode === "login" ? "signup" : "login");
    q("#gForgot", gateEl).onclick = () => show("reset");
    q("#gForm", gateEl).addEventListener("submit", async () => {
      const email = q("#gEmail", gateEl).value.trim(), pw = q("#gPw", gateEl).value;
      err("");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(tr("Type a valid email."));
      if (pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      const go = q("#gGo", gateEl);
      try {
        go.disabled = true;
        const base = Object.assign({ email, password: pw }, context());
        const j = mode === "signup" ? await call("signup", Object.assign(base, { name: q("#gName", gateEl).value.trim() })) : mode === "login" ? await call("login", base) : await call("resetPassword", Object.assign(base, { code: q("#gCode", gateEl).value }));
        q("#gPw", gateEl).value = "";
        if (j.recovery) {
          q("#gForm", gateEl).hidden = q("#gSwap", gateEl).hidden = q("#gForgot", gateEl).hidden = true;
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
    googleButton();
  }
  function googleButton() {
    if (!CFG.clientId) return;
    const draw = () => {
      try {
        google.accounts.id.initialize({ client_id: CFG.clientId, callback: async (r) => {
          try {
            const j = await call("google", Object.assign({ idToken: r.credential }, context()));
            done(j);
          } catch (e) {
            const el = gateEl && q("#gErr", gateEl);
            if (el) el.textContent = e.message;
          }
        } });
        const box = gateEl && q("#gGoogle", gateEl);
        if (box) google.accounts.id.renderButton(box, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 320 });
        const or = gateEl && q("#gOr", gateEl);
        if (or) or.hidden = false;
      } catch (e) {
      }
    };
    if (window.google && google.accounts) return draw();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = draw;
    document.head.appendChild(s);
  }
  function done(j) {
    A = { session: j.session, email: j.email, name: j.name || "", owner: !!j.owner, ping: Date.now() };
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
  function openAccount() {
    const s = sheetEl("kcAccount", tr("Account"));
    q(".bd", s).innerHTML = `<p><b>${esc(A.name || A.email)}</b><br><span style="color:var(--muted)">${esc(A.email)}</span></p>
    <div class="row"><button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button><button class="btn ghost" data-a="del" style="color:#d33">${tr("Delete my account")}</button></div>
    <p style="font-size:12.5px;color:var(--muted)">${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p>`;
    q(".bd", s).onclick = async (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      if (b.dataset.a === "pw") {
        const old = prompt(tr("Your current password"));
        if (old === null) return;
        const nw = prompt(tr("New password (8+ characters)"));
        if (!nw) return;
        try {
          await call("changePassword", { session: A.session, old, password: nw });
          say(tr("Password changed"));
        } catch (err) {
          say(err.message);
        }
      }
      if (b.dataset.a === "out") {
        save(null);
        A = null;
        s.classList.remove("show");
        nav();
        gate();
      }
      if (b.dataset.a === "del") {
        if (!confirm(tr("Delete your KC account? This cannot be undone."))) return;
        try {
          await call("deleteAccount", { session: A.session });
          save(null);
          A = null;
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
    const pc = Math.max(j.head.indexOf("Plan"), 0), pro = j.rows.filter((r) => /^Pro/.test(r[pc] || "")).length;
    bd.innerHTML = `<div class="row" style="gap:24px"><div><div class="stat">${j.rows.length}</div>${tr("customers")}</div><div><div class="stat">${pro}</div>${tr("on Pro")}</div></div>
      <div class="row"><button class="btn" data-a="pdf">${tr("Download PDF")}</button></div>
      <div style="overflow:auto"><table><thead><tr>${j.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${j.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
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
      const h = c.history || { claims: 1, rejected: 0 }, left = Math.ceil((c.provisional_until - Date.now()) / 864e5);
      const warn = h.rejected ? `<div style="color:#e5a33a;font-size:12.5px;margin-top:4px">${tr("Rejected before: {1} time(s). Check carefully.", h.rejected)}</div>` : "";
      return `<div class="kc-pay" data-id="${c.id}" style="border:1px solid var(--line,#3333);border-radius:14px;padding:12px 14px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:20px">${esc(money(c.amount, c.currency))}</b><span style="color:var(--muted);font-size:12.5px">${esc(agoTxt(c.created_at))}</span></div>
      <div style="margin-top:2px;word-break:break-all">${esc(c.email)}</div>
      <div style="color:var(--muted);font-size:12.5px;margin-top:2px">${c.plan === "year" ? tr("Yearly") : tr("Monthly")} \xB7 ${h.claims} ${tr("payment(s) so far")}${status === "pending" ? " \xB7 " + (left > 0 ? tr("short Pro ends in {1} d", left) : tr("short Pro has ended")) : ""}</div>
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
      if (noB) {
        const c = (j.claims || []).find((x) => x.id === id) || {};
        const sure = typeof window.approve === "function" ? await window.approve({ tag: tr("Payments"), who: c.email || "", title: tr("Reject this payment? Pro is switched off for this person."), rows: [[tr("Amount"), money(c.amount, c.currency)]], ok: tr("Yes, reject"), no: tr("Keep it") }) : true;
        if (!sure) return;
      }
      const kept = { ...j, claims: j.claims.slice() }, now = { ...j, claims: j.claims.filter((c) => c.id !== id), pending: Math.max(0, (j.pending || 1) - 1) };
      LAST["pay-pending"] = now;
      payBadge(now.pending);
      drawPayments(bd, status, now);
      delete LAST["pay-approved"];
      delete LAST["pay-rejected"];
      say(okB ? tr("Confirmed. Their full Pro is on.") : tr("Rejected. Pro is off for them."));
      try {
        await call(okB ? "approvePayment" : "rejectPayment", { session: A.session, id });
      } catch (err) {
        LAST["pay-pending"] = kept;
        payBadge(kept.pending);
        if (bd.isConnected) drawPayments(bd, status, kept);
        say(err.message);
      }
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
    acc.hidden = !A;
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
  function start() {
    nav();
    gate();
    if (A && A.session && Date.now() - (A.ping || 0) > 6 * 36e5) {
      call("ping", Object.assign({ session: A.session }, context())).then((j) => {
        A.owner = !!j.owner;
        A.ping = Date.now();
        save(A);
        nav();
      }).catch(() => {
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else setTimeout(start, 0);
  window.kcAccount = { on: true, user: () => A, open: openAccount, customers: openCustomers, errors: openErrors, payments: openPayments };
})();
