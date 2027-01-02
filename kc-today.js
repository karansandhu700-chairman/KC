/* The weather line in "Today" on the start screen, and the page behind it.
   Only a town the person typed here is used, never where the device is. Wikipedia finds the town, the weather service gets its place on the map
   (rounded to about a kilometre), and the choice is kept on this device. Source: MET Norway, CC BY 4.0, named on the page. It is asked at most once an hour, and only while KC is open.
   What is due today comes from kc-next.js, which draws the whole section. */
(function () {
  "use strict";
  if (window.kcToday) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "kc-town-v1", HOUR = 36e5, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, lang = () => document.documentElement.lang || "en";
  const CLOUD = "M7 16.500a4 4 0 0 1 .4-8 5.500 5.500 0 0 1 10.500 1.300 3.400 3.400 0 0 1-.4 6.700z", SMALL = "M7 13.500a3.600 3.600 0 0 1 .4-7.200 5 5 0 0 1 9.500 1.200 3 3 0 0 1-.4 6z";
  /* what the service calls it (83 names from the same few words), what KC says, and a small drawing */
  const LOOK = { clear: ["Clear sky", '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'], part: ["Partly cloudy", '<path d="M9 5.500a4 4 0 0 1 6.500 1"/><path d="M11 1.500v1.500M5.500 4l1 1M17.500 3.500l-1 1"/><path d="M7 19a4 4 0 0 1 .4-8 5.500 5.500 0 0 1 10.500 1.300 3.400 3.400 0 0 1-.4 6.700z"/>'], cloud: ["Cloudy", `<path d="${CLOUD}"/>`], fog: ["Fog", '<path d="M4 8h16M6 12h12M4 16h16"/>'], rain: ["Rain", `<path d="${SMALL}"/><path d="M8.500 17 7.500 20M12.500 17l-1 3M16.500 17l-1 3"/>`], sleet: ["Sleet", `<path d="${SMALL}"/><path d="M8.500 17 7.500 20M12 18.500h.01M16.500 17l-1 3"/>`], snow: ["Snow", `<path d="${SMALL}"/><path d="M8 17.500h.01M12 19.500h.01M16 17.500h.01M10 21.500h.01M14 21.500h.01"/>`], storm: ["Thunderstorm", `<path d="${SMALL}"/><path d="m13 14.500-3 4h3l-1.500 3.500"/>`] };
  const kind = c => { c = String(c || ""); return /thunder/.test(c) ? "storm" : /snow/.test(c) ? "snow" : /sleet/.test(c) ? "sleet" : /rain/.test(c) ? "rain" : /^fog/.test(c) ? "fog" : /^cloudy/.test(c) ? "cloud" : /^partly/.test(c) ? "part" : /^(?:clear|fair)/.test(c) ? "clear" : ""; };

  const get = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || "null"); return x && x.town && Number.isFinite(x.lat) && Number.isFinite(x.lon) ? x : null; } catch (_) { return null; } };
  const put = x => { try { if (x) localStorage.setItem(KEY, JSON.stringify(x)); else localStorage.removeItem(KEY); } catch (_) { /* no store in this browser */ } };
  const closed = () => { try { return window.__keychat.S.platinum && window.__keychat.S.platinum.profile === "private" || !!window.KeyChatLocalOnly && window.KeyChatLocalOnly.enabled; } catch (_) { return false; } };
  /* Fahrenheit where people use it, Celsius everywhere else */
  const FAHR = /^(?:US|LR|BS|BZ|KY|PW|FM|MH)$/, warm = c => { const us = FAHR.test((/-([A-Z]{2})\b/.exec(navigator.language || "") || [])[1] || ""); return Math.round(us ? c * 1.8 + 32 : c).toLocaleString(lang()) + "°"; };
  const fresh = x => x && x.f && Date.now() - x.t < 6 * HOUR, today = x => new Date(Date.now() + Math.round(x.lon / 15) * HOUR).toISOString().slice(0, 10);
  const mm = v => (Math.round(v * 10) / 10).toLocaleString(lang());
  const rest = x => { const d = x.f.days.find(d => d.k === today(x)); return d ? T("Rest of today: {1} to {2}", warm(d.min), warm(d.max)) + (d.rain >= .3 ? " · " + T(d.min < 1 ? "Rain or snow: {1} mm" : "Rain: {1} mm", mm(d.rain)) : "") : ""; };

  /* one line in Today. Without a town there is none */
  function row() {
    const x = get(); if (!x || closed()) return ""; const ok = fresh(x), k = ok ? kind(x.f.code) : "";
    return `<div class="kn-row ktd-sky" data-noi18n><button type="button" class="kn-go" data-ktd="open">${svg((LOOK[k] || LOOK.cloud)[1])}<span><b>${ok ? E(warm(x.f.now) + (k ? " · " + T(LOOK[k][0]) : "")) : E(T("Weather"))}</b><small><bdi>${E(x.town)}</bdi>${ok ? rest(x) ? " · " + E(rest(x)) : "" : " · " + E(T(busy ? "One moment…" : "No weather right now"))}</small></span></button></div>`;
  }
  let busy = false, tried = 0;
  async function refresh(now) {
    const x = get(); if (!x || closed() || busy || !window.kcFreeSearch || !now && (x.f && Date.now() - x.t < HOUR || Date.now() - tried < 6e4)) return; busy = true; tried = Date.now();
    try { const f = await kcFreeSearch.forecast(x), y = get(); if (f && y && y.lat === x.lat && y.lon === x.lon) put({ town: y.town, lat: y.lat, lon: y.lon, t: Date.now(), f: { now: f.d.air_temperature, code: f.soon.summary && f.soon.summary.symbol_code || "", days: Object.entries(f.days).slice(0, 7).map(([k, d]) => ({ k, min: d.min, max: d.max, rain: d.rain, code: d.code })) } }); } catch (_) { /* no internet: what is there stays, and after six hours the line says so */ }
    busy = false; paint();
  }
  function paint() { document.querySelectorAll(".ktd-sky").forEach(e => { const h = row(); if (h) e.outerHTML = h; else e.remove(); }); if (sheet && sheet.classList.contains("show") && !sheet.querySelector("form")) fill(); }

  /* ---------- the page: the next days, or the question which town ---------- */
  let sheet = null, found = null, asking = 0;
  function open(change) {
    if (!sheet) { sheet = document.createElement("div"); sheet.className = "sheet"; sheet.id = "kcSkySheet"; sheet.setAttribute("data-noi18n", ""); sheet.innerHTML = `<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div><div class="bd"><div class="kmo ktd"></div></div></div>`; document.body.appendChild(sheet);
      sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-close]")) sheet.classList.remove("show"); }); sheet.addEventListener("submit", look); }
    found = null; asking++; sheet.classList.add("show"); fill(change); refresh();
  }
  function fill(change) {
    const x = get(), p = sheet.querySelector(".ktd"); sheet.querySelector(".hd b").textContent = T("Weather"); sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    if (closed()) { p.innerHTML = `<p>${E(T("In the Private profile KC does not ask for the weather."))}</p>`; return; }
    if (!x || change) {
      p.innerHTML = `<form><label for="ktdTown">${E(T("Which town or city?"))}</label><div class="ktd-in"><input id="ktdTown" maxlength="60" autocomplete="off" enterkeyhint="search" dir="auto"><button type="submit" class="btn">${E(T("Search"))}</button></div><p class="ktd-note">${E(T("KC looks up the town you type on Wikipedia and asks MET Norway for its weather. It never uses where you are."))}</p></form><div class="ktd-found" aria-live="polite"></div>`; const i = p.querySelector("input"); setTimeout(() => i.focus(), 60); return;
    }
    const D = fresh(x) ? x.f.days.filter(d => d.k >= today(x)).slice(0, 6) : [], name = (d, i) => i ? new Date(d.k + "T12:00:00Z").toLocaleDateString(lang(), { weekday: "long", timeZone: "UTC" }) : T("Today");
    p.innerHTML = `<div class="kn">${row()}</div>${D.length ? `<ul class="ktd-days">${D.map((d, i) => `<li>${svg((LOOK[kind(d.code)] || LOOK.cloud)[1])}<span><b>${E(name(d, i))}</b><small>${E([kind(d.code) && T(LOOK[kind(d.code)][0]), d.rain >= .3 && (/rain|sleet|snow|storm/.test(kind(d.code)) ? mm(d.rain) + " mm" : T(d.min < 1 ? "Rain or snow: {1} mm" : "Rain: {1} mm", mm(d.rain)))].filter(Boolean).join(" · "))}</small></span><i>${E(T("{1} to {2}", warm(d.min), warm(d.max)))}</i></li>`).join("")}</ul>` : ""}<p class="ktd-note">${E(T("Weather data: {1}", "MET Norway"))} · <a href="https://www.yr.no/en/forecast/daily-table/${x.lat},${x.lon}" target="_blank" rel="noopener">yr.no</a></p><div class="ktd-act"><button type="button" class="btn ghost" data-ktd="change">${E(T("Another town"))}</button><button type="button" class="btn ghost" data-ktd="off">${E(T("Remove"))}</button></div>`;
  }
  async function look(e) {
    e.preventDefault(); const i = sheet.querySelector("#ktdTown"), q = i.value.trim(), out = sheet.querySelector(".ktd-found"); if (!q) return i.focus(); const me = ++asking; out.innerHTML = `<p>${E(T("One moment…"))}</p>`;
    let L = null; try { L = await kcFreeSearch.towns(q, kcFreeSearch.langOf(q)); } catch (_) { /* said below */ } if (me !== asking) return; found = (L || []).slice(0, 5);
    out.innerHTML = found.length ? `<p>${E(T("Which one is it?"))}</p>` + found.map((x, n) => `<button type="button" class="ktd-pick" data-ktd="pick" data-n="${n}"><b dir="auto">${E(x.town)}</b>${x.about ? `<small dir="auto">${E(x.about)}</small>` : ""}</button>`).join("") : `<p>${E(T(navigator.onLine === false ? "This needs the internet." : "KC did not find that town. Check the spelling, or try the next bigger town."))}</p>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ktd]"); if (!b) return; e.stopPropagation(); const a = b.dataset.ktd;
    if (a === "open") return open(); if (a === "change") return fill(true);
    if (a === "off") { const was = get(); put(null); sheet.classList.remove("show"); home(); if (window.kcUndoToast) kcUndoToast(T("Removed"), () => { put(was); home(); }); return; }
    const x = found && found[+b.dataset.n]; if (!x) return; put({ town: x.town.slice(0, 80), lat: x.lat, lon: x.lon, t: 0 }); tried = 0; refresh(true); fill(); home();
  });
  const home = () => { try { renderAll(); } catch (_) { /* the app is still starting */ } };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.kcToday = { row, open, refresh, _: { kind, get, put } };
})();
