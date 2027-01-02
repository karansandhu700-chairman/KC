/* Next up: at most three lines on the start screen with what this person chose to keep. Nothing enters without a tap.
     date   a day to act by, from a letter or a paper (kc-cards.js: "Keep in Next up")
     cards  flashcards or quiz mistakes, each brought back just before it may be forgotten (FSRS, vendor/fsrs)
     job    a follow-up for an application (resume.js)
     bill   a bill that is due soon (kc-money.js keeps it)
     dinner today's dinner from the week of meals (kc-home.js keeps it)
     paper  a paper that ends soon (kc-papers.js keeps it; how many days before is the person's choice)
   Without Pro a few things and one card set fit in at a time (plans.js: next, sets). What is already there always stays.
   No notices, no streaks, no counting of days missed. Uses no AI. Data: S.nextUp and S.decks, kept with the chats on this device. */
(function () {
  "use strict";
  if (window.kcNext) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n || 120), DAY = 864e5, STEPS = [1, 3, 7, 16, 35, 90];
  const st = () => (window.__keychat || {}).S || {}, keep = () => { try { save(); } catch (_) { /* the app is still starting */ } };
  const start = t => new Date(t).setHours(0, 0, 0, 0), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.setHours(0, 0, 0, 0); };
  const id = () => Math.random().toString(36).slice(2, 10);
  /* what a backup or an old version brings is somebody else's data until it has the right shape */
  const items = () => { const s = st(); if (!Array.isArray(s.nextUp)) s.nextUp = []; return s.nextUp = s.nextUp.filter(x => x && typeof x === "object" && /^(date|job)$/.test(x.k) && x.w && Number.isFinite(x.due)); };
  const decks = () => { const s = st(); if (!Array.isArray(s.decks)) s.decks = []; return s.decks = s.decks.filter(d => d && typeof d === "object" && Array.isArray(d.c) && d.c.length); };
  const dayOf = s => { const m = /^(\d{4})-?(\d\d)-?(\d\d)$/.exec(String(s)); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : NaN; };
  const again = () => { if (typeof window.renderAll === "function") renderAll(); else try { renderAll(); } catch (_) { /* nothing on screen yet */ } };

  /* ---------- keeping ---------- */
  const more = (kind, have) => { if (!window.kcPlan || kcPlan.room(kind, have)) return true; const n = kcPlan.FREE_LIMITS[kind]; kcPlan.wall(T(kind === "sets" ? "Free keeps {1} card set in Next up. Pro has no KC limit." : "Free keeps {1} things in Next up. Pro has no KC limit.", n), T("Next up is full ({1}). Finish or remove one first.", n)); return false; };
  function addDate(day, what) { const due = dayOf(day), w = str(what); if (!w || !Number.isFinite(due)) return false; if (hasDate(day, what)) return true; if (!more("next", items().filter(x => x.k !== "date" || Date.now() - x.due < 14 * DAY).length)) return false; items().push({ id: id(), k: "date", w, due, go: str(st().cur, 40) }); keep(); return true; }
  const hasDate = (day, what) => { const due = dayOf(day), w = str(what); return items().some(x => x.k === "date" && x.due === due && x.w === w); };
  function addJob(co, role) { co = str(co, 80); if (!co) return false; if (!hasJob(co, role)) { if (!more("next", items().filter(x => x.k !== "date" || Date.now() - x.due < 14 * DAY).length)) return false; items().push({ id: id(), k: "job", w: co, role: str(role, 80), at: Date.now(), due: plus(7) }); keep(); } return true; }
  const hasJob = (co, role) => items().some(x => x.k === "job" && x.w === str(co, 80) && x.role === str(role, 80));
  /* cards: [{f, b}]. A deck with the same name grows; a card that is already in it keeps its place */
  function addCards(title, cards) {
    title = str(title, 90) || T("Flashcards"); const D = decks(); let d = D.find(x => x.t === title); if (!d) { if (!more("sets", D.length)) return false; d = { id: id(), t: title, c: [] }; D.push(d); }
    for (const c of cards) { const f = str(c.f, 300), b = str(c.b, 500); if (f && b && !d.c.some(x => x.f === f) && d.c.length < 300) d.c.push({ f, b, n: 0, due: plus(1) }); }
    if (!d.c.length) D.splice(D.indexOf(d), 1); if (D.length > 40) D.shift(); keep(); return d.c.length > 0;
  }
  const hasCards = (title, cards) => { const d = decks().find(x => x.t === (str(title, 90) || T("Flashcards"))); return !!d && cards.every(c => d.c.some(x => x.f === str(c.f, 300))); };
  /* the person said "I know it" (first try or not) or "Again later" */
  function learned(title, front, knew) { const d = decks().find(x => x.t === str(title, 90)), c = d && d.c.find(x => x.f === front); if (!c || c.l === day0(Date.now())) return; c.n = knew ? Math.min(STEPS.length - 1, (c.n || 0) + 1) : 0; c.due = plus(STEPS[c.n]); if (c.s) { c.s = knew ? Math.max(c.s, STEPS[c.n]) : 1; c.l = day0(Date.now()); } keep(); }

  /* When a card comes back: the FSRS-6 model works it out for every card from the four answers Again, Hard, Good and Easy (90% to be remembered then).
     A card has s (days until the chance to know it falls to 90%), d (how hard, 1 to 10), l (day of the last answer), r (answers), x (forgotten).
     Cards from before have only their step; they start with the days they had already reached. Without the library KC keeps the old fixed steps. */
  let sched = null, asked = null; const day0 = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  const ready = () => asked || (asked = (async () => { await window.kcMemoKit(); sched = await window.FSRS.DefaultScheduler({ version: "FSRS-6", desiredRetention: .9, maximumInterval: 365, enableShortTerm: false, enableFuzz: false }); })().catch(() => { asked = null; }));
  const find = (title, front) => { const d = decks().find(x => x.t === str(title, 90)); return d && d.c.find(x => x.f === str(front, 300)); };
  function state(c, now) {
    const blank = sched.newCard({ now: new Date(now), cardId: "kc" }), old = !c.s && c.n > 0; if (!c.s && !old) return blank;
    const s = old ? STEPS[Math.min(STEPS.length - 1, Math.floor(c.n))] : c.s, due = Number.isFinite(c.due) ? day0(c.due) : now, last = Math.min(now, old ? due - s * DAY : c.l || now);
    return { ...blank, stability: s, difficulty: old ? 5 : c.d, state: 2, scheduleStatus: "review", lastReviewAt: new Date(last), dueAt: new Date(due), reps: old ? c.n : c.r || 1, lapses: c.x || 0, scheduledDays: Math.max(0, Math.round((due - last) / DAY)) };
  }
  /* the days until the card comes back, for the four answers. null: the library is not here, the card is not kept, or it was answered today */
  function days(title, front) { const c = sched && find(title, front), now = day0(Date.now()); if (!c || c.l === now) return null; try { return [...sched.preview({ card: state(c, now), now: new Date(now) })].map(x => Math.max(1, Math.round((x.card.dueAt - now) / DAY))); } catch (_) { return null; } }
  /* only the first answer of a day counts: practising a card ten times in one evening is not ten evenings */
  function grade(title, front, g) {
    const c = find(title, front); if (!c) return; if (!sched) return learned(title, front, g > 1); const now = day0(Date.now()); if (c.l === now) return;
    const r = sched.review({ card: state(c, now), grade: g, now: new Date(now) }).card, n = Math.max(1, Math.round((r.dueAt - now) / DAY)); Object.assign(c, { s: r.stability, d: r.difficulty, l: now, r: r.reps, x: r.lapses, due: plus(n), n: g === 1 ? 0 : STEPS.filter(s => s <= n).length - 1 }); keep();
  }

  /* ---------- what is due ---------- */
  /* the papers load only when somebody opens them, so their days are read straight from where they are kept */
  const kept = () => { const p = st().papers; return p && Array.isArray(p.list) ? p.list : []; }, papers = () => kept().filter(p => p && p.id && p.w && !p.q && Number.isFinite(dayOf(p.e)) && Date.now() - dayOf(p.e) < 30 * DAY).map(p => ({ id: p.id, k: "paper", w: str(p.w), due: dayOf(p.e), r: Number(p.r) || 30 }));
  /* invoices the person sent (kc-invoice.js): not paid and due within 3 days, or time for the next one of a repeating invoice */
  const bills = () => { const p = st().invoices, now = Date.now(), L = []; for (const x of p && Array.isArray(p.list) ? p.list : []) { if (!x || !x.id || !x.to || !x.to.n) continue; if (x.m && !x.paid && Number.isFinite(dayOf(x.e))) L.push({ id: x.id, k: "owed", w: str(x.to.n), due: dayOf(x.e), sum: window.kcMoney ? kcMoney._.money(x.s, x.c) : "", show: dayOf(x.e) - now < 3 * DAY }); if (x.r && Number.isFinite(dayOf(x.nx))) L.push({ id: x.id + ":r", k: "again", w: str(x.to.n), due: dayOf(x.nx), show: dayOf(x.nx) <= now }); } return L; };
  /* today's dinner, read where kc-home.js keeps it, so that page need not load for it */
  const food = () => { const h = st().home; return h && Array.isArray(h.week) ? h.week : []; }, isoDay = t => new Date(t).toLocaleDateString("sv-SE"), dinner = () => food().filter(x => x && x.id && x.n && x.m === "d" && !x.ok && x.d === isoDay(Date.now())).slice(0, 1).map(x => ({ id: x.id, k: "dinner", w: str(x.n), due: new Date().setHours(18, 0, 0, 0), line: T("Dinner") + (x.min ? " · " + T("{1} min", x.min) : "") }));
  function list(all) {
    const now = Date.now(), L = items().filter(x => all || (x.off || 0) <= now && (x.k !== "date" || x.due - now < 60 * DAY && now - x.due < 14 * DAY) && (x.k !== "job" || x.due <= now)).map(x => ({ id: x.id, k: x.k, w: x.w, role: x.role, due: x.due }));
    for (const d of decks()) { const n = d.c.filter(c => !(c.due > now)).length; if (all || n && (d.off || 0) <= now) L.push({ id: d.id, k: "cards", w: d.t, n, due: Math.min(...d.c.map(c => c.due || 0)) }); }
    if (window.kcMoney) for (const b of kcMoney.due()) { const o = (st().nextOff || {})[b.id] || 0; if (all || b.due - now < 5 * DAY && o <= now) L.push(b); }
    for (const p of papers()) { const o = (st().nextOff || {})[p.id] || 0; if (all || p.due - now < p.r * DAY && o <= now) L.push(p); }
    for (const b of bills()) { const o = (st().nextOff || {})[b.id] || 0; if (all || b.show && o <= now) L.push(b); }
    for (const x of dinner()) if (all || ((st().nextOff || {})[x.id] || 0) <= now) L.push(x);
    if (window.kcMyDay) for (const x of kcMyDay.due()) { const o = (st().nextOff || {})[x.id] || 0; if (all || x.show && o <= now) L.push(x); }
    return L.sort((a, b) => a.due - b.due);
  }
  const left = due => { const n = Math.round((start(due) - start(Date.now())) / DAY); return n === 1 ? T("Tomorrow") : n > 0 ? T("{1} days left", n) : n ? T("The day has passed") : T("Today"); };
  const line = x => x.line ? x.line : x.k === "again" ? T("Time for the next invoice") + (x.due > Date.now() ? " · " + left(x.due) : "") : x.k === "bill" || x.k === "owed" ? x.sum + " · " + (start(x.due) < start(Date.now()) ? T("Was due on {1}", new Date(x.due).toLocaleDateString(document.documentElement.lang || "en", { day: "numeric", month: "short" })) : left(x.due)) : x.k === "cards" ? x.n ? T("{1} cards to review", x.n) : left(x.due) : x.k === "paper" ? T("Ends on {1}", new Date(x.due).toLocaleDateString(document.documentElement.lang || "en", { day: "numeric", month: "short", year: "numeric" })) + " · " + left(x.due) : x.k === "job" ? T("Write my follow-up message") + (x.due > Date.now() ? " · " + left(x.due) : "") : left(x.due);
  const PIC = { dinner: '<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h20M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>', ring: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', owed: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', again: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>', paper: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', bill: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.500h18M7 15h3"/>', date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', cards: '<rect x="3" y="7" width="14" height="14" rx="2.500"/><path d="M8 3h10.500A2.500 2.500 0 0 1 21 5.500V16"/>', job: '<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' };
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const row = x => `<div class="kn-row" data-kn="${E(x.id)}"><button type="button" class="kn-go" data-kn-do="go">${svg(PIC[x.k])}<span><b dir="auto" data-noi18n>${E(x.w)}</b><small>${E(line(x))}</small></span></button>${x.k === "cards" || x.k === "list" ? "" : `<button type="button" class="kn-b" data-kn-do="done" aria-label="${E(T(x.k === "bill" || x.k === "owed" ? "Paid" : "Done"))}: ${E(x.w)}">${svg('<path d="m5 13 4 4L19 7"/>')}</button>`}<button type="button" class="kn-b" data-kn-do="more" aria-expanded="false" aria-label="${E(T("More"))}: ${E(x.w)}">${svg('<path d="M5 12h.01M12 12h.01M19 12h.01"/>')}</button><div class="kn-act" hidden><button type="button" data-kn-do="later">${E(T("Tomorrow"))}</button><button type="button" data-kn-do="off">${E(T("Remove"))}</button></div></div>`;
  /* "Today" on the start screen: the weather if the person gave a town, a list or morning page of today, up to four things that are due,
     and under "Next up" one or two that come later. Nobody with an empty KC sees it. extra: rows the start screen already has (kc-design.js) */
  const isNow = x => x.k === "list" || x.due < plus(1);
  function html(extra) {
    const L = list(), all = list(true).length, sky = window.kcToday ? kcToday.row() : "", sum = L.length < 3 && window.kcMoney ? kcMoney.line() : ""; if (!L.length && !sum && !sky && !extra) return "";
    const purse = sum ? `<div class="kn-row"><button type="button" class="kn-go" data-kn-do="money">${svg(PIC.bill)}<span><b>${E(T("My money"))}</b><small data-noi18n>${E(sum)}</small></span></button></div>` : "";
    const A = L.filter(isNow).slice(0, 4), B = L.filter(x => !isNow(x)).slice(0, A.length > 2 ? 1 : 2), day = new Date().toLocaleDateString(document.documentElement.lang || "en", { weekday: "long", day: "numeric", month: "short" });
    return `<section class="kn" aria-label="${E(T("Today"))}"><h2><span>${E(T("Today"))} <small data-noi18n>${E(day)}</small></span>${all > A.length + B.length ? `<button type="button" data-kn-do="all">${E(T("See all"))}</button>` : ""}</h2>${sky}${extra || ""}${A.map(row).join("")}${B.length && !A.length && !extra ? `<p class="kn-none">${E(T("Nothing is due today."))}</p>` : ""}${B.length ? `<h3>${E(T("Next up"))}</h3>` + B.map(row).join("") : ""}${purse}</section>`;
  }

  /* ---------- acting ---------- */
  function drop(key) { const s = st(), was = { a: items().slice(), b: decks().slice() }; s.nextGone = (Array.isArray(s.nextGone) ? s.nextGone : []).concat(key).slice(-300); s.nextUp = was.a.filter(x => x.id !== key); s.decks = was.b.filter(x => x.id !== key); keep(); draw(); return () => { s.nextGone = s.nextGone.filter(x => x !== key); s.nextUp = was.a; s.decks = was.b; keep(); draw(); }; }
  function review(d) {
    ready();
    const now = Date.now(); let due = d.c.filter(c => !(c.due > now)); if (!due.length) due = d.c.slice(); due = due.slice(0, 20);
    const s = st(), text = "```cards\n" + JSON.stringify({ title: d.t, day: new Date().toISOString().slice(0, 10), cards: due.map(c => ({ front: c.f, back: c.b })) }) + "\n```"; let c = (s.chats || []).find(x => x.id === d.chat);
    if (!c) { s.cur = null; c = ensureChat(d.t); d.chat = c.id; } s.cur = c.id; const last = c.msgs[c.msgs.length - 1]; if (!last || last.content !== text) c.msgs.push({ role: "assistant", content: text, t: now }); c.updated = now; keep(); renderAll();
  }
  function go(key) {
    const x = items().find(i => i.id === key), d = decks().find(i => i.id === key), sh = document.getElementById("kcNextSheet"); if (sh) sh.classList.remove("show"); if (d) return review(d); if (food().some(y => y.id === key)) return kcBox.go("meals", { id: key }); { const y = window.kcMyDay && kcMyDay.due().find(y => y.id === key); if (y) return kcMyDay.open(y.k === "list" ? "l:" + key : "rem"); } if (!x && bills().some(b => b.id === key)) return kcBox.go("invoice", /:r$/.test(key) ? { again: key.slice(0, -2) } : { id: key }); if (!x && kept().some(p => p.id === key)) return kcBox.go("papers", { id: key }); if (!x) return window.kcMoney && kcMoney.due().some(b => b.id === key) ? kcMoney.open({ bill: true }) : void 0;
    if (x.k === "date") { if ((st().chats || []).some(c => c.id === x.go)) return window.kcDesign ? kcDesign.goTo(x.go) : void 0; return fill(x.w + ": "); }
    let on = ""; try { on = new Date(x.at).toLocaleDateString(document.documentElement.lang || "en", { day: "numeric", month: "long" }); } catch (_) { /* no date is fine */ }
    fill(T("Write a short, polite follow-up message about my application. Company: {1}. Role: {2}. I applied on: {3}.", x.w, x.role || "-", on || "-"));
  }
  /* the words are put into the box: the person reads them and sends them */
  function fill(t) { try { st().cur = null; renderAll(); } catch (_) { /* stay in this chat */ } const i = document.getElementById("input"); if (!i) return; i.value = t; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); }
  function act(e) {
    const b = e.target.closest("[data-kn-do]"); if (!b) return; e.stopPropagation(); const what = b.dataset.knDo, r = b.closest("[data-kn]"), key = r && r.dataset.kn;
    if (what === "all") return open(); if (what === "money") return kcMoney.open(); if (what === "go") return go(key);
    if (what === "more") { const a = r.querySelector(".kn-act"); a.hidden = !a.hidden; b.setAttribute("aria-expanded", String(!a.hidden)); return; }
    /* the dinner: cooked, changed with tomorrow's, or taken out of the week */
    const m = food().find(y => y.id === key); if (m) { const was = food().map(y => ({ ...y })), next = isoDay(plus(1)), h = st().home; if (what === "done") m.ok = 1; else if (what === "later") { const y = food().find(y => y.m === "d" && y.d === next); if (y) y.d = m.d; m.d = next; } else h.week = food().filter(y => y !== m); keep(); draw(); if (window.kcUndoToast) kcUndoToast(T(what === "done" ? "Cooked" : what === "later" ? "Moved" : "Removed"), () => { h.week = was; keep(); draw(); }); return; }
    if (what === "later") { const x = items().find(i => i.id === key) || decks().find(i => i.id === key); if (x) x.off = plus(1); else { const was = st().nextOff || {}, now = Date.now(); st().nextOff = { ...Object.fromEntries(Object.entries(was).filter(([, v]) => v > now)), [key]: plus(1) }; } keep(); draw(); return; }
    { const y = window.kcMyDay && kcMyDay.due().find(y => y.id === key); if (y) { if (what === "off" || y.k === "list") return go(key); const back = kcMyDay.done(key); draw(); if (window.kcUndoToast) kcUndoToast(T("Done"), () => { back(); draw(); }); return; } }
    if (window.kcMoney && kcMoney.due().some(b => b.id === key)) { if (what !== "done") return kcMoney.open({ bill: true }); const back = kcMoney.paid(key); draw(); if (window.kcUndoToast && back) kcUndoToast(T("Paid, and added to My money"), () => { back(); draw(); }); return; }
    /* paid, or: this repeating invoice is over */
    const v = bills().some(b => b.id === key) && st().invoices.list.find(x => x.id === key.replace(/:r$/, "")); if (v) { const was = { paid: v.paid, r: v.r, nx: v.nx }, on = { u: Date.now() }; if (/:r$/.test(key)) { on.r = ""; on.nx = ""; } else if (what === "done") on.paid = new Date().toLocaleDateString("sv-SE"); else return kcBox.go("invoice", { id: key }); Object.assign(v, on); keep(); draw(); if (window.kcUndoToast) kcUndoToast(T(on.paid ? "Paid" : "Done"), () => { Object.assign(v, was, { u: Date.now() }); keep(); draw(); }); return; }
    const p = kept().find(x => x.id === key); if (p) { p.q = 1; keep(); draw(); if (window.kcUndoToast) kcUndoToast(T("Done"), () => { p.q = 0; keep(); draw(); }); return; }
    const undo = drop(key); if (window.kcUndoToast) kcUndoToast(T(what === "done" ? "Done" : "Removed"), undo);
  }
  document.addEventListener("click", e => { if (e.target.closest(".kn,#kcNextSheet")) act(e); });
  function draw() { const sh = document.getElementById("kcNextSheet"); if (sh && sh.classList.contains("show")) fillSheet(sh); again(); }
  const fillSheet = sh => { const L = list(true), week = plus(8), part = (t, P) => P.length ? `<h3>${E(T(t))}</h3>` + P.map(row).join("") : ""; sh.querySelector(".kn").innerHTML = part("Today", L.filter(isNow)) + part("Next 7 days", L.filter(x => !isNow(x) && x.due < week)) + part("Later", L.filter(x => !isNow(x) && x.due >= week)) || `<p class="kn-none">${E(T("All done."))}</p>`; };
  function open() {
    let sh = document.getElementById("kcNextSheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "kcNextSheet"; sh.innerHTML = `<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div><div class="bd"><div class="kn"></div></div></div>`; document.body.appendChild(sh); sh.addEventListener("click", e => { if (e.target === sh || e.target.closest("[data-close]")) sh.classList.remove("show"); }); }
    sh.querySelector(".hd b").textContent = T("Next up"); sh.querySelector("[data-close]").setAttribute("aria-label", T("Close")); fillSheet(sh); sh.classList.add("show");
  }
  /* a backup, a move to a new phone, the account: what is new comes in, what was removed here stays removed, and of a card the later date counts.
     The data is somebody else's until it is rebuilt here, field by field */
  const out = () => ({ items: items(), decks: decks() });
  function take(d) {
    if (!d || typeof d !== "object") return; const s = st(), I = items(), D = decks(), gone = new Set(Array.isArray(s.nextGone) ? s.nextGone : []), own = v => /^[\w.:@-]{1,40}$/.test(String(v || "")) ? String(v) : "", num = v => Number.isFinite(v) ? v : 0, list = v => Array.isArray(v) ? v.filter(x => x && typeof x === "object") : [];
    for (const x of list(d.items).slice(0, 500)) { const key = own(x.id), w = str(x.w); if (!key || gone.has(key) || !w || !/^(date|job)$/.test(x.k) || !Number.isFinite(x.due) || I.some(y => y.id === key)) continue; I.push({ id: key, k: x.k, w, due: x.due, go: own(x.go), role: str(x.role, 80), at: num(x.at) || Date.now(), off: num(x.off) }); }
    for (const x of list(d.decks).slice(0, 40)) { const key = own(x.id), t = str(x.t, 90); if (!key || gone.has(key) || !t) continue; let mine = D.find(y => y.id === key || y.t === t); if (!mine) { mine = { id: key, t, c: [], chat: own(x.chat) }; D.push(mine); }
      for (const c of list(x.c).slice(0, 300)) { const f = str(c.f, 300), b = str(c.b, 500), n = Math.max(0, Math.min(STEPS.length - 1, Math.floor(num(c.n)))), had = mine.c.find(y => y.f === f); if (!f || !b) continue; const mem = c.s > 0 && c.s < 4e4 && c.d >= 1 && c.d <= 10 && num(c.l) > 0 && c.l < Date.now() + DAY ? { s: c.s, d: c.d, l: c.l, r: Math.max(1, Math.floor(num(c.r))), x: Math.max(0, Math.floor(num(c.x))) } : null; if (!had) mine.c.push({ f, b, n, due: num(c.due), ...mem }); else if (mem || had.l ? num(mem && mem.l) > num(had.l) : num(c.due) > (had.due || 0)) { for (const k of ["s", "d", "l", "r", "x"]) delete had[k]; Object.assign(had, { n, due: num(c.due) }, mem); } } }
    s.decks = D.filter(x => x.c.length); keep();
  }
  window.kcNext = { out, take, html, list, addDate, hasDate, addCards, hasCards, learned, ready, days, grade, addJob, hasJob, open, _: { items, decks, STEPS } };
})();
