(function() {
  "use strict";
  if (window.kcMyDay) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const st = () => (window.__keychat || {}).S || {}, keep = () => {
    try {
      save();
    } catch (_) {
    }
    if (window.kcLists) kcLists.later();
  }, say = (t) => {
    if (window.toast) toast(t);
  };
  const str = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 140), id = () => "k" + Math.random().toString(36).slice(2, 11), MIN = 6e4, DAY = 864e5, num = (v) => Number.isFinite(v) ? v : 0;
  const lang = () => document.documentElement.lang || "en", code = () => (window.kcI18n && kcI18n.lang && typeof kcI18n.lang === "function" ? kcI18n.lang() : lang()).toLowerCase().replace(/^zh-(?:hant|tw|hk).*$/, "zht").split("-")[0];
  const again = () => {
    try {
      renderAll();
    } catch (_) {
    }
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, BELL = '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', LIST = '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', COIN = '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.500h18M7 15h3"/>', X = '<path d="M6 6l12 12M18 6 6 18"/>', OK = '<path d="m5 13 4 4L19 7"/>', NEXT = '<path d="m9 6 6 6-6 6"/>';
  const MED = /\b(?:pills?|tablets|medicines?|medication|meds|insulin|antibiotics?|inhaler|tabletten?|medikamente?|medizin|pastillas?|medicinas?|medicamentos?|comprim[ée]s?|m[ée]dicaments?|rem[ée]dios?|comprimidos?|pillol[ae]|farmac[oi]|obat|ilaç\p{L}*)(?!\p{L})|таблет|лекарств|दवा|गोली|ਦਵਾਈ|ਗੋਲੀ|دوا|دواء|حبوب|ওষুধ|药|藥|薬/iu;
  const key = (v) => /^[a-z0-9]{4,40}$/.test(String(v || "")) ? String(v) : "", arr = (v) => Array.isArray(v) ? v : [];
  const remOf = (x) => x && typeof x === "object" && key(x.id) && str(x.w) ? { id: x.id, w: str(x.w), at: num(x.at) > 0 && x.at < 4e12 ? Math.round(x.at) : 0, r: /^(?:day|wd|week|month|m3|m6|year)$/.test(x.r) ? x.r : "", dom: Math.min(31, Math.max(0, Math.floor(num(x.dom)))), med: x.med ? 1 : 0, t: num(x.t), u: num(x.u), .../^[a-z]{2,10}$/.test(x.h) ? { h: x.h } : {} } : null;
  const itemOf = (x) => x && typeof x === "object" && key(x.id) && str(x.t, 90) ? { id: x.id, t: str(x.t, 90), x: num(x.x), u: num(x.u) } : null;
  const shOf = (s) => s && typeof s === "object" && /^[a-z0-9]{20,40}$/.test(s.id) && /^[A-Za-z0-9_-]{43}$/.test(s.key) ? { sh: { id: s.id, key: s.key, v: num(s.v), h: str(s.h, 30), mine: s.mine ? 1 : 0 } } : {};
  const listOf = (x) => x && typeof x === "object" && key(x.id) ? { ...shOf(x.sh), id: x.id, n: str(x.n, 40), nu: num(x.nu), k: x.k === "shop" ? "shop" : "", items: arr(x.items).slice(0, 800).map(itemOf).filter(Boolean), u: num(x.u), gone: arr(x.gone).map(key).filter(Boolean).slice(-300) } : null;
  const MONTHLY = /^(?:month|m3|m6|year)$/;
  let seenR = null, seenL = null;
  const R = () => {
    const s = st();
    return s.rem && s.rem === seenR ? s.rem : s.rem = seenR = { list: arr((s.rem || {}).list).map(remOf).filter(Boolean), gone: arr((s.rem || {}).gone).map(key).filter(Boolean).slice(-400) };
  };
  const L = () => {
    const s = st();
    return s.lists && s.lists === seenL ? s.lists : s.lists = seenL = { list: arr((s.lists || {}).list).map(listOf).filter(Boolean), gone: arr((s.lists || {}).gone).map(key).filter(Boolean).slice(-200) };
  };
  const out = () => ({ rem: R(), lists: { list: L().list.map(({ sh, ...l }) => l), gone: L().gone } });
  function take(d) {
    if (!d || typeof d !== "object") return;
    const r = R(), l = L(), gr = new Set(r.gone), gl = new Set(l.gone);
    for (const y of arr((d.rem || {}).list).slice(0, 500)) {
      const x = remOf(y);
      if (!x || gr.has(x.id)) continue;
      const i = r.list.findIndex((z) => z.id === x.id);
      if (i < 0) r.list.push(x);
      else if (x.u > r.list[i].u) r.list[i] = x;
    }
    for (const g of arr((d.rem || {}).gone).map(key).filter(Boolean)) if (!gr.has(g)) {
      r.gone.push(g);
      r.list = r.list.filter((x) => x.id !== g);
    }
    for (const y of arr((d.lists || {}).list).slice(0, 100)) {
      const x = listOf(y);
      if (!x || gl.has(x.id)) continue;
      delete x.sh;
      const have = l.list.find((z) => z.id === x.id);
      if (!have) {
        l.list.push(x);
        continue;
      }
      merge(have, x);
    }
    keep();
    sync();
  }
  const newer = (x, y) => x.u > y.u || x.u === y.u && JSON.stringify([x.t, x.x]) > JSON.stringify([y.t, y.x]);
  function merge(a, b) {
    const gone = new Set(a.gone.concat(b.gone));
    for (const x of b.items) {
      const i = a.items.findIndex((z) => z.id === x.id);
      if (i < 0) a.items.push(x);
      else if (newer(x, a.items[i])) a.items[i] = x;
    }
    a.items = a.items.filter((x) => !gone.has(x.id));
    a.gone = [...gone].slice(-300);
    if (b.nu > a.nu || b.nu === a.nu && b.n > a.n) {
      a.n = b.n;
      a.nu = b.nu;
    }
    if (b.u > a.u) a.u = b.u;
  }
  const rem = (k) => R().list.find((x) => x.id === k) || null, counted = () => R().list.filter((x) => !x.med && !x.h && (x.r || !x.at || x.at > Date.now() - DAY)).length;
  const room = (more) => {
    if (!window.kcPlan || kcPlan.room("reminders", counted() + more - 1)) return true;
    const n = kcPlan.FREE_LIMITS.reminders;
    kcPlan.wall(T("Free keeps {1} reminders waiting. Pro has no KC limit. Medicine never counts.", n), T("You have {1} reminders waiting. Finish or delete one first.", n));
    return false;
  };
  function homeRoom() {
    const n = R().list.filter((x) => x.h).length;
    if (!window.kcPlan || kcPlan.room("homejobs", n)) return true;
    const c = kcPlan.FREE_LIMITS.homejobs;
    kcPlan.wall(T("Free keeps {1} home jobs. Pro has no KC limit.", c), T("You have {1} home jobs. Delete one first.", n));
    return false;
  }
  function addRem(o) {
    const w = str(o.w);
    if (!w) return null;
    const med = o.med || MED.test(w) ? 1 : 0;
    if (o.h ? !homeRoom() : !med && !room(1)) return null;
    const at = num(o.at), x = remOf({ id: id(), w, at, r: o.r, dom: at && MONTHLY.test(o.r) ? new Date(at).getDate() : 0, med, t: 0, u: Date.now(), h: o.h });
    R().list.push(x);
    keep();
    sync();
    return x;
  }
  function setRem(k, o) {
    const x = rem(k);
    if (!x) return () => {
    };
    const was = { ...x };
    Object.assign(x, o, { t: 0, u: Date.now() });
    if (!MONTHLY.test(x.r)) x.dom = 0;
    else if (("at" in o || !x.dom) && x.at) x.dom = new Date(x.at).getDate();
    keep();
    sync();
    return () => {
      Object.assign(x, was, { u: Date.now() });
      keep();
      sync();
    };
  }
  function dropRem(k) {
    const r = R(), x = rem(k);
    if (!x) return () => {
    };
    r.list = r.list.filter((y) => y !== x);
    r.gone.push(k);
    keep();
    sync();
    return () => {
      r.gone = r.gone.filter((y) => y !== k);
      x.u = Date.now();
      r.list.push(x);
      keep();
      sync();
    };
  }
  function done(k) {
    const x = rem(k);
    if (!x) return () => {
    };
    if (!x.r || !x.at) return dropRem(k);
    const was = { ...x };
    if (x.h) {
      const d = /* @__PURE__ */ new Date(), s = new Date(x.at);
      d.setHours(s.getHours(), s.getMinutes(), 0, 0);
      if (MONTHLY.test(x.r)) x.dom = d.getDate();
      x.at = kcDo.after(d.getTime(), x.r, Date.now(), x.dom);
    } else x.at = kcDo.after(x.at, x.r, Math.max(Date.now(), x.at), x.dom);
    x.t = 0;
    x.u = Date.now();
    keep();
    sync();
    return () => {
      Object.assign(x, was, { u: Date.now() });
      keep();
      sync();
    };
  }
  function roll(now) {
    let any = false;
    for (const x of R().list) {
      if (!x.r || !x.at || x.at > now) continue;
      for (let i = 0, n; i < 4e3 && (n = kcDo.after(x.at, x.r, x.at, x.dom)) <= now; i++) {
        x.at = n;
        any = true;
      }
    }
    if (any) keep();
  }
  const comes = (x, now) => !x.at ? 0 : x.at > now ? x.at : x.r ? kcDo.after(x.at, x.r, now, x.dom) : 0;
  const clock = (t) => new Date(t).toLocaleTimeString(lang(), { hour: "numeric", minute: "2-digit" }), day0 = (t) => new Date(t).setHours(0, 0, 0, 0), cap = (s) => s ? s[0].toLocaleUpperCase(lang()) + s.slice(1) : s;
  function dayWord(t) {
    const n = Math.round((day0(t) - day0(Date.now())) / DAY);
    try {
      if (Math.abs(n) < 2) return cap(new Intl.RelativeTimeFormat(lang(), { numeric: "auto" }).format(n, "day"));
      return cap(new Date(t).toLocaleDateString(lang(), n > 0 && n < 7 ? { weekday: "long" } : { weekday: "short", day: "numeric", month: "short", ...Math.abs(n) > 300 ? { year: "numeric" } : {} }));
    } catch (_) {
      return new Date(t).toLocaleDateString();
    }
  }
  const dated = (t) => {
    const n = Math.abs(t - Date.now()) / DAY;
    if (n < 6) return dayWord(t);
    try {
      return new Date(t).toLocaleDateString(lang(), { day: "numeric", month: "short", ...n > 300 ? { year: "numeric" } : {} });
    } catch (_) {
      return new Date(t).toLocaleDateString();
    }
  };
  const EVERY = { day: "Every day", wd: "Monday to Friday", week: "Every week", month: "Every month", m3: "Every 3 months", m6: "Every 6 months", year: "Every year" };
  const whenText = (x) => x.at ? (x.r === "week" ? T(EVERY.week) + ", " + new Date(x.at).toLocaleDateString(lang(), { weekday: "long" }) : /^(?:m3|m6|year)$/.test(x.r) ? T(EVERY[x.r]) + ", " + T("next: {1}", dated(x.at)) : x.r ? T(EVERY[x.r]) : dayWord(x.at)) + ", " + clock(x.at) : T("When?");
  const evening = () => {
    const d = /* @__PURE__ */ new Date();
    d.setHours(19, 0, 0, 0);
    return d.getTime() > Date.now() + 15 * MIN ? d.getTime() : 0;
  }, morning = () => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + 1);
    return d.setHours(9, 0, 0, 0);
  };
  const local = (t) => {
    const d = new Date(t), p = (v) => String(v).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const SOON = (k) => {
    const eve = evening();
    return `<div class="kdy-when" role="group" aria-label="${E(T("When?"))}"><button type="button" data-kdy="at" data-id="${k}" data-t="60">${E(T("In 1 hour"))}</button>${eve ? `<button type="button" data-kdy="at" data-id="${k}" data-t="eve">${E(T("This evening"))}</button>` : ""}<button type="button" data-kdy="at" data-id="${k}" data-t="tom">${E(T("Tomorrow"))}</button><button type="button" data-kdy="edit" data-id="${k}">${E(T("Another time"))}</button></div>`;
  };
  let bar = null, ringing = [];
  function look() {
    if (!window.kcDo || !window.__keychat) return;
    const now = Date.now();
    roll(now);
    const due2 = R().list.filter((x) => x.at && x.at <= now && x.t < x.at);
    if (!due2.length) return;
    const fresh = due2.filter((x) => now - x.at < 12 * 36e5);
    for (const x of due2) x.t = x.at;
    keep();
    again();
    if (!fresh.length) return;
    if (document.hidden) return void notice(fresh);
    ringing = ringing.filter((k) => !fresh.some((x) => x.id === k)).concat(fresh.map((x) => x.id));
    told(fresh);
    ring1();
  }
  function ring1() {
    ringing = ringing.filter((k) => {
      const x2 = rem(k);
      return x2 && x2.at && x2.at <= Date.now();
    });
    const x = rem(ringing[0]);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "kcDue";
      bar.setAttribute("role", "alertdialog");
      bar.addEventListener("click", (e) => {
        const b = e.target.closest("[data-due]");
        if (!b) return;
        const k = ringing.shift(), a = b.dataset.due;
        if (a === "ok") undo(T("Done"), done(k));
        else if (a === "10") {
          const y = rem(k);
          if (y && y.r) addLater(y);
          else setRem(k, { at: Date.now() + 10 * MIN });
          say(T("KC tells you again in 10 minutes."));
        }
        ring1();
        again();
        fill();
      });
      document.body.appendChild(bar);
    }
    if (!x) return bar.classList.remove("show");
    bar.setAttribute("aria-label", T("Your reminder"));
    bar.innerHTML = `${svg(BELL)}<span><small>${E(T("Your reminder"))} \xB7 <span data-noi18n>${E(clock(x.at))}</span></small><b dir="auto" data-noi18n>${E(x.w)}</b></span><button type="button" class="iconbtn" data-due="x" aria-label="${E(T("Close"))}">${svg(X)}</button><div><button type="button" class="btn" data-due="ok">${E(T("Done"))}</button><button type="button" class="btn ghost" data-due="10">${E(T("In 10 minutes"))}</button></div>`;
    bar.classList.add("show");
    try {
      if (navigator.vibrate) navigator.vibrate(200);
    } catch (_) {
    }
  }
  function addLater(y) {
    R().list.push(remOf({ id: id(), w: y.w, at: Date.now() + 10 * MIN, r: "", med: y.med, u: Date.now() }));
    done(y.id);
  }
  const undo = (t, f) => {
    again();
    fill();
    if (window.kcUndoToast) kcUndoToast(t, () => {
      f();
      again();
      fill();
    });
  };
  const tag = (x) => "kc-r-" + x.id + "-" + x.at, box = () => caches.open("kc-words"), here = (n) => new URL(n, location.href.split(/[?#]/)[0]);
  async function told(L2) {
    try {
      const c = await box(), r = await c.match(here("kc-told")), o = r ? await r.json() : {}, now = Date.now();
      for (const k in o) if (now - o[k] > DAY) delete o[k];
      for (const x of L2) o[tag(x)] = now;
      await c.put(here("kc-told"), new Response(JSON.stringify(o)));
    } catch (_) {
    }
  }
  async function notice(L2) {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        ringing = L2.map((x) => x.id);
        return;
      }
      await told(L2);
      const g = await navigator.serviceWorker.ready;
      for (const x of L2) await g.showNotification(x.w, { body: T("Your reminder") + " \xB7 " + clock(x.at), icon: "icon-192.png", badge: "icon-192.png", tag: tag(x), data: { url: new URL("./#remind", location.href).href } });
    } catch (_) {
      ringing = L2.map((x) => x.id);
    }
  }
  const session = () => {
    try {
      return window.kcAccount && kcAccount.user && (kcAccount.user() || {}).session || "";
    } catch (_) {
      return "";
    }
  }, server = () => (window.KC_CONFIG || {}).accountsUrl || "", N = () => window.KCNative;
  async function tell(action, o) {
    const r = await fetch(server(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, session: session(), ...o }) }), j = await r.json().catch(() => null);
    if (!j || !j.ok) throw new Error(j && j.error || "KC's server did not answer.");
    return j;
  }
  const isOn = () => {
    try {
      return localStorage.getItem("kc-rem-on") === "1" && (!!N() || !!session() && "Notification" in window && Notification.permission === "granted");
    } catch (_) {
      return false;
    }
  };
  async function subscribe() {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") return false;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;
    const reg = await navigator.serviceWorker.ready, k = Uint8Array.from(atob((await tell("pushKey")).key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
    await (await box()).put(here("kc-push-words"), new Response(JSON.stringify({ title: "KC", body: T("Your job is ready. Tap to read it."), ask: window.kcAccount && kcAccount.user && (kcAccount.user() || {}).owner && server() || void 0 })));
    await tell("pushRegister", { token: sub.endpoint, platform: "web" });
    try {
      localStorage.setItem("kc-rung", session().slice(-12));
    } catch (_) {
    }
    return true;
  }
  function soon(max) {
    const now = Date.now(), O = [];
    for (const x of R().list) {
      let t = comes(x, now);
      for (let i = 0; t && i < (x.r ? 60 : 1); i++) {
        O.push({ id: x.id, w: x.w, t });
        t = x.r ? kcDo.after(t, x.r, t, x.dom) : 0;
      }
    }
    return O.sort((a, b) => a.t - b.t).slice(0, max);
  }
  let timer = 0, busy = false;
  const sync = () => {
    clearTimeout(timer);
    timer = setTimeout(send, 700);
  };
  async function send() {
    if (!window.kcDo || !isOn()) return;
    if (busy) return sync();
    busy = true;
    try {
      if (N()) {
        await N().call("remind", { list: soon(60).map((x) => ({ id: x.id, w: x.w, t: x.t })), title: T("Your reminder") });
        return;
      }
      await (await box()).put(here("kc-soon"), new Response(JSON.stringify({ list: soon(500), title: T("Your reminder"), any: T("It is time for one of your reminders. Tap to see it."), news: T("There is news in KC. Tap to see it."), ask: server(), lang: lang() })));
      let was = {};
      try {
        was = JSON.parse(localStorage.getItem("kc-rem-sent") || "{}");
      } catch (_) {
      }
      const who = session().slice(0, 24);
      if (was.who !== who) was = { who, has: {} };
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", now = Date.now(), has = {}, items = [];
      for (const x of R().list) {
        const t = comes(x, now);
        if (!t) continue;
        const d = new Date(t), sig = x.r ? [x.r, d.getHours(), d.getMinutes(), x.r === "week" ? d.getDay() : x.dom, x.r === "year" ? d.getMonth() : x.r === "m6" ? d.getMonth() % 6 : x.r === "m3" ? d.getMonth() % 3 : "", tz].join() : t + tz;
        has[x.id] = sig;
        if (was.has[x.id] !== sig) items.push({ id: x.id, at: t, r: x.r, dom: x.dom });
      }
      const drop = Object.keys(was.has).filter((k) => !has[k]);
      if (items.length || drop.length) {
        for (let i = 0; i < Math.max(1, items.length); i += 200) await tell("remindPut", { items: JSON.stringify(items.slice(i, i + 200)), drop: JSON.stringify(i ? [] : drop.slice(0, 300)), tz });
        localStorage.setItem("kc-rem-sent", JSON.stringify({ who, has }));
      }
    } catch (_) {
    } finally {
      busy = false;
    }
  }
  const iphone = () => /iP(?:hone|ad|od)/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  async function turnOn() {
    if (N()) {
      try {
        await N().call("remindOn", {});
      } catch (e) {
        return say(T(e.message));
      }
    } else {
      if (iphone() && !navigator.standalone) return say(T("On an iPhone, first add KC to your Home Screen: tap Share, then Add to Home Screen."));
      if (!server() || !("PushManager" in window)) return say(T("This browser can't do it. Put the reminder in your calendar instead."));
      if (!session()) {
        say(T("Sign in first, so KC can wake this device."));
        return window.kcAccount && kcAccount.open && kcAccount.open();
      }
      let ok = false;
      try {
        ok = await subscribe();
      } catch (_) {
        return say(T("That did not work. Check your internet and try again."));
      }
      if (!ok) return say(T("Notices are blocked for KC. Allow them in your browser's settings."));
    }
    try {
      localStorage.setItem("kc-rem-on", "1");
    } catch (_) {
    }
    await send();
    say(T("KC tells you at the right time, also when KC is closed."));
    again();
    fill();
  }
  function turnOff() {
    try {
      localStorage.removeItem("kc-rem-on");
      const was = JSON.parse(localStorage.getItem("kc-rem-sent") || "{}");
      localStorage.removeItem("kc-rem-sent");
      if (N()) N().call("remind", { list: [] }).catch(() => {
      });
      else if (session() && was.has) tell("remindPut", { items: "[]", drop: JSON.stringify(Object.keys(was.has).slice(0, 300)) }).catch(() => {
      });
      box().then((c) => c.delete(here("kc-soon"))).catch(() => {
      });
    } catch (_) {
    }
    again();
    fill();
  }
  function ics(L2) {
    const e = (s) => s.replace(/([\\,;])/g, "\\$1"), z = (t) => local(t).replace(/[-:]/g, "") + "00", RULE = { day: "FREQ=DAILY", wd: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR", week: "FREQ=WEEKLY", month: "FREQ=MONTHLY", m3: "FREQ=MONTHLY;INTERVAL=3", m6: "FREQ=MONTHLY;INTERVAL=6", year: "FREQ=MONTHLY;INTERVAL=12" };
    const fold = (l) => {
      let o = "", n = 0;
      for (const c of l) {
        const b = c.codePointAt(0) > 65535 ? 4 : c.codePointAt(0) > 2047 ? 3 : c.codePointAt(0) > 127 ? 2 : 1;
        if (n + b > 74) {
          o += "\r\n ";
          n = 1;
        }
        o += c;
        n += b;
      }
      return o;
    };
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KC//My day//EN", ...L2.filter((x) => x.at).flatMap((x) => ["BEGIN:VEVENT", "UID:" + x.id + "@kc", "DTSTAMP:" + (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART:" + z(x.at), "DURATION:PT15M", "SUMMARY:" + e(x.w), ...x.r ? ["RRULE:" + RULE[x.r] + (MONTHLY.test(x.r) && x.dom > 28 ? ";BYMONTHDAY=28,29,30,31;BYSETPOS=-1".replace("28,29,30,31", Array.from({ length: x.dom - 27 }, (_, i) => 28 + i).join()) : "")] : [], "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + e(x.w), "TRIGGER:PT0S", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  }
  const calendar = (L2) => window.saveBlob(new TextEncoder().encode(ics(L2)), "kc-reminder.ics", "text/calendar");
  const listBy = (k) => L().list.find((x) => x.id === k) || null, isShop = (n) => !!(window.kcDo && kcDo.SHOP.test(n)) && !/to-?do|pack/i.test(n), title = (l) => l.k === "shop" && !l.n ? T("Shopping list") : l.n || T("My list");
  function findList(n, make) {
    n = str(n, 40);
    const A = L().list, shop = isShop(n), last = A.slice().sort((a, b) => b.u - a.u)[0];
    let l = !n ? last : shop ? A.find((x) => x.k === "shop") : A.find((x) => title(x).toLocaleLowerCase() === n.toLocaleLowerCase());
    if (!l && make) {
      l = { id: id(), n: !n || shop ? "" : cap(n), k: !n || shop ? "shop" : "", items: [], u: Date.now(), gone: [] };
      A.push(l);
    }
    return l || null;
  }
  function addItems(l, items) {
    const now = Date.now(), ids = [], after = (x) => Math.max(now, x.u + 1);
    for (const t0 of items) {
      const t = cap(str(t0, 90));
      if (!t || l.items.length >= 400) continue;
      const had = l.items.find((x2) => x2.t.toLocaleLowerCase() === t.toLocaleLowerCase());
      if (had) {
        if (had.x) {
          had.x = 0;
          had.u = after(had);
          ids.push(had.id);
        }
        continue;
      }
      const x = { id: id(), t, x: 0, u: now };
      l.items.push(x);
      ids.push(x.id);
    }
    l.u = now;
    keep();
    return ids;
  }
  function dropItems(l, ids) {
    const was = l.items.slice(), g = l.gone.slice();
    l.items = l.items.filter((x) => !ids.includes(x.id));
    l.gone = l.gone.concat(ids).slice(-300);
    l.u = Date.now();
    keep();
    return () => {
      if (l.sh) l.items = l.items.concat(was.filter((x) => ids.includes(x.id)).map((x) => ({ ...x, id: id(), u: Date.now() })));
      else {
        l.items = was;
        l.gone = g;
      }
      keep();
    };
  }
  function dropList(k) {
    const A = L(), l = listBy(k);
    if (!l) return () => {
    };
    A.list = A.list.filter((x) => x !== l);
    A.gone.push(k);
    keep();
    if (window.kcLists) kcLists.dropped(l);
    return () => {
      A.gone = A.gone.filter((x) => x !== k);
      A.list.push(l);
      keep();
    };
  }
  const asText = (l) => title(l) + "\n" + l.items.filter((x) => !x.x).map((x) => "- " + x.t).join("\n");
  const spend = (t) => window.kcMoney ? kcMoney.said(t) : null;
  function hears(text, att) {
    if (!window.kcDo || (att || []).length) return null;
    try {
      return kcDo.parse(text, { lang: code(), spend });
    } catch (_) {
      return null;
    }
  }
  function act(acts) {
    const need = acts.filter((a) => a.k === "remind" && !MED.test(a.w)).length;
    if (need && !room(need)) return null;
    const D = [], W = [];
    for (const a of acts) {
      if (a.k === "remind") {
        const x = addRem(a);
        if (x) {
          D.push({ k: "r", id: x.id });
          W.push(T("Your reminder") + ": " + x.w + (x.at ? " \xB7 " + whenText(x) : ""));
        }
      } else if (a.k === "list") {
        const l = findList(a.n, true), ids = addItems(l, a.items);
        D.push({ k: "l", id: l.id, ids, n: a.items.length });
        W.push(title(l) + ": " + a.items.join(", "));
      } else if (a.k === "spend") {
        const ids = kcMoney.add(a.e);
        if (ids.length) {
          D.push({ k: "s", ids });
          W.push(T("My money") + ": " + ids.map((k) => {
            const x = kcMoney.find(k);
            return x.w + " " + kcMoney._.money(x.a, x.c);
          }).join(", "));
        }
      }
    }
    return D.length ? { content: W.join("\n"), did: D } : null;
  }
  const did = (m) => arr(m.did).filter((d) => d && typeof d === "object" && /^[rls]$/.test(d.k)).map((d) => ({ k: d.k, id: key(d.id), ids: arr(d.ids).map(String) }));
  const alive = (d) => d.k === "r" ? !!rem(d.id) : d.k === "l" ? !!listBy(d.id) && d.ids.some((i) => listBy(d.id).items.some((x) => x.id === i)) : d.k === "s" && !!window.kcMoney && d.ids.some((i) => kcMoney.find(i));
  function takeBack(D) {
    for (const d of D) {
      if (d.k === "r") dropRem(d.id);
      else if (d.k === "l") {
        const l = listBy(d.id);
        if (l) {
          dropItems(l, d.ids);
          if (!l.items.length && l.u > Date.now() - 36e5) dropList(l.id);
        }
      } else if (d.k === "s") kcMoney.drop(d.ids);
    }
  }
  let note = "";
  function near(text) {
    const spoken = !!note && String(text || "").trim() === note;
    if (!window.kcDo || !spoken && !kcDo.hint(String(text || ""), code())) return "";
    const d = /* @__PURE__ */ new Date();
    return "(KC: " + (spoken ? "this is a voice note, turned into text by a machine. Find every task, appointment and thing to buy in it, in the order they were said, each only once, and leave out what is only a thought. " : "") + "the user wants KC to remember something. It is now " + local(d.getTime()) + ", " + d.toLocaleDateString("en", { weekday: "long" }) + '. KC has reminders and lists. Write one short sentence, then exactly one fenced code block. Its first line is three backticks and the word do, never json: ```do. The block holds only JSON: {"remind":[{"what":"2 to 8 words","at":"YYYY-MM-DDTHH:MM, or empty if the user gave no time","repeat":"empty, day, weekdays, week, month, 3 months, 6 months or year"}],"list":[{"name":"","items":[""]}]}. Never guess a time: leave it empty and KC asks. KC shows the block as a card with a button that saves it, so say that the user can save it with the button, never that it is already saved. If this is not about a reminder or a list, answer normally without the block.)';
  }
  function plan(d) {
    const A = [];
    for (const x of arr(d && d.remind).slice(0, 10)) {
      const w = str(x && x.what), m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(String(x && x.at || ""));
      if (!w) continue;
      const r = { day: "day", daily: "day", weekdays: "wd", wd: "wd", week: "week", weekly: "week", month: "month", monthly: "month", "3 months": "m3", quarterly: "m3", m3: "m3", "6 months": "m6", m6: "m6", year: "year", yearly: "year", annually: "year" }[String(x && x.repeat || "").toLowerCase()] || "";
      let at = m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime() : 0;
      if (at && at <= Date.now()) at = r ? kcDo.after(at, r, Date.now(), +m[3]) : 0;
      A.push({ k: "remind", w, at, r });
    }
    for (const x of arr(d && d.list).slice(0, 5)) {
      const items = arr(x && x.items).map((t) => str(t, 90)).filter(Boolean).slice(0, 60);
      if (items.length) A.push({ k: "list", n: str(x.name, 40), items });
    }
    return A;
  }
  const hasAll = (A) => A.every((a) => a.k === "remind" ? R().list.some((x) => x.w === str(a.w) && (!a.at || x.at === a.at || x.r)) : ((l) => !!l && a.items.every((t) => l.items.some((x) => x.t.toLocaleLowerCase() === str(t, 90).toLocaleLowerCase())))(findList(a.n)));
  const planHtml = (A) => A.map((a) => a.k === "remind" ? line(BELL, a.w, whenText(a)) : line(LIST, a.items.join(", "), a.n || T("Shopping list"))).join("");
  const line = (pic, b, s, act2) => `<div class="kdy-row">${svg(pic)}<span><b dir="auto" data-noi18n>${E(b)}</b><small data-noi18n>${E(s)}</small></span>${act2 || ""}</div>`, chev = (what, k, t) => `<button type="button" class="kn-b" data-kdy="${what}" data-id="${E(k)}" aria-label="${E(t)}">${svg(NEXT)}</button>`;
  function cardHtml(m, i) {
    const D = did(m), live = D.filter(alive), H = [];
    let closed = false, med = false;
    for (const d of live) {
      if (d.k === "r") {
        const x = rem(d.id);
        if (x.med) med = true;
        if (x.at) closed = true;
        H.push(line(BELL, x.w, whenText(x), x.at ? chev("rem", x.id, T("Change")) : "") + (x.at ? "" : SOON(x.id)));
      } else if (d.k === "l") {
        const l = listBy(d.id), L2 = l.items.filter((x) => d.ids.includes(x.id));
        H.push(line(LIST, L2.map((x) => x.t).join(", "), T("On the list: {1}", title(l)), chev("list", l.id, T("Open"))));
      } else for (const k of d.ids) {
        const x = kcMoney.find(k);
        if (x) H.push(line(COIN, cap(x.w) + " \xB7 " + kcMoney._.money(x.a, x.c), T("Added to My money"), chev("money", "", T("Open"))));
      }
    }
    const same = D.filter((d) => d.k === "l" && !d.ids.length && listBy(d.id));
    for (const d of same) H.push(line(LIST, title(listBy(d.id)), T("It was already on the list."), chev("list", d.id, T("Open"))));
    if (!H.length) return `<div class="kdy kdy-off">${E(T(m.undone ? "Undone." : "All done."))}</div>`;
    return `<section class="kdy" aria-label="${E(T("KC did this"))}"><h4>${svg(OK)}${E(T(live.some((d) => d.k === "r" && !rem(d.id).at) ? "Saved" : "Done"))}</h4>${H.join("")}${med ? `<p>${E(T("Don't rely on KC alone for medicine: a notice can come late or not at all."))}</p>` : ""}${live.length || closed ? `<div class="kdy-foot">${live.length && Date.now() - (m.t || 0) < DAY ? `<button type="button" data-kdy="undo" data-i="${i}">${E(T("Undo"))}</button>` : ""}${closed && !isOn() ? `<button type="button" data-kdy="on">${E(T("Tell me when KC is closed too"))}</button>` : ""}</div>` : ""}</section>`;
  }
  let sheet = null, view = "rem", open1 = "";
  const shown = () => sheet && sheet.classList.contains("show"), showsShared = () => !!shown() && (view === "lists" || view.startsWith("l:") && !!(listBy(view.slice(2)) || {}).sh);
  function remRow(x) {
    const late = x.at && x.at <= Date.now(), on = open1 === x.id;
    return `<div class="kdy-item${late ? " due" : ""}" data-row="${x.id}"><button type="button" class="kdy-tick" data-kdy="done" data-id="${x.id}" aria-label="${E(T("Done"))}: ${E(x.w)}">${svg(OK)}</button><button type="button" class="kdy-main" data-kdy="edit" data-id="${x.id}" aria-expanded="${on}"><b dir="auto" data-noi18n>${E(x.w)}</b><small data-noi18n>${E(whenText(x))}</small></button>${!x.at && !on ? SOON(x.id) : ""}${on ? `<form class="kdy-edit" data-form="${x.id}"><label>${E(T("What"))}<input name="w" maxlength="140" value="${E(x.w)}" dir="auto" autocomplete="off"></label><label>${E(T("When"))}<input name="at" type="datetime-local" value="${local(x.at || morning())}"></label><label>${E(T("Repeat"))}<select name="r"><option value="">${E(T("Once"))}</option>${Object.entries(EVERY).map(([k, t]) => `<option value="${k}"${x.r === k ? " selected" : ""}>${E(T(t))}</option>`).join("")}</select></label><div class="kdy-foot"><button type="submit" class="btn">${E(T("Save"))}</button><button type="button" data-kdy="cal" data-id="${x.id}">${E(T("Put it in my calendar"))}</button><button type="button" data-kdy="del" data-id="${x.id}">${E(T("Delete"))}</button></div></form>` : ""}</div>`;
  }
  function remHtml() {
    const now = Date.now(), A = R().list.slice().sort((a, b) => (a.at || 1) - (b.at || 1)), P = [["", A.filter((x) => !x.at)], ["Now", A.filter((x) => x.at && x.at <= now)], ["Today", A.filter((x) => x.at > now && day0(x.at) === day0(now))], ["Later", A.filter((x) => x.at > now && day0(x.at) !== day0(now))]];
    const on = isOn(), med = A.some((x) => x.med);
    return `<form class="kmo-add" data-form="new"><input id="kdyNew" maxlength="200" autocomplete="off" dir="auto" enterkeyhint="done" aria-label="${E(T("New reminder"))}" placeholder="${E(T("Tomorrow at 9 dentist"))}"><button type="submit" class="btn">${E(T("Add"))}</button></form><div class="kdy-foot"><button type="button" data-kdy="speak"${hearing === "on" ? ' class="on"' : ""}${hearing === "wait" ? " disabled" : ""}>${svg(micPic)}${E(T(hearing === "on" ? "Listening\u2026 tap to finish" : hearing ? "Turning speech into text\u2026" : "Voice note"))}</button><button type="button" data-kdy="calfile">${E(T("Open a calendar file"))}</button></div>` + (A.length ? P.map(([t, l]) => l.length ? (t ? `<h3>${E(T(t))}</h3>` : "") + l.map(remRow).join("") : "").join("") : `<p class="kmo-soft">${E(T("Nothing to remember right now. You can also just tell KC in the chat: remind me at 6 to call mum."))}</p>`) + `<div class="kdy-set"><button type="button" role="switch" aria-checked="${on}" data-kdy="${on ? "off" : "on"}"><span><b>${E(T("Tell me when KC is closed too"))}</b><small>${E(T(N() ? "Your phone keeps the time. Nothing leaves it." : "KC's server gets only the time. What it is about stays on this device."))}</small></span><i></i></button>${med ? `<p>${E(T("Don't rely on KC alone for medicine: a notice can come late or not at all."))}</p>` : ""}${A.some((x) => x.at > now) ? `<button type="button" class="kmo-link" data-kdy="calall">${E(T("Put all of them in my calendar"))}</button>` : ""}</div>`;
  }
  const micPic = '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';
  let rec = null, hearing = "";
  const quiet = () => {
    rec = null;
    hearing = "";
    fill();
  };
  async function speak() {
    if (rec) return rec.stop && rec.stop();
    if (hearing) return;
    if (voicePrivate()) return say(T("Private mode is on, so your voice never leaves this phone. Turn it off in Settings to use voice."));
    if (!canRecord) return say(T("This browser can't record sound. Use the microphone on your keyboard instead."));
    hearing = "on";
    rec = {};
    fill();
    try {
      rec = await recordVoice({ max: 12e4, done: async (blob, ext) => {
        rec = null;
        if (!blob) {
          quiet();
          return say(T("KC didn't hear anything. Try again."));
        }
        hearing = "wait";
        fill();
        let t = "";
        try {
          t = str(await transcribe(blob, ext), 4e3);
        } catch (e) {
          quiet();
          return say(e.message);
        }
        quiet();
        if (!t) return say(T("KC didn't hear anything. Try again."));
        spokenNote(t);
      } });
      if (!shown()) {
        rec.cancel();
        quiet();
      }
    } catch (e) {
      quiet();
      say(T(/NotAllowed|Security/.test(e.name) ? "Allow the microphone for KC in your browser's settings." : "KC can't find a microphone on this device."));
    }
  }
  function spokenNote(t) {
    if (!hears(t) && t.split(" ").length < 13) {
      const q = kcDo.quick(t, code());
      if (q && q.at) {
        const x = addRem(q);
        if (x) {
          fill();
          again();
          say(T("Saved") + ": " + x.w + " \xB7 " + whenText(x));
        }
        return;
      }
    }
    note = t;
    if (sheet) sheet.classList.remove("show");
    try {
      newChat();
    } catch (_) {
    }
    window.send(t);
  }
  let cal = null, picker = null;
  async function calIn(file) {
    let L2 = [];
    try {
      if (!window.kcIcs) await loadScript("legacy/kc-ics.js?v=2");
      if (file.size > 4e6) throw 0;
      L2 = kcIcs(await file.text());
    } catch (_) {
      return say(T("KC can't read this file. A calendar file ends in .ics."));
    }
    const new2 = L2.filter((x) => !R().list.some((y) => y.w === x.w && (y.at === x.at || y.r && y.r === x.r)));
    if (!new2.length) return say(T(L2.length ? "All of these are already in KC." : "There is nothing in this file that is still to come."));
    const free = !window.kcPlan || kcPlan.pro() ? 30 : Math.max(0, kcPlan.FREE_LIMITS.reminders - counted());
    let n = 0;
    cal = { all: L2.length, list: new2.slice(0, 200).map((x) => ({ ...x, on: MED.test(x.w) || n++ < free })) };
    open("cal");
  }
  function calFile() {
    if (!picker) {
      picker = document.createElement("input");
      picker.type = "file";
      picker.id = "kdyFile";
      picker.accept = ".ics,text/calendar";
      picker.hidden = true;
      document.body.appendChild(picker);
      picker.onchange = () => {
        const f = picker.files[0];
        picker.value = "";
        if (f) calIn(f);
      };
    }
    picker.click();
  }
  function calHtml() {
    const n = cal.list.filter((x) => x.on).length;
    return `<p class="kmo-soft">${E(T("Choose what KC should remind you of. The file was read on this device only."))}</p>${cal.list.map((x, i) => `<div class="kdy-item"><button type="button" class="kdy-tick" role="checkbox" aria-checked="${x.on}" data-kdy="calpick" data-id="${i}" aria-label="${E(x.w)}">${svg(OK)}</button><button type="button" class="kdy-main" data-kdy="calpick" data-id="${i}" tabindex="-1" aria-hidden="true"><b dir="auto" data-noi18n>${E(x.w)}</b><small><span data-noi18n>${E(whenText(x))}</span>${x.once ? " \xB7 " + E(T("only the next date")) : ""}${x.zone ? " \xB7 " + E(T("check the time")) : ""}</small></button></div>`).join("")}<div class="kdy-stick"><button type="button" class="btn" data-kdy="calsave"${n ? "" : " disabled"}>${E(T("Remind me of these: {1}", n))}</button></div>`;
  }
  function calSave() {
    const A = cal.list.filter((x) => x.on), need = A.filter((x) => !MED.test(x.w)).length;
    if (need && !room(need)) return;
    const ids = A.map((x) => addRem({ w: x.w, at: x.at, r: x.r })).filter(Boolean).map((x) => x.id);
    cal = null;
    view = "rem";
    undo(T("{1} reminders saved", ids.length), () => ids.forEach(dropRem));
  }
  const listsHtml = () => {
    const A = L().list.slice().sort((a, b) => b.u - a.u);
    return `<form class="kmo-add" data-form="newlist"><input id="kdyNew" maxlength="40" autocomplete="off" dir="auto" enterkeyhint="done" aria-label="${E(T("New list"))}" placeholder="${E(T("Shopping, holiday, things to do"))}"><button type="submit" class="btn">${E(T("Add"))}</button></form>` + (A.length ? A.map((l) => {
      const n = l.items.filter((x) => !x.x).length;
      return `<button type="button" class="kdy-list" data-kdy="list" data-id="${l.id}"><span><b dir="auto" data-noi18n>${E(title(l))}</b><small dir="auto" data-noi18n>${E(l.items.filter((x) => !x.x).slice(0, 4).map((x) => x.t).join(", ") || T("Nothing on it"))}${l.sh ? " \xB7 " + E(T("Shared")) : ""}</small></span><em data-noi18n>${n || ""}</em>${svg(NEXT)}</button>`;
    }).join("") : `<p class="kmo-soft">${E(T("No lists yet. You can also just tell KC in the chat: put milk and bread on the list."))}</p>`);
  };
  function listHtml(l) {
    const row = (x) => `<div class="kdy-item${x.x ? " off" : ""}"><button type="button" class="kdy-tick" role="checkbox" aria-checked="${!!x.x}" data-kdy="tick" data-id="${x.id}" aria-label="${E(x.t)}">${svg(OK)}</button><button type="button" class="kdy-main" data-kdy="tick" data-id="${x.id}" tabindex="-1" aria-hidden="true"><b dir="auto" data-noi18n>${E(x.t)}</b></button><button type="button" class="kn-b" data-kdy="rm" data-id="${x.id}" aria-label="${E(T("Remove"))}: ${E(x.t)}">${svg(X)}</button></div>`, open2 = l.items.filter((x) => !x.x), off = l.items.filter((x) => x.x).sort((a, b) => b.x - a.x);
    return `<form class="kmo-add" data-form="item"><input id="kdyNew" maxlength="300" autocomplete="off" dir="auto" enterkeyhint="done" aria-label="${E(T("Add to the list"))}" placeholder="${E(T("Milk, bread, eggs"))}"><button type="submit" class="btn">${E(T("Add"))}</button></form>${open2.map(row).join("")}${!open2.length ? `<p class="kmo-soft">${E(T(off.length ? "All done." : "Nothing on it"))}</p>` : ""}${off.length ? `<h3>${E(T("Ticked"))}<button type="button" data-kdy="clear">${E(T("Remove ticked"))}</button></h3>${off.map(row).join("")}` : ""}${window.kcLists ? l.sh ? `<div class="kdy-share"><p><b>${E(T("Shared"))}</b> ${E(T(l.sh.mine ? "Everyone with the link sees this list and can change it. KC's server can't read it." : "Somebody shared this list with you. What you change, the others see too."))}</p><div class="kdy-foot"><button type="button" data-kdy="share">${E(T("Send the link"))}</button><button type="button" data-kdy="unshare">${E(T(l.sh.mine ? "Stop sharing" : "Leave the shared list"))}</button></div></div>` : `<div class="kdy-share"><p>${E(T("Use this list together: everyone sees at once what is ticked. The others need no account."))}</p><div class="kdy-foot"><button type="button" data-kdy="share">${E(T("Share with family"))}</button></div></div>` : ""}<div class="kdy-foot"><button type="button" data-kdy="send">${E(T("Send as text"))}</button><button type="button" data-kdy="name">${E(T("Rename"))}</button><button type="button" data-kdy="dellist">${E(T("Delete list"))}</button></div>`;
  }
  function fill() {
    if (!shown()) return;
    const l = view.startsWith("l:") ? listBy(view.slice(2)) : null;
    if (view.startsWith("l:") && !l) view = "lists";
    if (view === "cal" && !cal) view = "rem";
    const sub = !!l || view === "cal";
    const had = document.activeElement && document.activeElement.id === "kdyNew", was = had ? document.activeElement.value : "", bd = sheet.querySelector(".kdy-page"), top = bd.parentNode.scrollTop;
    sheet.querySelector(".hd b").textContent = l ? title(l) : T(view === "cal" ? "From your calendar" : "Reminders and lists");
    sheet.querySelector(".hd b").toggleAttribute("data-noi18n", !!l);
    const back = sheet.querySelector("[data-kdy=back]");
    back.hidden = !sub;
    back.setAttribute("aria-label", T("Back"));
    sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    bd.innerHTML = l ? listHtml(l) : view === "cal" ? calHtml() : `<div class="kdy-tabs" role="tablist">${[["rem", "Reminders"], ["lists", "Lists"]].map(([k, t]) => `<button type="button" role="tab" aria-selected="${view === k}" data-kdy="tab" data-id="${k}">${E(T(t))}</button>`).join("")}</div>` + (view === "lists" ? listsHtml() : remHtml());
    if (had) {
      const i = sheet.querySelector("#kdyNew");
      if (i) {
        i.value = was;
        i.focus();
      }
    }
    bd.parentNode.scrollTop = top;
  }
  function open(v, row) {
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.className = "sheet";
      sheet.id = "kcDaySheet";
      sheet.setAttribute("data-noi18n", "");
      sheet.innerHTML = `<div class="card"><div class="hd"><button class="iconbtn" type="button" data-kdy="back" hidden>${svg('<path d="m15 6-6 6 6 6"/>')}</button><b></b><button class="iconbtn" data-close type="button">${svg(X)}</button></div><div class="bd"><div class="kdy-page kmo"></div></div></div>`;
      document.body.appendChild(sheet);
      sheet.addEventListener("click", (e) => {
        if (e.target === sheet || e.target.closest("[data-close]")) {
          sheet.classList.remove("show");
          if (rec && rec.cancel) {
            rec.cancel();
            rec = null;
            hearing = "";
          }
          again();
        }
      });
      sheet.addEventListener("submit", submit);
    }
    if (window.closeSide) try {
      closeSide();
    } catch (_) {
    }
    view = v || "rem";
    open1 = row || "";
    sheet.classList.add("show");
    fill();
    if (row) {
      const r = sheet.querySelector(`[data-row="${row}"]`);
      if (r) r.scrollIntoView({ block: "center" });
    }
    if (window.kcLists && showsShared()) kcLists.sync();
  }
  function submit(e) {
    e.preventDefault();
    const f = e.target, what = f.dataset.form, i = f.querySelector("#kdyNew"), t = i ? i.value.trim() : "";
    if (i && !t) return i.focus();
    if (what === "new") {
      if (window.kcBox && kcBox.wants(t, []) === "jobs") {
        i.value = "";
        return kcBox.go("jobs");
      }
      const q = kcDo.quick(t, code());
      if (!q) return say(T("KC did not understand that time. Try: tomorrow at 9."));
      const x = addRem(q);
      if (x) {
        i.value = "";
        fill();
        sheet.querySelector("#kdyNew").focus();
      }
      return;
    }
    if (what === "newlist") {
      const l = findList(t, true);
      l.u = Date.now();
      keep();
      i.value = "";
      i.blur();
      view = "l:" + l.id;
      fill();
      return sheet.querySelector("#kdyNew").focus();
    }
    if (what === "item") {
      const l = listBy(view.slice(2));
      addItems(l, t.split(/\s*[,;،؛、，；\n]\s*/));
      i.value = "";
      fill();
      return sheet.querySelector("#kdyNew").focus();
    }
    const at = new Date(f.elements.at.value).getTime(), w = str(f.elements.w.value), r = f.elements.r.value;
    if (!w) return f.elements.w.focus();
    if (!at) return f.elements.at.focus();
    if (at <= Date.now() && !r) return say(T("That time is already over."));
    setRem(what, { w, r, at: at <= Date.now() ? kcDo.after(at, r, Date.now(), new Date(at).getDate()) : at });
    open1 = "";
    fill();
    again();
    say(T("Saved"));
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-kdy]");
    if (!b) return;
    e.stopPropagation();
    const a = b.dataset.kdy, k = b.dataset.id, l = view.startsWith("l:") ? listBy(view.slice(2)) : null;
    if (a === "at") {
      const v = b.dataset.t, at = v === "eve" ? evening() || Date.now() + 60 * MIN : v === "tom" ? morning() : Date.now() + v * MIN;
      setRem(k, { at });
      again();
      return fill();
    }
    if (a === "edit" || a === "rem") {
      if (!shown() || a === "rem") open("rem");
      open1 = open1 === k ? "" : k;
      fill();
      const r = sheet.querySelector(`[data-row="${k}"]`);
      if (r) r.scrollIntoView({ block: "nearest" });
      return;
    }
    if (a === "done") {
      if (rem(k)) undo(T("Done"), done(k));
      return;
    }
    if (a === "del") {
      open1 = "";
      return undo(T("Deleted"), dropRem(k));
    }
    if (a === "cal") return calendar([rem(k)]);
    if (a === "calall") return calendar(R().list.filter((x) => x.at > Date.now() || x.r));
    if (a === "on") return void turnOn();
    if (a === "off") return turnOff();
    if (a === "tab") {
      view = k;
      open1 = "";
      return fill();
    }
    if (a === "back") {
      view = view === "cal" ? "rem" : "lists";
      cal = null;
      return fill();
    }
    if (a === "speak") return void speak();
    if (a === "calfile") return calFile();
    if (a === "calsave") return cal && calSave();
    if (a === "calpick") {
      const x = cal && cal.list[+k];
      if (x) {
        x.on = !x.on;
        fill();
        const c = sheet.querySelector(`.kdy-tick[data-id="${k}"]`);
        if (c) c.focus({ preventScroll: true });
      }
      return;
    }
    if (a === "money") return kcMoney.open();
    if (a === "list") return open("l:" + k);
    if (a === "lists") return open("lists");
    if (a === "all") return open("rem");
    if (a === "undo") {
      try {
        const m = curChat().msgs[+b.dataset.i], D = did(m);
        takeBack(D);
        m.undone = 1;
        keep();
        again();
        say(T("Undone."));
      } catch (_) {
      }
      return;
    }
    if (!l) return;
    if (a === "tick") {
      const x = l.items.find((y) => y.id === k);
      if (x) {
        x.x = x.x ? 0 : Date.now();
        x.u = Math.max(Date.now(), x.u + 1);
        l.u = Date.now();
        keep();
        fill();
        const n = sheet.querySelector(`.kdy-tick[data-id="${k}"]`);
        if (n) n.focus({ preventScroll: true });
      }
      return;
    }
    if (a === "rm") return undo(T("Removed"), dropItems(l, [k]));
    if (a === "clear") return undo(T("Removed"), dropItems(l, l.items.filter((x) => x.x).map((x) => x.id)));
    if (a === "dellist") {
      view = "lists";
      return undo(T("Deleted"), dropList(l.id));
    }
    if (a === "share") return void kcLists.share(l);
    if (a === "unshare") return void kcLists.stop(l);
    if (a === "name") {
      const h = sheet.querySelector(".hd b");
      h.innerHTML = `<input id="kdyName" maxlength="40" dir="auto" value="${E(title(l))}" aria-label="${E(T("Rename"))}">`;
      const i = h.firstChild, end = () => {
        const n = str(i.value, 40);
        if (n && n !== title(l)) {
          l.n = n;
          l.nu = l.u = Date.now();
          keep();
        }
        fill();
      };
      i.focus();
      i.select();
      i.onkeydown = (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          i.blur();
        }
      };
      i.onblur = end;
      return;
    }
    if (a === "send") {
      const t = asText(l);
      if (navigator.share) navigator.share({ title: title(l), text: t }).catch(() => {
      });
      else navigator.clipboard.writeText(t).then(() => say(T("Copied"))).catch(() => say(T("Couldn't copy")));
    }
  });
  function due() {
    const now = Date.now(), O = [];
    for (const x of R().list) if (x.at) O.push({ id: x.id, k: "ring", w: x.w, due: x.at, line: whenText(x), show: x.at <= now || day0(x.at) === day0(now) });
    else O.push({ id: x.id, k: "ring", w: x.w, due: now, line: T("When?"), show: true });
    for (const l of L().list) {
      const n = l.items.filter((x) => !x.x);
      if (n.length) O.push({ id: l.id, k: "list", w: title(l), due: now + DAY, line: n.slice(0, 3).map((x) => x.t).join(", ") + (n.length > 3 ? " +" + (n.length - 3) : ""), show: now - l.u < 3 * DAY });
    }
    return O;
  }
  setInterval(look, 15e3);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      look();
      ring1();
    }
  });
  addEventListener("online", sync);
  const hash = () => {
    if (location.hash !== "#remind") return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (_) {
    }
    open("rem");
  };
  addEventListener("hashchange", hash);
  const begin = () => {
    if (!(window.__keychat && window.__keychat.ready)) return void setTimeout(begin, 300);
    look();
    hash();
    sync();
  };
  begin();
  window.kcMyDay = { hears, act, near, plan, hasAll, planHtml, cardHtml, open, due, done, subscribe, out, take, rem, isOn, calIn, _: { R, L, addRem, setRem, dropRem, findList, addItems, soon, ics, send, look, whenText, turnOn, merge, keep, fill, again, tell, session, server, listOf, title, open, id, showsShared, dropItems, dropList, spokenNote } };
})();
