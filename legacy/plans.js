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
  const BASE = { USD: ["$", "en-US"], EUR: ["\u20AC", "de-DE"], GBP: ["\xA3", "en-GB"], INR: ["\u20B9", "en-IN"], AED: ["AED ", "en-AE"] };
  let CURS = {}, CONF = null;
  const WHOLE = /^(jpy|huf|twd|krw|vnd|clp)$/;
  function curs(list) {
    CURS = {};
    for (const k of list) {
      const C = k.toUpperCase();
      let b = BASE[C];
      if (!b) {
        let sym = C + " ";
        try {
          const s = new Intl.NumberFormat("en", { style: "currency", currency: C, currencyDisplay: "narrowSymbol" }).formatToParts(1).find((x) => x.type === "currency").value;
          if (s && !/^[A-Za-z$]+$/.test(s)) sym = s;
        } catch (_) {
        }
        b = [sym, "en-US"];
      }
      CURS[C] = { k, sym: b[0], loc: b[1] };
    }
  }
  try {
    CONF = JSON.parse(localStorage.getItem("kc-pay-config") || "null");
    if (CONF && !CONF.month) CONF = null;
  } catch (_) {
  }
  curs(CONF ? Object.keys(CONF.month) : ["usd", "eur", "gbp", "inr", "aed"]);
  const EURO = /^(AT|BE|BG|CY|DE|EE|ES|FI|FR|GR|HR|IE|IT|LT|LU|LV|MT|NL|PT|SI|SK)$/, LANDS = { IN: "INR", GB: "GBP", AE: "AED", AU: "AUD", CA: "CAD", CH: "CHF", CZ: "CZK", DK: "DKK", HK: "HKD", HU: "HUF", IL: "ILS", JP: "JPY", MX: "MXN", NO: "NOK", NZ: "NZD", PH: "PHP", PL: "PLN", SE: "SEK", SG: "SGD", TH: "THB", TW: "TWD" };
  function guessCur() {
    try {
      const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
      for (const l of langs) {
        const r = (String(l).split("-")[1] || "").toUpperCase();
        if (!r) continue;
        const c = EURO.test(r) ? "EUR" : LANDS[r];
        return c && CURS[c] ? c : "USD";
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
  let DAYS = D.trialLen === void 0 ? 3 : D.trialLen;
  if (!D.trialStart && !D.lic) {
    D.trialStart = Date.now();
    save();
  }
  function trialSet(n) {
    if (!D.trialStart || !(n >= 0)) return;
    const at = typeof D.trialStart === "number" ? D.trialStart : 0, was = D.trialLen;
    D.trialLen = was === void 0 ? Date.now() - at < 6e5 ? n : Math.max(3, n) : Math.max(was, n);
    if (D.trialLen !== was) {
      DAYS = D.trialLen;
      save();
    }
    if (!D.lic) D.pro = inTrial();
  }
  function trialEnds() {
    const v = D.trialStart;
    if (!v) return 0;
    const at = typeof v === "number" ? v : Date.parse(v + "T23:59:59Z");
    return at ? at + DAYS * 864e5 : 0;
  }
  function trialDaysLeft() {
    if (!D.trialStart) return -1;
    return Math.max(0, Math.min(DAYS, Math.ceil((trialEnds() - Date.now()) / 864e5)));
  }
  function inTrial() {
    return !D.lic && trialDaysLeft() > 0;
  }
  function trialExpired() {
    return !!D.trialStart && DAYS > 0 && trialDaysLeft() === 0 && !D.lic;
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
  const FREE_LIMITS = { chat: 25, file: 3, image: 3, deep: 3, next: 3, sets: 1, slips: 5, ways: 3, pdf: 3, papers: 10, invoices: 3, reminders: 10, lists: 1, meals: 1, homepics: 5, homejobs: 5 }, FREE_TEXT = 6e4;
  let PRODAY = 300;
  const GATED = { studio: "Studio", earn: "Earn desk", sync: "Sync", resume: "This CV design" };
  function has(feature) {
    if (boss()) return true;
    if (feature === "sync") return D.pro && D.sync;
    return D.pro;
  }
  function boss() {
    try {
      return !!(window.kcAccount && kcAccount.boss && kcAccount.boss());
    } catch (_) {
      return false;
    }
  }
  const pro = () => D.pro || boss();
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
    if (pro()) return Infinity;
    const cap = FREE_LIMITS[kind];
    if (!cap) return Infinity;
    return Math.max(0, cap - usedToday(kind));
  }
  function useOrWall(kind, n) {
    if (pro()) {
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
  const canBuy = () => !N || STORE;
  const room = (kind, have) => pro() || have < FREE_LIMITS[kind];
  function wall(text, text2) {
    say(canBuy() ? text : text2 || text);
    if (canBuy()) open();
    return false;
  }
  const deepLeft = () => pro() || D.deepOut !== today();
  function deepOut() {
    if (pro()) return;
    D.deepOut = today();
    save();
  }
  const slipsUsed = () => D.slips && D.slips.m === today().slice(0, 7) ? D.slips.n : 0;
  function slip(n) {
    D.slips = { m: today().slice(0, 7), n: Math.max(0, slipsUsed() + n) };
    save();
  }
  const monthUsed = (k) => D.months && D.months.m === today().slice(0, 7) ? D.months[k] || 0 : 0;
  function monthUse(k) {
    const m = today().slice(0, 7);
    if (!D.months || D.months.m !== m) D.months = { m };
    D.months[k] = (D.months[k] || 0) + 1;
    save();
  }
  const weekHas = (k) => {
    const w = D.weeks && Array.isArray(D.weeks[k]) ? D.weeks[k] : [];
    return w.filter((t) => Number.isFinite(t) && t > Date.now() - 7 * 864e5 && t <= Date.now());
  };
  function weekUse(k) {
    D.weeks = Object.assign({}, D.weeks, { [k]: weekHas(k).concat(Date.now()) });
    save();
  }
  const weekNext = (k) => {
    const w = weekHas(k), n = FREE_LIMITS[k] || 1;
    return w.length < n ? 0 : w[w.length - n] + 7 * 864e5;
  };
  function showUpgradeWall(kind, cap) {
    const canBuy2 = !N || STORE;
    const msg = canBuy2 ? { chat: "You've used today's {1} free messages. Pro has 300 a day.", file: "You've made today's {1} free files. Pro has no daily limit.", image: "You've made today's {1} free images. Pro has no daily limit." } : { chat: "You've used today's {1} free messages. They start again tomorrow.", file: "You've made today's {1} free files. They start again tomorrow.", image: "You've made today's {1} free images. They start again tomorrow." };
    say(tr(msg[kind] || (kind === "pdf" ? msg.file : msg.chat), cap).replace("300", String(PRODAY)));
    if (canBuy2) open();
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
.pw-table summary{display:flex;align-items:center;min-height:48px;font-size:14px;font-weight:600;color:var(--accent);cursor:pointer;list-style:none}.pw-table summary::-webkit-details-marker{display:none}.pw-table details[open] summary{display:none}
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
.pw-why{list-style:none;margin:0 0 18px;padding:0}.pw-why li{display:flex;gap:12px;padding:9px 0}.pw-why svg{flex:none;width:22px;height:22px;color:var(--accent)}.pw-why b{display:block;font-size:16px;line-height:1.35;font-weight:600}.pw-why small{display:block;margin-top:2px;font-size:14px;line-height:1.45;color:var(--muted)}
#plans .pw-ai .pw-table{border:0;padding:0;margin:0}
.pw-cta{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:999px;padding:16px;font-size:16px;font-weight:600;background:var(--text,#111);color:var(--bg,#fff);text-decoration:none}
.pw-fine{text-align:center;font-size:14px;color:var(--muted);margin:10px 0 12px}
.pw-pay .pl-steps{margin-bottom:12px}
.pw-foot{margin-top:18px}
#plans .pw-ai summary{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;font-size:16px;font-weight:600;cursor:pointer;list-style:none}#plans .pw-ai summary::-webkit-details-marker{display:none}#plans .pw-ai summary:after{content:"";width:9px;height:9px;margin:0 4px 4px 0;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}#plans .pw-ai[open] summary:after{transform:rotate(225deg);margin:4px 4px 0 0}
#plans .pw-back{display:inline-flex;align-items:center;gap:10px;min-height:44px;margin:0 0 6px;padding:0 10px 0 0;border:0;background:none;color:var(--muted);font:inherit;font-size:15px;cursor:pointer}#plans .pw-back svg{width:18px;height:18px}
#plans .pw-sum{margin:0 0 18px}#plans .pw-sum h2{margin:0;font:700 26px/1.2 var(--kc-display,inherit);letter-spacing:-.02em}#plans .pw-sum .big{margin:6px 0 0;font-size:38px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}#plans .pw-sum p{margin:8px 0 0;font-size:15px;line-height:1.5;color:var(--muted)}
#plans .pw-ways{display:flex;flex-direction:column;gap:10px;margin:0 0 14px}#plans .pw-ways .pw-cta{min-height:54px}#plans .pw-ways .pw-cta.two{background:var(--hover);color:inherit;border:1px solid var(--line)}#plans .pw-ways small{display:block;margin:-2px 0 6px;text-align:center;font-size:13px;line-height:1.45;color:var(--muted)}
#plans .pw-off{margin:0 0 14px}#plans .pw-off summary{min-height:44px;display:flex;align-items:center;font-size:15px;color:var(--muted);cursor:pointer;text-decoration:underline;text-underline-offset:3px;list-style:none}#plans .pw-off summary::-webkit-details-marker{display:none}
#plans .pw-done{text-align:center;padding:26px 0 8px}#plans .pw-done svg{width:64px;height:64px;color:var(--accent)}#plans .pw-done h2{margin:14px 0 0;font:700 30px/1.15 var(--kc-display,inherit);letter-spacing:-.02em}#plans .pw-done p{margin:10px auto 0;max-width:34em;font-size:16px;line-height:1.5}#plans .pw-done p.soft{color:var(--muted);font-size:15px}#plans .pw-done .pw-cta{margin:24px 0 0}
#plans .pw-mine{margin:0 0 14px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;font-size:15px;line-height:1.5}#plans .pw-mine b{display:block}#plans .pw-mine .row{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 0}#plans .pw-mine .btn{min-height:44px}
.pl-note{font-size:12px;color:var(--muted);line-height:1.5;margin:8px 0 0}#plansBody .pl-note a,#plansBody .pw-fine a{color:inherit;text-underline-offset:3px}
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
    DONE = null;
    STOP = false;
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
  const cents = (plan, C) => {
    const k = C.toLowerCase();
    if (CONF) return Number((CONF[plan === "year" ? "year" : "month"] || {})[k]) || 0;
    const x = TIERS.find((x2) => x2.kind === (plan === "year" ? "year" : "month"));
    return Math.round((x.price[k] || 0) * 100);
  };
  function show(n, C) {
    const c = CURS[C] || { sym: C + " ", loc: "en-US" }, v = n / 100, d = v % 1 ? 2 : 0;
    return c.sym + v.toLocaleString(c.loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function saves() {
    return cents("month", D.cur) * 12 - cents("year", D.cur);
  }
  function money(x) {
    return show(cents(x.kind, D.cur), D.cur);
  }
  let CARD = null, PROAI = 0;
  const REVOLUT_LINK = "https://revolut.me/kittiz0f9";
  let WAYS = { paypal: false, card: false, link: { url: REVOLUT_LINK, name: "Revolut" }, order: ["paypal", "card", "link"], codes: false }, ON = { month: true, year: true };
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
  function take(j) {
    if (!j) return;
    CARD = !!j.card;
    PROAI = j.proAI ? Number(j.proLimit) || 0 : 0;
    WAYS = { paypal: !!j.paypal, card: !!j.card, link: j.link === void 0 ? { url: REVOLUT_LINK, name: "Revolut" } : j.link, order: j.order || ["paypal", "card", "link"], codes: !!j.codes && !!(j.paypal || j.card) };
    ON = j.on || { month: true, year: true };
    if (j.month && j.month.usd && j.year && j.year.usd) {
      CONF = j;
      curs(Object.keys(j.month));
      if (!CURS[D.cur] || !D.curSet) D.cur = guessCur();
    }
    const l = j.limits || {};
    if (l.chats) FREE_LIMITS.chat = l.chats;
    if (l.files) FREE_LIMITS.file = l.files;
    if (l.images) FREE_LIMITS.image = l.images;
    for (const k of ["deep", "next", "sets", "slips", "ways", "pdf", "papers", "invoices", "reminders", "lists", "meals", "homepics", "homejobs"]) if (l[k]) FREE_LIMITS[k] = l[k];
    if (l.pro) PRODAY = l.pro;
    if (l.trial !== void 0) trialSet(l.trial);
  }
  function cardCheck() {
    if (CARD !== null) return;
    CARD = false;
    const pic = () => JSON.stringify([WAYS, ON, CONF && CONF.month, CONF && CONF.year, FREE_LIMITS, PRODAY, PROAI, DAYS]);
    if (CONF) take(CONF);
    srv("payConfig").then((j) => {
      if (!j || j.ok === false) return;
      const was = pic();
      take(j);
      try {
        localStorage.setItem("kc-pay-config", JSON.stringify(j));
      } catch (_) {
      }
      if (was !== pic()) {
        if (sheet.classList.contains("show")) render();
        try {
          updateUsageHint();
        } catch (_) {
        }
      }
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
  function daysLeft() {
    if (!D.licUntil) return Infinity;
    return Math.ceil((/* @__PURE__ */ new Date(D.licUntil + "T23:59:59") - /* @__PURE__ */ new Date()) / 864e5);
  }
  const ROWS = [
    /* what most people come for stands first; the rest opens with a tap */
    ["AI chat", () => FREE_LIMITS.chat, () => PRODAY],
    ["File exports (PDF, Word, Excel)", () => FREE_LIMITS.file, "No KC limit"],
    ["AI image generation", () => FREE_LIMITS.image, () => 12],
    ["Deep thinking on hard questions", () => FREE_LIMITS.deep, () => PRODAY],
    ["Long files", () => tr("About {1} pages", 20), () => tr("About {1} pages", 400)],
    ["CV builder", "1 design", "All designs"],
    ["Tailor my resume to this job", false, true],
    ["PDF tools: scan, sign, fill in, join", () => FREE_LIMITS.pdf, "No KC limit"],
    ["Reminders waiting at one time", () => FREE_LIMITS.reminders, "No KC limit"],
    ["Lists shared with family", () => FREE_LIMITS.lists, "No KC limit"],
    ["Meals for the week: new plans", () => tr("{1} a week", FREE_LIMITS.meals), "No KC limit"],
    ["Breakfast and lunch in the week of meals", false, true],
    ["Photos of the fridge and of repairs", () => tr("{1} a month", FREE_LIMITS.homepics), "No monthly limit"],
    ["Home jobs that come back", () => FREE_LIMITS.homejobs, "No KC limit"],
    ["My papers: kept, found, reminded", () => FREE_LIMITS.papers, "No KC limit"],
    ["Ask KC about all papers", false, true],
    ["My invoices, a month", () => FREE_LIMITS.invoices, "No KC limit"],
    ["Own logo, repeating invoices, payment reminders", false, true],
    ["Translator for two: kept talks, turns that change by themselves", false, true],
    ["Next up: dates, bills and reminders", () => tr("{1} things, {2} card set", FREE_LIMITS.next, FREE_LIMITS.sets), "No KC limit"],
    ["My ways: jobs done how you like", () => FREE_LIMITS.ways, "No KC limit"],
    ["My money: type your spending", true, true],
    ["My money: receipt photos", () => tr("{1} a month", FREE_LIMITS.slips), "No monthly limit"],
    ["My money: bills, limits, Excel", false, true],
    ["Talk mode: interrupt KC by speaking", false, true],
    ["KC agent while KC is closed", "1 job", "5 jobs"],
    ["AI agents", true, true],
    ["Websites and apps in Code", true, true],
    ["Studio: plan, build and spec", false, true],
    ["Your own API keys, no markup", true, true]
  ];
  const TICK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>';
  let PICK = "proyear";
  try {
    if (sessionStorage.getItem("kc-pick") === "pro") PICK = "pro";
  } catch (_) {
  }
  let PAYING = false, AGREE = false, ONCE = false, CODE = null, DONE = null, NOTE = "", STOP = false;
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
  const cell = (v) => v === true ? TICK : v === false ? "\u2013" : "<small>" + esc(typeof v === "function" ? ((x) => typeof x === "number" ? tr("{1}/day", String(x)) : x)(v()) : tr(v)) + "</small>";
  const tableHtml = (all) => {
    const rows = PROAI ? [ROWS[0], ["KC 1 Max", () => 1, () => PROAI]].concat(ROWS.slice(1)) : ROWS;
    return `<div class="pw-table"><div class="pw-row pw-head"><span>${tr("Features")}</span><span>${tr("Free")}</span><span class="pro">Pro</span></div>
    ${all ? rows.map(rowHtml).join("") : rows.slice(0, 8).map(rowHtml).join("") + `<details><summary>${tr("Show all")}</summary>${rows.slice(8).map(rowHtml).join("")}</details>`}</div>`;
  };
  const rowHtml = (r) => `<div class="pw-row"><span>${tr(r[0])}</span><span class="c">${cell(r[1])}</span><span class="c pro">${cell(r[2])}</span></div>`;
  const whyHtml = () => {
    const free = (x) => tr("Free") + ": " + x, L = FREE_LIMITS, per = (n) => tr("{1}/day", String(n)), l = [[tr("Up to {1} answers a day", String(PRODAY)), free(per(L.chat))], [tr("As many files and pictures as you need"), free(per(L.file))], [tr("KC keeps answering you when it is busy"), tr("When most of the day's free AI is used up, free accounts get fewer answers. Pro keeps its full number.")], [tr("KC agent while KC is closed") + ": " + tr("5 jobs"), free(tr("1 job"))]];
    if (PROAI) l.splice(1, 0, ["KC 1 Max: " + per(PROAI), free(per(1))]);
    return `<ul class="pw-why">${l.map((x) => `<li>${TICK}<span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span></li>`).join("")}</ul>`;
  };
  const foldHtml = () => `<details class="pw-ai"><summary>${tr("Compare Free and Pro")}</summary>${tableHtml(true)}</details>`;
  const heroLine = () => {
    let n = 0;
    try {
      n = kcDesign.works().length;
    } catch (_) {
    }
    return n > 2 ? tr("Made for you by KC so far: {1}", String(n)) : tr("Finished work with your own details in it");
  };
  const OWNER_BOX = `<div class="pw-status" data-noi18n><b>No limits for you</b><span>KC sets you no daily limit on messages, files, pictures, voice or jobs. One ceiling isn't KC's: Cloudflare gives 10,000 free units of AI a day to you and all your customers together, and they start again at midnight UTC.</span></div>
  <div class="row" style="margin:0 0 14px"><button type="button" class="btn ghost" data-act="ownprices" data-noi18n>Prices and customers' limits</button></div>
  <p class="pl-note" data-noi18n style="margin:0 0 8px">What your customers get:</p>`;
  function renderApp() {
    const own = boss(), lic = own || D.pro && D.lic, store = !!OFFERS;
    let h = `<div class="pw-hero kd-scene kd-w-blue"><div><h2>${own ? "KC is yours" : lic ? tr("You have KC Pro") : STORE ? tr("Get KC Pro") : tr("Your plan")}</h2></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>`;
    if (own) h += OWNER_BOX;
    else if (lic) h += `<div class="pw-status"><b>${tr("You have Pro")}</b><span>${tr("Licensed to {1}. Thank you.", esc(D.licFor || ""))}${D.licUntil ? " " + tr("Pro until {1}.", esc(D.licUntil)) : ""}</span></div>`;
    else if (inTrial()) h += `<div class="pw-status"><b>${tr("Free Pro trial, days left: {1}", trialDaysLeft())}</b><span>${tr("Everything in Pro is on. After the trial KC stays free, with daily limits.")}${PROAI ? " KC 1 Max: " + tr("1 free try a day.") : ""} ${tr("Deep thinking: {1} a day.", FREE_LIMITS.deep)}</span></div>`;
    if (!pro()) h += `<p class="pl-note" style="margin:0 0 8px">${tr("Used today")}</p>` + useHtml();
    if (STORE) {
      if (!lic) h += whyHtml();
      if (!lic) {
        if (store) h += `<div class="pw-seg pw-plans" role="radiogroup" aria-label="${tr("Plans")}">
        ${OFFERS.year ? `<button data-pick="proyear" role="radio" aria-checked="${PICK === "proyear"}" class="${PICK === "proyear" ? "on" : ""}"><span>${tr("Yearly")}</span><b>${esc(OFFERS.year)}</b><small>/ ${tr("year")}</small></button>` : ""}
        ${OFFERS.month ? `<button data-pick="pro" role="radio" aria-checked="${PICK === "pro"}" class="${PICK === "pro" ? "on" : ""}"><span>${tr("Monthly")}</span><b>${esc(OFFERS.month)}</b><small>/ ${tr("month")}</small></button>` : ""}</div>
        <button class="pw-cta" data-act="storebuy">${tr("Get KC Pro")}</button>
        <p class="pw-fine">${tr("Renews by itself until you cancel in your phone's subscription settings.")}</p>`;
        else h += `<p class="pw-fine">${OFFERR ? esc(OFFERR) : tr("Loading prices\u2026")}</p>`;
      }
      h += lic ? tableHtml() : foldHtml();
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
  const planOf = () => PICK === "proyear" ? "year" : "month";
  const payCur = (way) => way === "paypal" && CONF && CONF.ppcur && !CONF.ppcur.includes(D.cur.toLowerCase()) ? "USD" : D.cur;
  const first = (way, plan) => {
    const C = payCur(way), n = cents(plan || planOf(), C), unit = WHOLE.test(C.toLowerCase()) ? 100 : 1;
    return CODE && way !== "link" ? Math.max(unit, Math.round(n * (100 - CODE.off) / 100 / unit) * unit) : n;
  };
  const ways = () => WAYS.order.filter((w) => w === "link" ? WAYS.link : WAYS[w]);
  const dayOf = (v) => {
    const d = new Date(typeof v === "string" && v.length === 10 ? v + "T12:00:00" : v);
    try {
      return d.toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
    } catch (_) {
      return d.toDateString();
    }
  };
  const renews = () => !!(SUB && /active|trialing|past_due/.test(SUB.status || "")), onWay = () => !!SUB && SUB.status === "waiting";
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  function mineHtml() {
    if (!renews()) return "";
    const y = SUB.plan === "year", n = SUB.amount ? show(SUB.amount, String(SUB.currency || "usd").toUpperCase()) : "", who = SUB.way === "paypal" ? "PayPal" : "Stripe";
    return `<div class="pw-mine"><b>${n ? tr(y ? "{1} every year" : "{1} every month", n) + ", " + who : tr(y ? "Renews every year" : "Renews every month") + ", " + who}</b>${SUB.status === "past_due" ? tr("The last payment didn't go through. Sign in at {1} and check your card there.", who) : SUB.next_at ? tr("Next payment: {1}", dayOf(SUB.next_at)) : ""}
    ${STOP ? `<div role="alert" style="margin-top:12px">${tr("Stop the automatic payment? Pro stays on to the end of the days you paid for.")}<div class="row"><button class="btn" data-act="stopyes">${tr("Yes, stop it")}</button><button class="btn ghost" data-act="stopno">${tr("Keep it")}</button></div></div>` : `<div class="row"><button class="btn ghost" data-act="stop">${tr("Stop renewing")}</button>${SUB.way === "card" ? `<button class="btn ghost" data-act="manage">${tr("Manage card subscription")}</button>` : ""}</div>`}</div>`;
  }
  function doneHtml() {
    return `<div class="pw-done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="${DONE.wait ? "M12 6.8V12l3.4 2.1" : "m7.8 12.4 2.9 2.9 5.6-6"}"/></svg><h2>${DONE.wait ? tr("Almost there") : tr("Pro is on. Thank you")}</h2>
    <p>${DONE.wait ? tr("{1} is still checking your payment. Pro turns on by itself when it is done.", DONE.way) : D.licUntil ? tr("Pro until {1}.", dayOf(D.licUntil)) : ""}${!DONE.wait && renews() ? " " + tr("It renews by itself. You can stop it here in Plans.") : ""}</p>
    ${DONE.wait ? "" : `<p class="soft">${tr("{1} sends the receipt to your email.", DONE.way)} ${tr("KC's own AI answers 300 questions a day with Pro. With your own API key there is no limit.").replace("300", String(PRODAY))}</p>`}
    <button class="pw-cta" data-act="start">${DONE.wait ? tr("Close") : tr("Start using Pro")}</button></div>`;
  }
  function payHtml() {
    const y = planOf() === "year", l = ways(), auto = l.some((w) => w !== "link"), once = ONCE || !auto, shownBy = l.find((w) => w !== "link") || "link", C = payCur(shownBy), full = cents(planOf(), C), now = first(shownBy), nows = show(now, C);
    const say1 = once ? tr(y ? "{1} once, for 366 days of Pro. Nothing is charged after that." : "{1} once, for 31 days of Pro. Nothing is charged after that.", nows) : tr(y ? "{1} now, then {2} every year until you stop it." : "{1} now, then {2} every month until you stop it.", nows, show(full, C));
    let h = `<button type="button" class="pw-back" data-act="back">${BACK}${tr("Plans")}</button><div class="pw-sum"><h2>KC Pro, ${y ? tr("Yearly") : tr("Monthly")}</h2><div class="big">${nows}</div><p>${say1}${CODE ? " " + tr("Code {1} is in the price.", esc(CODE.code)) : ""}${once ? "" : " " + tr("You stop it yourself in Plans, with two taps.")}</p></div>`;
    if (auto) h += `<div class="pw-seg" role="radiogroup" aria-label="${tr("Pay once")}"><button data-act="auto" role="radio" aria-checked="${!once}" class="${once ? "" : "on"}">${tr(y ? "Renews every year" : "Renews every month")}</button><button data-act="once" role="radio" aria-checked="${once}" class="${once ? "on" : ""}">${tr("Pay once")}</button></div>`;
    if (WAYS.codes && !CODE) h += `<details class="pw-off"><summary>${tr("I have a discount code")}</summary><div class="pl-code"><input id="pwCode" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${tr("Discount code")}" placeholder="${tr("Discount code")}"><button class="btn ghost" data-act="offer">${tr("Activate")}</button></div></details>`;
    h += `<label class="pw-agree"><input type="checkbox" class="tog" id="pwAgree" ${AGREE ? "checked" : ""}><span>${tr(AGREED)}</span></label><div class="pw-ways">`;
    l.forEach((w, i) => {
      const amt = show(first(w), payCur(w)), cls = "pw-cta" + (i ? " two" : "");
      if (w === "paypal") h += `<button class="${cls}" data-act="paypal">${tr("Pay {1} with PayPal", amt)}</button><small>${tr("With your PayPal account, or in many countries with a card on PayPal's page.")}${payCur(w) !== D.cur ? " " + tr("PayPal takes this payment in US dollars.") : ""}</small>`;
      else if (w === "card") h += `<button class="${cls}" data-act="card">${tr("Pay {1} with Card / Apple Pay / Google Pay", amt)}</button>`;
      else if (once) h += `<a class="${cls}" data-act="revolut" href="${esc(WAYS.link.url)}" target="_blank" rel="noopener">${tr("Pay {1} with Revolut", amt).replace("Revolut", esc(WAYS.link.name || "Revolut"))}</a>`;
    });
    h += `</div>`;
    if (WAYS.link && once) {
      const amt = show(first("link"), D.cur), nm = esc(WAYS.link.name || "Revolut");
      h += `<ol class="pl-steps" ${auto ? `aria-label="${nm}"` : ""}><li>${tr("Pay {1} on the Revolut page. Type the amount yourself.", amt).replace("Revolut", nm)}</li><li>${tr("Put {1} in the note, so we can match your payment.", esc(accounts().me && accounts().me.email || tr("your KC email")))}</li><li>${tr("Come back to KC. Pro turns on by itself while we check the payment.")}</li></ol>`;
    }
    return h + `<p class="pw-fine">${tr("You pay on the payment company's own page. KC never sees your card number.")}</p><p class="pl-note" style="text-align:center"><a href="terms.html" target="_blank" rel="noopener">${tr("Terms of Service")}</a> \xB7 <a href="#withdraw" data-act="withdraw">${tr("Withdraw from a purchase")}</a></p>`;
  }
  function render() {
    if (N) {
      renderApp();
      return;
    }
    if (DONE) {
      q("#plansBody").innerHTML = doneHtml();
      return;
    }
    if (!ON.month && ON.year) PICK = "proyear";
    else if (!ON.year && PICK === "proyear" && ON.month) PICK = "pro";
    const own = boss(), left = daysLeft(), buy = !own && (inTrial() || !D.pro || left <= 5) && !renews() && !onWay(), sold = (ON.month || ON.year) && ways().length > 0;
    if (PAYING && buy && sold) {
      q("#plansBody").innerHTML = (NOTE ? `<div class="pw-status warn" role="status">${NOTE}</div>` : "") + payHtml();
      return;
    }
    const x = TIERS.find((x2) => x2.id === PICK) || TIERS[1];
    let h = `<div class="pw-hero kd-scene kd-w-blue"><div><h2>${own ? "KC is yours" : D.pro && D.lic && left > 5 ? tr("You have KC Pro") : tr("Get KC Pro")}</h2><p>${own ? "" : esc(heroLine())}</p></div>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>`;
    if (NOTE) h += `<div class="pw-status warn" role="status">${NOTE}</div>`;
    if (own) h += OWNER_BOX;
    else if (inTrial()) {
      const tl = trialDaysLeft();
      h += `<div class="pw-status${tl <= 1 ? " warn" : ""}"><b>${tr("Free Pro trial, days left: {1}", tl)}</b>
      <span>${tr("Everything in Pro is on. After the trial KC stays free, with daily limits.")}${PROAI ? " KC 1 Max: " + tr("1 free try a day.") : ""} ${tr("Deep thinking: {1} a day.", FREE_LIMITS.deep)}</span></div>`;
    } else if (D.pro && D.lic) {
      const ends = left <= 5 && !renews();
      h += `<div class="pw-status${ends ? " warn" : ""}"><b>${ends ? tr("Pro ends on {1}.", dayOf(D.licUntil)) : D.licUntil ? tr("Pro until {1}.", dayOf(D.licUntil)) : tr("You have Pro")}</b>
      <span>${tr("Licensed to {1}. Thank you.", esc(D.licFor || "you"))}${ends ? " " + tr("Pay again to keep it.") : ""}</span></div>`;
    } else if (trialExpired()) {
      h += `<div class="pw-status warn"><b>${tr("Your free trial has ended.")}</b><span>${tr("KC stays free with daily limits. Pro raises them.")}</span></div>`;
    } else if (D.licExpired) {
      h += `<div class="pw-status warn"><b>${tr("Your Pro has ended.")}</b><span>${tr("Pay again to keep it.")}</span></div>`;
    }
    h += mineHtml();
    if (onWay()) h += `<div class="pw-status" role="status">${tr("{1} is still checking your payment. Pro turns on by itself when it is done.", "Stripe")}</div>`;
    if (!pro()) h += useHtml();
    if (buy && !sold) h += `<div class="pw-status">${tr("Pro is not for sale right now. If you have it, nothing changes for you.")}</div>`;
    if (buy && sold) {
      const save2 = saves();
      h += whyHtml() + `<div class="pw-seg pw-plans" role="radiogroup" aria-label="${tr("Plans")}">
      ${ON.year ? `<button data-pick="proyear" role="radio" aria-checked="${PICK === "proyear"}" class="lift ${PICK === "proyear" ? "on" : ""}">${ON.month && save2 > 0 ? `<i>${tr("Save {1}", show(save2, D.cur))}</i>` : ""}<span>${tr("Yearly")}</span><b>${money(TIERS[2])}</b><small>/ ${tr("year")}</small></button>` : ""}
      ${ON.month ? `<button data-pick="pro" role="radio" aria-checked="${PICK === "pro"}" class="${PICK === "pro" ? "on" : ""}"><span>${tr("Monthly")}</span><b>${money(TIERS[1])}</b><small>/ ${tr("month")}</small></button>` : ""}</div>
      <button class="pw-cta" data-act="pay">${tr("Upgrade for {1}", money(x) + (x.kind === "year" ? " / " + tr("year") : " / " + tr("month")))}</button>
      <p class="pw-fine">${ways().some((w) => w !== "link") ? tr("Pay once, or let it renew and stop any time.") : tr("Renews only when you pay again. Nothing is charged automatically.")}</p>`;
    }
    h += buy && sold ? foldHtml() : tableHtml();
    h += `<details class="pw-ai"><summary>${tr("Who pays for the AI?")}</summary>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free models")}</b>${tr("Work with no key and no payment. They have daily limits set by the provider.")}</div></div>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free keys")}</b>${tr("Google, Groq and others give free API keys. Paste one in Settings for faster models.")}</div></div>
      <div class="pw-ai-row"><span class="dot y"></span><div><b>${tr("Paid models")}</b>${tr("Top models like GPT, Claude and Gemini Pro charge for use. You add your own key and pay the provider directly, at their price. KC adds nothing on top.")}</div></div>
      ${PROAI ? `<div class="pw-ai-row"><span class="dot g"></span><div><b>KC 1 Max</b>${tr("Pro includes a top model on KC's account, up to {1} answers a day. After that, the free models keep answering.", String(PROAI))}</div></div>` : `<p>${tr("Pro pays for the app, not for AI usage. That is why it costs so little.")}</p>`}</details>`;
    if (buy) h += `<div class="pl-code"><input id="plCode" placeholder="${tr("Have a code? KC-\u2026")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${tr("Licence code")}"><button class="btn ghost" data-act="code">${tr("Activate")}</button></div>`;
    const list = Object.keys(CURS);
    h += `<div class="pw-foot">${!buy ? "" : list.length > 5 ? `<select class="field" data-curs aria-label="${tr("Currency")}" style="max-width:320px;margin:0 0 14px">${list.map((c) => `<option${D.cur === c ? " selected" : ""}>${c}</option>`).join("")}</select>` : `<div class="pl-seg">${list.map((c) => `<button data-cur="${c}" class="${D.cur === c ? "on" : ""}">${c}</button>`).join("")}</div>`}
      <p class="pl-note"${own ? " hidden" : ""}>${tr("KC's own AI answers 300 questions a day with Pro. With your own API key there is no limit.").replace("300", String(PRODAY))}</p>
      <p class="pl-note"><a href="terms.html" target="_blank" rel="noopener">${tr("Terms of Service")}</a> \xB7 <a href="#withdraw" data-act="withdraw">${tr("Withdraw from a purchase")}</a></p></div>`;
    q("#plansBody").innerHTML = h;
  }
  const top = () => {
    q("#plansBody").scrollTop = 0;
  };
  async function useCode(code, quiet) {
    const j = await srv("offer", { code, plan: planOf(), cur: D.cur.toLowerCase() });
    if (!j || !j.ok) {
      CODE = null;
      if (!quiet || j) say(j && j.error || "KC's server didn't answer properly. Please try again in a minute.");
    } else CODE = { code: j.code, off: j.off, plan: j.plan };
    render();
  }
  q("#plansBody").addEventListener("change", (e) => {
    if (e.target.id === "pwAgree") {
      AGREE = e.target.checked;
      e.target.closest("label").classList.remove("miss");
    }
    if (e.target.matches("[data-curs]") && CURS[e.target.value]) {
      D.cur = e.target.value;
      D.curSet = true;
      save();
      render();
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
    if (/^(revolut|card|paypal)$/.test(t.dataset.act || "") && !AGREE) {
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
      try {
        sessionStorage.setItem("kc-pick", PICK);
      } catch (_) {
      }
      CODE = null;
      render();
      return;
    }
    if (t.dataset.act === "back") {
      PAYING = false;
      NOTE = "";
      render();
      top();
      return;
    }
    if (t.dataset.act === "start") {
      sheet.classList.remove("show");
      DONE = null;
      return;
    }
    if (t.dataset.act === "auto" || t.dataset.act === "once") {
      ONCE = t.dataset.act === "once";
      render();
      return;
    }
    if (t.dataset.act === "offer") {
      const c = (q("#pwCode") || {}).value || "";
      if (!c.trim()) return;
      t.disabled = true;
      await useCode(c).catch(() => say("KC's server didn't answer properly. Please try again in a minute."));
      if (t.isConnected) t.disabled = false;
      return;
    }
    if (t.dataset.act === "stop" || t.dataset.act === "stopno") {
      STOP = t.dataset.act === "stop";
      render();
      return;
    }
    if (t.dataset.act === "stopyes") {
      t.disabled = true;
      try {
        const j = await srv("endSub");
        if (!j || !j.ok) throw new Error(j && j.error || "KC's server didn't answer properly. Please try again in a minute.");
        SUB = null;
        STOP = false;
        render();
        say(tr("Stopped. Nothing more is charged."));
      } catch (x) {
        say(x.message);
        t.disabled = false;
      }
      return;
    }
    if (t.dataset.act === "ownprices") {
      sheet.classList.remove("show");
      kcAccount.owner("price/limits");
      return;
    }
    if (t.dataset.act === "pay") {
      step("pay");
      PAYING = true;
      NOTE = "";
      cardCheck();
      render();
      top();
      return;
    }
    if (t.dataset.act === "card" || t.dataset.act === "paypal" || t.dataset.act === "manage") {
      const act = t.dataset.act;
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
        const j = await srv(act === "card" ? "checkout" : act === "paypal" ? "payPal" : "billingPortal", act === "manage" ? { origin: location.origin } : Object.assign({ plan: planOf(), cur: payCur(act).toLowerCase(), once: ONCE, shown: first(act), origin: location.origin, agreed: AGREE }, CODE ? { code: CODE.code } : {}));
        if (j && j.ok && j.url) {
          if (act === "card") try {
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
            let card = false;
            try {
              card = !!localStorage.getItem("kc-card-pending");
              localStorage.removeItem("kc-card-pending");
            } catch (_) {
            }
            if (card && !N) {
              await srv("subscription").then((k) => {
                SUB = k && k.sub || null;
              }).catch(() => {
              });
              DONE = { way: "Stripe" };
              PAYING = false;
              CODE = null;
              render();
              sheet.classList.add("show");
              top();
            } else say("Pro is on. Thank you");
            break;
          }
        }
        if (i < (tries || 1) - 1) await new Promise((r) => setTimeout(r, 4e3));
      }
    } catch (_) {
    }
    fetching = false;
  }
  let asking = false;
  async function payPalBack() {
    if (asking || N) return;
    let b = null;
    try {
      b = JSON.parse(localStorage.getItem("kc-paypal-back") || "null");
    } catch (_) {
    }
    if (!b) return;
    const forget = () => {
      try {
        localStorage.removeItem("kc-paypal-back");
      } catch (_) {
      }
    };
    if (Date.now() - b.at > 864e5) {
      forget();
      return;
    }
    const a = accounts();
    if (!a.me || !a.me.session) {
      say("Sign in so Pro can turn on for your account");
      try {
        window.kcAccount && window.kcAccount.open && window.kcAccount.open();
      } catch (_) {
      }
      return;
    }
    asking = true;
    const thanks = async (wait) => {
      if (!wait) await srv("subscription").then((j) => {
        SUB = j && j.sub || null;
      }).catch(() => {
      });
      DONE = { way: "PayPal", wait };
      PAYING = false;
      CODE = null;
      render();
      sheet.classList.add("show");
      top();
    };
    say(tr("Turning Pro on\u2026"));
    try {
      for (let i = 0; i < 8; i++) {
        let j = null;
        try {
          j = await srv("payPalDone", b.sub ? { sub: b.sub, idem: "done-" + b.at + "-" + i } : { order: b.order, idem: "done-" + b.at + "-" + i });
        } catch (_) {
        }
        if (j && j.ok && j.paid) {
          if (j.code) await activateCode(j.code);
          forget();
          if (!j.code) pickUpLicence(8);
          await thanks(false);
          break;
        }
        if (j && j.ok === false && !/busy|minute|answer/i.test(j.error || "")) {
          forget();
          say(j.error);
          break;
        }
        if (i === 7 || j && j.ok && !j.waits && i > 2) {
          await thanks(true);
          break;
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
    } finally {
      asking = false;
    }
  }
  (function() {
    if (N) return;
    let u;
    try {
      u = new URL(location.href);
    } catch (_) {
      return;
    }
    const s = u.searchParams, paid = s.get("paid");
    if (paid === null) return;
    const id = s.get("subscription_id") || "", tok = s.get("token") || "";
    for (const k of ["paid", "subscription_id", "ba_token", "token", "PayerID"]) s.delete(k);
    try {
      history.replaceState(null, "", u.pathname + (s.toString() ? "?" + s : "") + u.hash);
    } catch (_) {
    }
    try {
      if (paid === "paypal" && (id || tok)) localStorage.setItem("kc-paypal-back", JSON.stringify(Object.assign({ at: Date.now() }, id ? { sub: id } : { order: tok })));
      else if (paid === "1") localStorage.setItem("kc-card-pending", String(Date.now()));
    } catch (_) {
    }
    if (paid === "0") setTimeout(() => {
      open();
      PAYING = true;
      NOTE = tr("You came back without paying. Nothing was charged.");
      render();
    }, 900);
  })();
  setTimeout(payPalBack, 1500);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) payPalBack();
  });
  function cardFollowUp() {
    let pend = 0;
    try {
      pend = Number(localStorage.getItem("kc-card-pending") || 0);
    } catch (_) {
    }
    if (pend && Date.now() - pend < 36e5) {
      pickUpLicence(15);
      return;
    }
    if (D.lic && D.licUntil && daysLeft() <= 7) pickUpLicence(1);
  }
  async function renewReminder() {
    if (N || boss()) return;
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
    if (e.key !== "Enter") return;
    const b = e.target.id === "plCode" ? q('[data-act="code"]') : e.target.id === "pwCode" ? q('[data-act="offer"]') : null;
    if (b) b.click();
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
  }, pro, sync: () => D.pro && D.sync, has, need, use: bump, room, wall, deepLeft, deepOut, canBuy, cur: () => D.cur, FREE_TEXT, slipsUsed, slip, monthUsed, monthUse, weekNext, weekUse, usedToday, open, testMode: () => false, verify, useOrWall, giveBack, limitLeft, FREE_LIMITS, inTrial: () => !boss() && inTrial(), trialDaysLeft, trialExpired: () => !boss() && trialExpired() };
})();
