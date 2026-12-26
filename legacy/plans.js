(function() {
  "use strict";
  if (window.__kcPlans) return;
  window.__kcPlans = true;
  const N = window.KCNative || null;
  let STORE = false, OFFERS = null, OFFERR = "";
  const KEY = "kc-plan-v1";
  const TIERS = [
    { id: "free", name: "Free", price: { usd: 0, inr: 0, eur: 0, gbp: 0, aed: 0 }, kind: "" },
    { id: "pro", name: "Pro", price: { usd: 5, inr: 299, eur: 5, gbp: 4, aed: 19 }, kind: "month" },
    { id: "proyear", name: "Pro yearly", price: { usd: 49, inr: 2999, eur: 49, gbp: 39, aed: 179 }, kind: "year" }
  ];
  const CURS = { USD: { k: "usd", sym: "$", loc: "en-US" }, EUR: { k: "eur", sym: "\u20AC", loc: "de-DE" }, GBP: { k: "gbp", sym: "\xA3", loc: "en-GB" }, INR: { k: "inr", sym: "\u20B9", loc: "en-IN" }, AED: { k: "aed", sym: "AED ", loc: "en-AE" } };
  const EURO = /^(AT|BE|CY|DE|EE|ES|FI|FR|GR|HR|IE|IT|LT|LU|LV|MT|NL|PT|SI|SK)$/;
  function guessCur() {
    try {
      const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
      for (const l of langs) {
        const r = (String(l).split("-")[1] || "").toUpperCase();
        if (!r) continue;
        if (r === "IN") return "INR";
        if (r === "GB") return "GBP";
        if (r === "AE") return "AED";
        if (EURO.test(r)) return "EUR";
        return "USD";
      }
    } catch (e) {
    }
    return "USD";
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && typeof d === "object") {
        const o = Object.assign({ pro: false, sync: false, used: {} }, d);
        if (!CURS[o.cur] || !o.curSet) o.cur = guessCur();
        return o;
      }
    } catch (e) {
    }
    return { pro: false, sync: false, cur: guessCur(), used: {} };
  }
  let D = load();
  const LIC_PUB = { kty: "EC", crv: "P-256", x: "RW8W4T6wRp0ye1j511iMS05SH_MT6j92iXo8F5pjCTk", y: "CJDC-ipz4Ld6nEzlY9QoZ0sfXn8TuRFNqQQeFwAhQ2Q" };
  const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  async function verify(code) {
    try {
      const m = /^KC-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code || "").replace(/\s+/g, ""));
      if (!m || !(window.crypto && crypto.subtle)) return null;
      const key = await crypto.subtle.importKey("jwk", LIC_PUB, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64u(m[2]), new TextEncoder().encode(m[1]));
      if (!ok) return null;
      const p = JSON.parse(new TextDecoder().decode(b64u(m[1])));
      if (!p || p.t !== "pro") return null;
      if (p.x && (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) > p.x) p.expired = true;
      return p;
    } catch (e) {
      return null;
    }
  }
  const today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const TRIAL = 3 * 864e5;
  if (!D.trialStart && !D.lic) {
    D.trialStart = Date.now();
    save();
  }
  function trialEnds() {
    const v = D.trialStart;
    if (!v) return 0;
    const at = typeof v === "number" ? v : Date.parse(v + "T23:59:59Z");
    return at ? at + TRIAL : 0;
  }
  function trialDaysLeft() {
    if (!D.trialStart) return -1;
    return Math.max(0, Math.min(3, Math.ceil((trialEnds() - Date.now()) / 864e5)));
  }
  function inTrial() {
    return !D.lic && trialDaysLeft() > 0;
  }
  function trialExpired() {
    return !!D.trialStart && trialDaysLeft() === 0 && !D.lic;
  }
  D.pro = inTrial();
  verify(D.lic).then((p) => {
    D.pro = !!(p && !p.expired) || inTrial();
    D.licFor = p ? p.n : "";
    D.licUntil = p && p.x || "";
    D.licExpired = !!(p && p.expired);
    D.licYear = !!(p && p.p === "y");
    if (!D.pro) D.sync = false;
    save();
    if (sheet.classList.contains("show")) render();
  });
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch (e) {
    }
  }
  function say(t) {
    try {
      if (typeof toast === "function") toast(t);
    } catch (e) {
    }
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const tr = (k, ...a) => window.kcI18n ? window.kcI18n.t(k, ...a) : a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
  const q = (s, r) => (r || document).querySelector(s);
  const FREE_LIMITS = { chat: 25, file: 3, image: 3 };
  const GATED = { studio: "Studio", earn: "Earn desk", sync: "Sync", resume: "This CV design" };
  function has(feature) {
    if (feature === "sync") return D.pro && D.sync;
    return D.pro;
  }
  function boss() {
    try {
      const u = window.kcAccount && kcAccount.user && kcAccount.user();
      return !!(u && u.owner && u.session);
    } catch (_) {
      return false;
    }
  }
  function need(feature) {
    if (boss()) return true;
    if (has(feature)) return true;
    say(tr("{1} is part of KC Pro.", tr(GATED[feature] || "This")));
    open();
    return false;
  }
  function bump(kind, n) {
    const d = today();
    if (D.used.d !== d) D.used = { d };
    D.used[kind] = (D.used[kind] || 0) + (n || 1);
    save();
    return D.used[kind];
  }
  function giveBack(kind, n) {
    if (D.used.d === today() && D.used[kind] > 0) {
      D.used[kind] = Math.max(0, D.used[kind] - (n || 1));
      save();
    }
  }
  function usedToday(kind) {
    return D.used.d === today() ? D.used[kind] || 0 : 0;
  }
  function limitLeft(kind) {
    if (D.pro) return Infinity;
    const cap = FREE_LIMITS[kind];
    if (!cap) return Infinity;
    return Math.max(0, cap - usedToday(kind));
  }
  function useOrWall(kind, n) {
    if (D.pro) {
      bump(kind, n);
      return true;
    }
    const cap = FREE_LIMITS[kind];
    if (!cap) {
      bump(kind);
      return true;
    }
    const left = cap - usedToday(kind);
    if (left >= (n || 1)) {
      bump(kind, n);
      return true;
    }
    if (left > 0) {
      say(tr("A job for KC agent uses {1} messages, and you have {2} left today.", n, left));
      if (!N || STORE) open();
      return false;
    }
    showUpgradeWall(kind, cap);
    return false;
  }
  function showUpgradeWall(kind, cap) {
    const canBuy = !N || STORE;
    const msg = canBuy ? { chat: "You've used today's {1} free messages. Pro has 300 a day.", file: "You've made today's {1} free files. Pro has no daily limit.", image: "You've made today's {1} free images. Pro has no daily limit." } : { chat: "You've used today's {1} free messages. They start again tomorrow.", file: "You've made today's {1} free files. They start again tomorrow.", image: "You've made today's {1} free images. They start again tomorrow." };
    say(tr(msg[kind] || msg.chat, cap));
    if (canBuy) open();
  }
  const css = document.createElement("style");
  css.textContent = `
#plans .bd{overflow-y:auto;padding:4px max(16px,calc((100% - 680px)/2)) 20px}
.pw-status{border:1px solid var(--accent);border-radius:12px;padding:10px 14px;margin:0 0 14px;font-size:14px;line-height:1.5}
.pw-status.warn{border-color:#e5a50a}
.pw-agree{display:flex;gap:12px;align-items:flex-start;margin:0 0 14px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;line-height:1.5;cursor:pointer}html:root body .pw-agree input[type=checkbox].tog{-webkit-appearance:none;appearance:none;width:24px;height:24px;flex:none;margin:0;border:2px solid var(--muted);border-radius:7px;background:transparent;cursor:pointer}html:root body .pw-agree input[type=checkbox].tog::after{content:none}html:root body .pw-agree input[type=checkbox].tog:checked{border-color:var(--accent);background:var(--accent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2315161a' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12.5 4.6 4.6L19 7.6'/%3E%3C/svg%3E") center/18px no-repeat}.pw-agree.miss{border-color:#e5a50a}
.pw-status b{display:block}
.pw-seg{display:flex;background:var(--hover);border-radius:999px;padding:4px;margin:0 0 14px}
.pw-seg button{flex:1;border:0;background:none;border-radius:999px;padding:10px 6px;font-size:14px;font-weight:600;color:var(--muted)}
.pw-seg button.on{background:var(--bg,#fff);color:inherit;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.pw-seg i{font-style:normal;font-size:12px;color:var(--accent);font-weight:600}
.pw-table{border:1px solid var(--line);border-radius:20px;padding:6px 16px;margin:0 0 14px}
.pw-row{display:grid;grid-template-columns:1fr 70px 80px;column-gap:6px;align-items:center;min-height:46px;font-size:14px;line-height:1.35}
.pw-row .c{display:flex;justify-content:center;text-align:center;color:var(--muted)}
.pw-row .c.pro{color:var(--accent)}
.pw-head{color:var(--muted);font-weight:600}
.pw-head span:not(:first-child){text-align:center;font-size:14px}
.pw-head .pro{color:var(--accent)}
.pw-ai{border:1px solid var(--line);border-radius:20px;padding:12px 16px;margin:0 0 16px;font-size:14px;line-height:1.5}
.pw-ai>b{display:block;font-size:16px;margin-bottom:6px}
.pw-ai-row{display:flex;gap:10px;margin:8px 0}
.pw-ai-row b{display:block}
.pw-ai .dot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:6px}
.dot.g{background:#2ea043}.dot.y{background:#e5a50a}
.pw-ai p{margin:8px 0 0;color:var(--muted)}
.pw-cta{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:999px;padding:16px;font-size:16px;font-weight:600;background:var(--text,#111);color:var(--bg,#fff);text-decoration:none}
.pw-fine{text-align:center;font-size:14px;color:var(--muted);margin:10px 0 12px}
.pw-pay .pl-steps{margin-bottom:12px}
.pw-foot{margin-top:18px}
.pl-note{font-size:12px;color:var(--muted);line-height:1.5;margin:8px 0 0}
.pl-why{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 14px;font-size:14px;line-height:1.55}
.pl-why b{display:block;margin-bottom:4px}
.pl-seg{display:flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;max-width:320px;margin:0 0 14px}
.pl-seg button{flex:1;padding:7px 4px;border:0;background:none;color:var(--muted);font-size:14px;font-weight:600}
.pl-seg button.on{background:var(--accent);color:var(--accentText)}
.pl-card{border:1px solid var(--line);border-radius:12px;padding:14px;margin:0 0 10px;background:var(--hover)}
.pl-card.now{border-color:var(--accent)}
.pl-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.pl-name{font-size:16px;font-weight:600}
.pl-price{margin-inline-start:auto;font-size:18px;font-weight:600;font-variant-numeric:tabular-nums}
.pl-per{font-size:12px;color:var(--muted);font-weight:400}
.pl-line{color:var(--muted);font-size:14px;margin:5px 0 10px;line-height:1.45}
.pl-has{list-style:none;padding:0;margin:0 0 12px}
.pl-has li{font-size:14px;line-height:1.5;padding-inline-start:20px;position:relative}
.pl-has li:before{content:"";position:absolute;inset-inline-start:4px;top:7px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.pl-has li.no{color:var(--muted)}
.pl-has li.no:before{background:none;border:1px solid var(--muted);width:6px;height:6px}
.pl-tag{font-size:12px;font-weight:600;color:var(--accent);border:1px solid var(--accent);border-radius:999px;padding:1px 8px}
.pl-test{border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin:0 0 14px;font-size:14px;color:var(--muted);line-height:1.5}
.pl-use{display:flex;gap:10px;margin:0 0 14px}
.pl-use div{flex:1;border:1px solid var(--line);border-radius:12px;padding:10px}
.pl-use b{display:block;font-size:18px;font-variant-numeric:tabular-nums}
.pl-use span{font-size:12px;color:var(--muted)}
.pl-steps{margin:0 0 12px;padding-inline-start:20px;font-size:14px;line-height:1.55}
.pl-code{display:flex;gap:8px;margin-top:10px}
.pl-code input{flex:1;min-width:0;font:16px ui-monospace,monospace;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg,transparent);color:inherit}
`;
  document.head.appendChild(css);
  const sheet = document.createElement("div");
  sheet.className = "sheet";
  sheet.id = "plans";
  sheet.setAttribute("data-size", "full");
  sheet.innerHTML = `<div class="card">
  <div class="hd"><div><b>Plans</b></div><button class="iconbtn" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="bd" id="plansBody"></div></div>`;
  document.body.appendChild(sheet);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-close]")) sheet.classList.remove("show");
  });
  const step = (w) => {
    try {
      kcStep(w);
    } catch (_) {
    }
  };
  function open() {
    step("plans");
    PAYING = false;
    if (D.licYear) PICK = "proyear";
    cardCheck();
    if (!N) subCheck();
    render();
    sheet.classList.add("show");
    storeOpen();
  }
  const nav = document.createElement("button");
  nav.className = "navitem";
  nav.id = "plansNav";
  nav.type = "button";
  nav.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 14.6 9l6 .9-4.3 4.2 1 6-5.3-2.8L6.7 20l1-6L3.4 9.9 9.4 9z"/></svg>Plans';
  const after = q("#earnNav") || q("#agentNav");
  if (after && after.parentNode) after.parentNode.insertBefore(nav, after.nextSibling);
  nav.onclick = () => {
    open();
    try {
      if (typeof closeSide === "function") closeSide();
    } catch (e) {
    }
  };
  function ANNUAL() {
    const c = CURS[D.cur] || CURS.USD, p = (id) => TIERS.find((t) => t.id === id).price[c.k] || 0;
    return tr("Save {1}", c.sym + (p("pro") * 12 - p("proyear")).toLocaleString(c.loc));
  }
  function money(t) {
    const c = CURS[D.cur] || CURS.USD;
    return c.sym + Number(t.price[c.k] || 0).toLocaleString(c.loc);
  }
  function price(t) {
    if (!t.price.usd) return "Free";
    const v = money(t);
    return v;
  }
  let CARD = null, PROAI = 0;
  function accounts() {
    const url = window.KC_CONFIG && window.KC_CONFIG.accountsUrl, me = window.kcAccount && window.kcAccount.user && window.kcAccount.user();
    return { url, me };
  }
  async function srv(action, extra) {
    const a = accounts();
    if (!a.url) throw new Error("no server");
    const body = Object.assign({ action, session: a.me && a.me.session }, extra || {});
    if (window.kcIdem && !body.idem) body.idem = window.kcIdem(action, extra);
    const r = await fetch(a.url, { method: "POST", body: JSON.stringify(body) });
    return r.json();
  }
  function cardCheck() {
    if (CARD !== null) return;
    CARD = false;
    let c = null;
    try {
      c = JSON.parse(localStorage.getItem("kc-pay-config") || "null");
    } catch (_) {
    }
    if (c) {
      CARD = !!c.card;
      PROAI = Number(c.proAI) || 0;
    }
    srv("payConfig").then((j) => {
      if (!j || j.ok === false) return;
      const was = CARD + "|" + PROAI;
      CARD = !!j.card;
      PROAI = j.proAI ? Number(j.proLimit) || 0 : 0;
      try {
        localStorage.setItem("kc-pay-config", JSON.stringify({ card: CARD, proAI: PROAI, t: Date.now() }));
      } catch (_) {
      }
      if (was !== CARD + "|" + PROAI && sheet.classList.contains("show")) render();
    }).catch(() => {
    });
  }
  let SUB = null;
  function subCheck() {
    const a = accounts();
    if (!a.me || !a.me.session) return;
    srv("subscription").then((j) => {
      SUB = j && j.sub || null;
      if (sheet.classList.contains("show")) render();
    }).catch(() => {
    });
  }
  const REVOLUT_LINK = "https://revolut.me/kittiz0f9";
  function held(t) {
    return t.id === "free" ? !D.pro : t.id === "pro" || t.id === "proyear" ? D.pro && t.id === (D.licYear ? "proyear" : "pro") : D.sync && D.pro;
  }
  function daysLeft() {
    if (!D.licUntil) return Infinity;
    return Math.ceil((/* @__PURE__ */ new Date(D.licUntil + "T23:59:59") - /* @__PURE__ */ new Date()) / 864e5);
  }
  const ROWS = [
    ["AI chat", "25/day", "300/day"],
    ["File exports (PDF, Word, Excel)", "3/day", "No KC limit"],
    ["AI image generation", "3/day", "No KC limit"],
    ["Websites and apps in Code", true, true],
    ["AI agents", true, true],
    ["KC agent while KC is closed", "1 job", "5 jobs"],
    ["Your own API keys, no markup", true, true],
    ["CV builder", "1 design", "All designs"],
    ["Match your CV to a job", false, true],
    ["Studio: plan, build and spec", false, true]
  ];
  const TICK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>';
  let PICK = "pro", PAYING = false, AGREE = false;
  const AGREED = "Start Pro now. If I withdraw within 14 days, I get my money back minus the days already used.";
  function withdrawOpen() {
    (window.kcWithdraw ? Promise.resolve() : loadScript("legacy/kc-withdraw.js?v=1")).then(() => kcWithdraw.open({ sheet: window.kcAccount.sheet, signed: () => {
      const m = accounts().me;
      return !!(m && m.session);
    }, ask: async (a, o) => {
      const j = await srv(a, o);
      if (!j || !j.ok) throw new Error(j && j.error || "KC's server didn't answer properly. Please try again in a minute.");
      return j;
    } })).catch((e) => say(e.message));
  }
  const useHtml = () => {
    const u = usedToday, L = FREE_LIMITS;
    return `<div class="pl-use"><div><b>${u("chat")}/${L.chat}</b><span>${tr("Messages")}</span></div><div><b>${u("file")}/${L.file}</b><span>${tr("Files")}</span></div><div><b>${u("image")}/${L.image}</b><span>${tr("Images")}</span></div></div>`;
  };
  const cell = (v) => v === true ? TICK : v === false ? "\u2013" : "<small>" + esc(tr(v)) + "</small>";
  const tableHtml = () => {
    const rows = PROAI ? [ROWS[0], ["KC 1 Max", "1/day", PROAI + "/day"]].concat(ROWS.slice(1)) : ROWS;
    return `<div class="pw-table"><div class="pw-row pw-head"><span>${tr("Features")}</span><span>${tr("Free")}</span><span class="pro">Pro</span></div>
    ${rows.map((r) => `<div class="pw-row"><span>${tr(r[0])}</span><span class="c">${cell(r[1])}</span><span class="c pro">${cell(r[2])}</span></div>`).join("")}</div>`;
  };
  function renderApp() {
    const lic = D.pro && D.lic, store = !!OFFERS;
    let h = `<div class="pw-hero kd-scene kd-w-blue"><div><h2>${lic ? tr("You have KC Pro") : STORE ? tr("Get KC Pro") : tr("Your plan")}</h2></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>`;
    if (lic) h += `<div class="pw-status"><b>${tr("You have Pro")}</b><span>${tr("Licensed to {1}. Thank you.", esc(D.licFor || ""))}${D.licUntil ? " " + tr("Pro until {1}.", esc(D.licUntil)) : ""}</span></div>`;
    else if (inTrial()) h += `<div class="pw-status"><b>${tr("Free Pro trial, days left: {1}", trialDaysLeft())}</b><span>${tr("Everything in Pro is on. After the trial KC stays free, with daily limits.")}${PROAI ? " KC 1 Max: " + tr("1 free try a day.") : ""}</span></div>`;
    if (!D.pro) h += `<p class="pl-note" style="margin:0 0 8px">${tr("Used today")}</p>` + useHtml();
    if (STORE) {
      h += tableHtml();
      if (!lic) {
        if (store) h += `<div class="pw-seg pw-plans" role="radiogroup" aria-label="${tr("Plans")}">
        ${OFFERS.month ? `<button data-pick="pro" role="radio" aria-checked="${PICK === "pro"}" class="${PICK === "pro" ? "on" : ""}"><span>${tr("Monthly")}</span><b>${esc(OFFERS.month)}</b><small>/ ${tr("month")}</small></button>` : ""}
        ${OFFERS.year ? `<button data-pick="proyear" role="radio" aria-checked="${PICK === "proyear"}" class="${PICK === "proyear" ? "on" : ""}"><span>${tr("Yearly")}</span><b>${esc(OFFERS.year)}</b><small>/ ${tr("year")}</small></button>` : ""}</div>
        <button class="pw-cta" data-act="storebuy">${tr("Get KC Pro")}</button>
        <p class="pw-fine">${tr("Renews by itself until you cancel in your phone's subscription settings.")}</p>`;
        else h += `<p class="pw-fine">${OFFERR ? esc(OFFERR) : tr("Loading prices\u2026")}</p>`;
      }
      h += `<div class="pw-foot"><div class="row" style="justify-content:center"><button class="btn ghost" data-act="storerestore">${tr("Restore purchases")}</button>${lic ? `<button class="btn ghost" data-act="storemanage">${tr("Manage subscription")}</button>` : ""}</div>
      <p class="pw-fine"><a href="#" data-act="terms">${tr("Terms of Service")}</a> \xB7 <a href="#" data-act="privacy">${tr("Privacy Policy")}</a></p></div>`;
    }
    q("#plansBody").innerHTML = h;
  }
  async function storeId() {
    const a = accounts();
    if (!a.me || !a.me.session) throw new Error(tr("Sign in so Pro turns on for your account"));
    const j = await srv("storeUser");
    if (!j || !j.ok) throw new Error(j && j.error || tr("Something went wrong. Please try again."));
    return j.id;
  }
  async function storeOpen() {
    if (!N) return;
    try {
      const f = await N.call("features");
      STORE = !!(f && f.iap);
    } catch (_) {
      STORE = false;
    }
    document.documentElement.classList.toggle("kc-store", STORE);
    if (sheet.classList.contains("show")) renderApp();
    if (!STORE || OFFERS) return;
    try {
      OFFERS = await N.call("offers", { user: await storeId() });
      OFFERR = "";
      if (!OFFERS.month && OFFERS.year) PICK = "proyear";
    } catch (e) {
      OFFERR = e.message;
    }
    if (sheet.classList.contains("show")) renderApp();
  }
  async function storeAct(act, btn) {
    btn.disabled = true;
    try {
      const user = await storeId();
      if (act === "storemanage") await N.call("manage", { user });
      else {
        const r = act === "storebuy" ? await N.call("buy", { user, plan: PICK === "proyear" ? "year" : "month" }) : await N.call("restore", { user });
        if (act === "storerestore" && !r.active) say(tr("There is nothing to restore on this store account."));
        else if (r.bought || r.active) {
          try {
            localStorage.setItem("kc-card-pending", String(Date.now()));
          } catch (_) {
          }
          say(tr("Turning Pro on\u2026"));
          pickUpLicence(15);
        }
      }
    } catch (e) {
      say(e.message);
    }
    btn.disabled = false;
  }
  function render() {
    if (N) {
      renderApp();
      return;
    }
    const t = TIERS.find((x) => x.id === PICK) || TIERS[1], amt = money(t), left = daysLeft();
    let h = `<div class="pw-hero kd-scene kd-w-blue"><div><h2>${D.pro && left > 5 ? tr("You have KC Pro") : tr("Get KC Pro")}</h2><p>${tr("Build, code and run AI agents on your phone")}</p></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>`;
    if (inTrial()) {
      const tl = trialDaysLeft();
      h += `<div class="pw-status${tl <= 1 ? " warn" : ""}"><b>${tr("Free Pro trial, days left: {1}", tl)}</b>
      <span>${tr("Everything in Pro is on. After the trial KC stays free, with daily limits.")}${PROAI ? " KC 1 Max: " + tr("1 free try a day.") : ""}</span></div>`;
    } else if (D.pro && D.lic) {
      h += `<div class="pw-status${left <= 5 ? " warn" : ""}"><b>${left <= 5 ? tr("Pro ends on {1}.", esc(D.licUntil)) : tr("You have Pro")}</b>
      <span>${tr("Licensed to {1}. Thank you.", esc(D.licFor || "you"))}${D.licUntil && left > 5 ? " " + tr("Pro until {1}.", esc(D.licUntil)) : ""}${left <= 5 ? " " + tr("Pay again to keep it.") : ""}</span></div>`;
    } else if (trialExpired()) {
      h += `<div class="pw-status warn"><b>${tr("Your free trial has ended.")}</b><span>${tr("KC stays free with daily limits. Pro raises them.")}</span></div>`;
    } else if (D.licExpired) {
      h += `<div class="pw-status warn"><b>${tr("Your Pro has ended.")}</b><span>${tr("Pay again to keep it.")}</span></div>`;
    }
    if (!D.pro) h += useHtml();
    if (inTrial() || !D.pro || left <= 5) {
      const tm = TIERS.find((x) => x.id === "pro"), ty = TIERS.find((x) => x.id === "proyear");
      h += `<div class="pw-seg pw-plans" role="radiogroup" aria-label="${tr("Plans")}">
      <button data-pick="pro" role="radio" aria-checked="${PICK === "pro"}" class="${PICK === "pro" ? "on" : ""}"><span>${tr("Monthly")}</span><b>${tm ? money(tm) : ""}</b><small>/ ${tr("month")}</small></button>
      <button data-pick="proyear" role="radio" aria-checked="${PICK === "proyear"}" class="lift ${PICK === "proyear" ? "on" : ""}"><i>${ANNUAL()}</i><span>${tr("Yearly")}</span><b>${ty ? money(ty) : ""}</b><small>/ ${tr("year")}</small></button></div>`;
    }
    h += tableHtml();
    h += `<div class="pw-ai"><b>${tr("Who pays for the AI?")}</b>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free models")}</b>${tr("Work with no key and no payment. They have daily limits set by the provider.")}</div></div>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free keys")}</b>${tr("Google, Groq and others give free API keys. Paste one in Settings for faster models.")}</div></div>
      <div class="pw-ai-row"><span class="dot y"></span><div><b>${tr("Paid models")}</b>${tr("Top models like GPT, Claude and Gemini Pro charge for use. You add your own key and pay the provider directly, at their price. KC adds nothing on top.")}</div></div>
      ${PROAI ? `<div class="pw-ai-row"><span class="dot g"></span><div><b>KC 1 Max</b>${tr("Pro includes a top model on KC's account, up to {1} answers a day. After that, the free models keep answering.", String(PROAI))}</div></div>` : `<p>${tr("Pro pays for the app, not for AI usage. That is why it costs so little.")}</p>`}</div>`;
    if (inTrial() || !D.pro || left <= 5) {
      if (PAYING) {
        const stripeReady = CARD === true;
        h += `<div class="pw-pay">
        <label class="pw-agree"><input type="checkbox" class="tog" id="pwAgree" ${AGREE ? "checked" : ""}><span>${tr(AGREED)}</span></label>
        <div style="display:flex;flex-direction:column;gap:10px;margin:0 0 14px">`;
        if (stripeReady) h += `<button class="pw-cta" data-act="card" style="background:var(--accent);color:var(--accentText)">${tr("Pay {1} with Card / Apple Pay / Google Pay", amt)}</button>
        <p class="pw-fine" style="margin:-4px 0 4px">${PICK === "proyear" ? tr("Card renews by itself each year. Cancel any time.") : tr("Card renews by itself each month. Cancel any time.")}</p>`;
        h += `<a class="pw-cta" data-act="revolut" href="${esc(REVOLUT_LINK)}" target="_blank" rel="noopener" style="${stripeReady ? "background:var(--hover);color:inherit;border:1px solid var(--line)" : "background:var(--accent);color:var(--accentText)"}">${tr("Pay {1} with Revolut", amt)}</a>
        </div>
        <ol class="pl-steps"><li>${tr("Pay {1} on the Revolut page. Type the amount yourself.", amt)}</li><li>${tr("Put {1} in the note, so we can match your payment.", esc(accounts().me && accounts().me.email || tr("your KC email")))}</li><li>${tr("Come back to KC. Pro turns on by itself while we check the payment.")}</li></ol></div>`;
      } else {
        h += `<button class="pw-cta" data-act="pay">${tr("Upgrade for {1}", amt + (t.kind === "year" ? " / " + tr("year") : " / " + tr("month")))}</button>`;
      }
      h += `<p class="pw-fine">${CARD ? tr("Revolut: renews only when you pay again.") : tr("Renews only when you pay again. Nothing is charged automatically.")}</p>
      <div class="pl-code"><input id="plCode" placeholder="${tr("Have a code? KC-\u2026")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Licence code"><button class="btn ghost" data-act="code">${tr("Activate")}</button></div>`;
    }
    h += `<div class="pw-foot"><div class="pl-seg">${Object.keys(CURS).map((c) => `<button data-cur="${c}" class="${D.cur === c ? "on" : ""}">${c}</button>`).join("")}</div>
      ${SUB && SUB.status !== "canceled" ? `<button class="btn ghost" data-act="manage" style="width:100%;margin:0 0 10px">${tr("Manage card subscription")}</button>` : ""}
      <p class="pl-note">${CARD ? tr("Paying by card starts a subscription that renews by itself; cancel any time in Manage card subscription and Pro lasts to the end of what you paid for. Paying by Revolut lasts 31 days (monthly) or 366 days (yearly); pay again to renew.") : tr("Monthly Pro lasts 31 days from your code, yearly lasts 366 days. To renew, pay again and you get a new code. Nothing is ever charged automatically, so you stop simply by not paying.")}</p>
      <p class="pl-note">${tr("Payment is by Revolut on Revolut's own secure page. Your code works on any device.")}</p>
      <p class="pl-note">${tr("KC's own AI answers 300 questions a day with Pro. With your own API key there is no limit.")}</p>
      <p class="pl-note"><a href="terms.html" target="_blank" rel="noopener">${tr("Terms of Service")}</a> \xB7 <a href="#withdraw" data-act="withdraw">${tr("Withdraw from a purchase")}</a></p></div>`;
    q("#plansBody").innerHTML = h;
  }
  q("#plansBody").addEventListener("change", (e) => {
    if (e.target.id === "pwAgree") {
      AGREE = e.target.checked;
      e.target.closest("label").classList.remove("miss");
    }
  });
  q("#plansBody").addEventListener("click", async (e) => {
    const t = e.target.closest("[data-cur],[data-act],[data-pick]");
    if (!t) return;
    if (/^store/.test(t.dataset.act || "")) {
      storeAct(t.dataset.act, t);
      return;
    }
    if (t.dataset.act === "terms" || t.dataset.act === "privacy") {
      e.preventDefault();
      if (N) N.call("legal", { doc: t.dataset.act }).catch(() => {
      });
      return;
    }
    if (t.dataset.act === "withdraw") {
      e.preventDefault();
      withdrawOpen();
      return;
    }
    if ((t.dataset.act === "revolut" || t.dataset.act === "card") && !AGREE) {
      e.preventDefault();
      const c = q("#pwAgree");
      if (c) {
        c.focus();
        c.closest("label").classList.add("miss");
      }
      say("Tick the box above first");
      return;
    }
    if (t.dataset.act === "revolut") {
      try {
        localStorage.setItem("kc-pay-pending", JSON.stringify({ at: Date.now(), plan: PICK === "proyear" ? "year" : "month", agreed: true }));
      } catch (_) {
      }
      return;
    }
    if (t.dataset.pick) {
      PICK = t.dataset.pick;
      render();
      return;
    }
    if (t.dataset.act === "pay") {
      step("pay");
      PAYING = true;
      cardCheck();
      render();
      return;
    }
    if (t.dataset.act === "card" || t.dataset.act === "manage") {
      const a = accounts();
      if (!a.me || !a.me.session) {
        say("Sign in so Pro turns on for your account");
        try {
          window.kcAccount && window.kcAccount.open && window.kcAccount.open();
        } catch (_) {
        }
        return;
      }
      t.disabled = true;
      const was = t.textContent;
      t.textContent = tr("Opening the secure payment page\u2026");
      try {
        const j = await srv(t.dataset.act === "card" ? "checkout" : "billingPortal", { plan: PICK === "proyear" ? "year" : "month", cur: (D.cur || "USD").toLowerCase(), origin: location.origin, agreed: AGREE });
        if (j && j.ok && j.url) {
          try {
            localStorage.setItem("kc-card-pending", String(Date.now()));
          } catch (_) {
          }
          location.href = j.url;
          return;
        }
        say(j && j.error || "Couldn't open the payment page. Try again in a minute");
      } catch (_) {
        say(navigator.onLine === false ? "You're offline. Connect to the internet and try again." : "KC's server didn't answer properly. Please try again in a minute.");
      }
      t.disabled = false;
      t.textContent = was;
      return;
    }
    if (t.dataset.cur && CURS[t.dataset.cur]) {
      D.cur = t.dataset.cur;
      D.curSet = true;
      save();
      render();
      return;
    }
    if (t.dataset.act === "code") {
      const code = (q("#plCode") || {}).value || "";
      const p = await verify(code);
      if (!p) {
        say("That code is not valid. Copy it again from the email, all of it");
        return;
      }
      if (p.expired) {
        say("That code has expired. Pay again to get a new one");
        return;
      }
      D.lic = code.replace(/\s+/g, "");
      D.pro = true;
      D.licFor = p.n || "";
      D.licUntil = p.x || "";
      D.licExpired = false;
      D.licYear = p.p === "y";
      save();
      render();
      say("Pro is on. Thank you");
    }
  });
  async function activateCode(code) {
    const p = await verify(code);
    if (!p || p.expired) return false;
    D.lic = String(code).replace(/\s+/g, "");
    D.pro = true;
    D.licFor = p.n || "";
    D.licUntil = p.x || "";
    D.licExpired = false;
    D.licYear = p.p === "y";
    save();
    render();
    return p;
  }
  let claiming = false;
  async function autoClaim() {
    if (claiming) return;
    let pend = null;
    try {
      pend = JSON.parse(localStorage.getItem("kc-pay-pending") || "null");
    } catch (_) {
    }
    if (!pend || Date.now() - pend.at > 6 * 36e5) {
      try {
        localStorage.removeItem("kc-pay-pending");
      } catch (_) {
      }
      return;
    }
    if (Date.now() - pend.at < 15e3) return;
    const url = window.KC_CONFIG && window.KC_CONFIG.accountsUrl, me = window.kcAccount && window.kcAccount.user && window.kcAccount.user();
    if (!url) return;
    if (!me || !me.session) {
      say("Sign in so Pro can turn on for your account");
      try {
        window.kcAccount && window.kcAccount.open && window.kcAccount.open();
      } catch (_) {
      }
      return;
    }
    claiming = true;
    try {
      const r = await fetch(url, { method: "POST", body: JSON.stringify({ action: "claimPayment", session: me.session, plan: pend.plan, agreed: pend.agreed === true, cur: (D.cur || "USD").toLowerCase(), idem: "pay-" + pend.at + "-" + (pend.plan === "year" ? "year" : "month") }) });
      const j = await r.json();
      if (j && j.ok && j.code) {
        const p = await activateCode(j.code);
        try {
          localStorage.removeItem("kc-pay-pending");
        } catch (_) {
        }
        if (p) say("Pro is on. Thank you");
      } else if (j && j.error) {
        try {
          localStorage.removeItem("kc-pay-pending");
        } catch (_) {
        }
        say(j.error);
      }
    } catch (e) {
    }
    claiming = false;
  }
  let fetching = false;
  async function pickUpLicence(tries) {
    if (fetching) return;
    const a = accounts();
    if (!a.url || !a.me || !a.me.session) return;
    fetching = true;
    try {
      for (let i = 0; i < (tries || 1); i++) {
        const j = await srv("getLicence");
        if (j && j.ok && j.code && j.code !== D.lic) {
          const p = await verify(j.code);
          if (p && !p.expired && (!D.licUntil || (p.x || "9999") > D.licUntil || !D.pro)) {
            await activateCode(j.code);
            say("Pro is on. Thank you");
            try {
              localStorage.removeItem("kc-card-pending");
            } catch (_) {
            }
            break;
          }
        }
        if (i < (tries || 1) - 1) await new Promise((r) => setTimeout(r, 4e3));
      }
    } catch (_) {
    }
    fetching = false;
  }
  function cardFollowUp() {
    let pend = 0;
    try {
      pend = Number(localStorage.getItem("kc-card-pending") || 0);
    } catch (_) {
    }
    if (/[?&]paid=1\b/.test(location.search) || pend && Date.now() - pend < 36e5) {
      pickUpLicence(15);
      return;
    }
    if (D.lic && D.licUntil && daysLeft() <= 7) pickUpLicence(1);
  }
  async function renewReminder() {
    if (N) return;
    if (!D.lic || !D.licUntil || D.licExpired) return;
    const d = daysLeft();
    if (d > 3 || d < 0) return;
    const today2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    let last = "";
    try {
      last = localStorage.getItem("kc-renew-said") || "";
    } catch (_) {
    }
    if (last === today2) return;
    try {
      const a = accounts();
      if (a.url && a.me && a.me.session) {
        const j = await srv("subscription");
        if (j && j.sub && /active|trialing/.test(j.sub.status || "")) return;
      }
    } catch (_) {
    }
    try {
      localStorage.setItem("kc-renew-said", today2);
    } catch (_) {
    }
    say(d <= 0 ? tr("Your Pro ends today. Open Plans to renew.") : tr("Your Pro ends soon, days left: {1}. Open Plans to renew.", d));
  }
  setTimeout(cardFollowUp, 2500);
  setTimeout(renewReminder, 9e3);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) cardFollowUp();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) autoClaim();
  });
  setTimeout(autoClaim, 3e3);
  q("#plansBody").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.id === "plCode") {
      const b = q('[data-act="code"]');
      if (b) b.click();
    }
  });
  document.addEventListener("click", (e) => {
    const earn = e.target.closest("#earnNav");
    const studio = e.target.closest('a[href*="kc29-studio.html"]');
    if (boss()) return;
    if (earn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (studio && !has("studio")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      need("studio");
    }
  }, true);
  if (location.hash === "#plans") setTimeout(open, 0);
  if (location.hash === "#withdraw") setTimeout(() => {
    if (window.kcAccount && kcAccount.sheet) withdrawOpen();
  }, 600);
  window.addEventListener("hashchange", function() {
    if (location.hash === "#plans") open();
    if (location.hash === "#withdraw") withdrawOpen();
  });
  function drop() {
    if (!D.lic) return;
    D.lic = "";
    D.licFor = "";
    D.licUntil = "";
    D.licYear = false;
    D.licExpired = false;
    D.sync = false;
    D.pro = inTrial();
    save();
    if (sheet.classList.contains("show")) render();
  }
  if (N) setTimeout(storeOpen, 1200);
  window.kcPlan = { drop, warm: () => {
    if (sheet.classList.contains("show")) return;
    cardCheck();
    render();
  }, pro: () => D.pro, sync: () => D.pro && D.sync, has, need, use: bump, usedToday, open, testMode: () => false, verify, useOrWall, giveBack, limitLeft, FREE_LIMITS, inTrial, trialDaysLeft, trialExpired };
})();
