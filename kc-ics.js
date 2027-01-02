/* A calendar file (.ics) from a school, a doctor or another calendar becomes reminders. Read on this device, nothing is sent (kc-day.js shows it and saves).
   kcIcs(text, now) -> [{w, at, r, dom, day, zone}]  only what is still to come, the next first.   day: the whole day, so 9 in the morning   zone: a time zone nobody knows, so the time must be checked
   A repeat that KC cannot keep exactly (every second week, twice a week) becomes one reminder for its next date, with once:1: never a wrong date later. */
(function (root) {
  "use strict";
  const DAY = 864e5, WIN = { "w. europe": "Europe/Berlin", "romance": "Europe/Paris", "central europe": "Europe/Budapest", "central european": "Europe/Warsaw", "gmt": "Europe/London", "greenwich": "Atlantic/Reykjavik", "e. europe": "Europe/Chisinau", "fle": "Europe/Kiev", "gtb": "Europe/Bucharest", "turkey": "Europe/Istanbul", "russian": "Europe/Moscow", "israel": "Asia/Jerusalem", "egypt": "Africa/Cairo", "south africa": "Africa/Johannesburg", "w. central africa": "Africa/Lagos", "e. africa": "Africa/Nairobi", "morocco": "Africa/Casablanca", "arab": "Asia/Riyadh", "arabian": "Asia/Dubai", "iran": "Asia/Tehran", "pakistan": "Asia/Karachi", "india": "Asia/Kolkata", "nepal": "Asia/Kathmandu", "bangladesh": "Asia/Dhaka", "se asia": "Asia/Bangkok", "china": "Asia/Shanghai", "singapore": "Asia/Singapore", "taipei": "Asia/Taipei", "tokyo": "Asia/Tokyo", "korea": "Asia/Seoul", "aus eastern": "Australia/Sydney", "e. australia": "Australia/Brisbane", "w. australia": "Australia/Perth", "new zealand": "Pacific/Auckland", "eastern": "America/New_York", "central": "America/Chicago", "mountain": "America/Denver", "us mountain": "America/Phoenix", "pacific": "America/Los_Angeles", "alaskan": "America/Anchorage", "hawaiian": "Pacific/Honolulu", "atlantic": "America/Halifax", "e. south america": "America/Sao_Paulo", "argentina": "America/Argentina/Buenos_Aires", "sa pacific": "America/Bogota", "pacific sa": "America/Santiago", "central standard time (mexico)": "America/Mexico_City" };
  const known = z => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch (_) { return false; } };
  function zoneOf(id) { id = String(id || "").replace(/^"|"$/g, "").trim(); if (!id) return ""; const k = id.toLowerCase(), w = WIN[k] || WIN[k.replace(/ standard time$/, "")]; if (w) return w; const m = /([A-Z][A-Za-z_]+\/[A-Za-z_/+-]+)$/.exec(id); return known(id) ? id : m && known(m[1]) ? m[1] : null; }
  /* the moment at which the clock on the wall of that zone shows w (w: those numbers read as UTC) */
  function moment(w, z) { if (z === "UTC") return w; if (!z) { const d = new Date(w); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()).getTime(); } const F = new Intl.DateTimeFormat("en-GB", { timeZone: z, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }), wall = t => { const o = {}; for (const p of F.formatToParts(t)) o[p.type] = Number(p.value); return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute); }; let t = w; for (let i = 0; i < 3; i++) t += w - wall(t); return t; }
  const words = s => s.replace(/\\n/gi, " ").replace(/\\([\\,;])/g, "$1").replace(/\s+/g, " ").trim().slice(0, 140);
  function time(p, v) { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(?:\d\d)?(Z)?)?$/.exec(v.trim()); if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return null; const day = !m[4], z = m[6] ? "UTC" : day ? "" : zoneOf(p.TZID); return { w: Date.UTC(+m[1], m[2] - 1, +m[3], day ? 9 : +m[4], day ? 0 : +m[5]), z: z || "", day, odd: z === null }; }
  const span = v => { const m = /^([+-]?)P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?)?$/.exec(v.trim()); return m ? (m[1] === "-" ? -1 : 1) * ((+m[2] || 0) * 7 * DAY + (+m[3] || 0) * DAY + (+m[4] || 0) * 36e5 + (+m[5] || 0) * 6e4) : null; };
  const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  /* the dates of a repeat, as wall times, from the first one on; it stops after a while so that no file can keep the phone busy */
  function* dates(s, R) {
    const every = Math.min(999, Math.max(1, +R.INTERVAL || 1)), by = (R.BYDAY || "").split(",").filter(Boolean), d0 = new Date(s.w), clock = s.w % DAY, only = by.map(x => DAYS.indexOf(x.slice(-2))), nth = by.some(x => x.length > 2); let n = 0;
    if (R.FREQ === "DAILY" || R.FREQ === "WEEKLY" && !by.length) for (; n < 2e4; n++) { const w = s.w + n * every * (R.FREQ === "DAILY" ? 1 : 7) * DAY; if (!by.length || only.includes(new Date(w).getUTCDay())) yield w; }
    else if (R.FREQ === "WEEKLY") { const mon = s.w - (d0.getUTCDay() + 6) % 7 * DAY; for (; n < 3e3; n++) for (let i = 0; i < 7; i++) { const w = mon + (n * every * 7 + i) * DAY; if (w >= s.w && only.includes(new Date(w).getUTCDay())) yield w; } }
    else if (R.FREQ === "MONTHLY" || R.FREQ === "YEARLY") for (; n < 1200; n++) {
      const y = d0.getUTCFullYear() + (R.FREQ === "YEARLY" ? n * every : 0), m = R.FREQ === "YEARLY" ? (+(R.BYMONTH || "").split(",")[0] || d0.getUTCMonth() + 1) - 1 : d0.getUTCMonth() + n * every, first = Date.UTC(y, m, 1), len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      if (nth) { const x = by[0], k = parseInt(x, 10), wd = DAYS.indexOf(x.slice(-2)); let day = k > 0 ? 1 + (wd - new Date(first).getUTCDay() + 7) % 7 + (k - 1) * 7 : len - (new Date(Date.UTC(y, m, len)).getUTCDay() - wd + 7) % 7 + (k + 1) * 7; if (day < 1 || day > len) continue; const w = first + (day - 1) * DAY + clock; if (w >= s.w) yield w; }
      else { const want = parseInt(R.BYMONTHDAY, 10) || d0.getUTCDate(), day = want < 0 ? len + want + 1 : want; if (day <= len && day > 0) { const w = first + (day - 1) * DAY + clock; if (w >= s.w) yield w; } }
    }
  }
  function kcIcs(text, now) {
    now = now || Date.now(); const L = String(text || "").slice(0, 4e6).replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n"), E = []; let e = null, inner = "";
    for (const l of L) {
      const i = l.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if (i < 1) continue; const h = l.slice(0, i).split(";"), k = h[0].toUpperCase(), v = l.slice(i + 1), p = {}; for (const x of h.slice(1)) { const j = x.indexOf("="); if (j > 0) p[x.slice(0, j).toUpperCase()] = x.slice(j + 1); }
      if (k === "BEGIN") { if (/^VEVENT$/i.test(v.trim())) { e = { not: [] }; inner = ""; } else if (e) inner = v.trim().toUpperCase(); } else if (k === "END") { if (/^VEVENT$/i.test(v.trim())) { if (e && e.s && e.w && !e.off) E.push(e); e = null; if (E.length >= 3000) break; } else inner = ""; }
      else if (!e) continue; else if (inner === "VALARM") { if (k === "TRIGGER" && p.RELATED !== "END") { const t = span(v); if (t !== null && t <= 0 && (e.before === undefined || t > e.before)) e.before = t; } } else if (inner) continue;
      else if (k === "SUMMARY") e.w = words(v); else if (k === "DTSTART") e.s = time(p, v); else if (k === "RRULE") { e.r = {}; for (const x of v.trim().toUpperCase().split(";")) { const [a, b] = x.split("="); if (b) e.r[a] = b; } } else if (k === "EXDATE") for (const x of v.split(",")) { const t = time(p, x); if (t) e.not.push(moment(t.w, t.z)); } else if (k === "STATUS" && /^CANCELLED$/i.test(v.trim())) e.off = 1; else if (k === "UID") e.id = v.trim(); else if (k === "RECURRENCE-ID") e.inst = time(p, v);
    }
    /* one date of a repeat was moved: it stands by itself, and the repeat leaves it out */
    for (const x of E) if (x.inst && x.id) for (const y of E) if (y !== x && y.id === x.id && y.r) y.not.push(moment(x.inst.w, x.inst.z));
    const O = [], seen = new Set();
    for (const x of E) {
      const s = x.s, early = s.day ? 0 : Math.max(-7 * DAY, x.before || 0); let at = 0, r = "", dom = 0, once = 0;
      if (!x.r) at = moment(s.w, s.z) + early;
      else { const R = x.r, u = R.UNTIL ? time({}, R.UNTIL) : null, end = u ? moment(u.w, u.z) + (u.day ? 15 * 36e5 : 0) : Infinity, most = +R.COUNT || Infinity; let n = 0; for (const w of dates(s, R)) { const t = moment(w, s.z); if (++n > most || t > end) break; if (t + early <= now || x.not.some(q => Math.abs(q - t) < 6e4)) continue; at = t + early; break; }
        const every = Math.max(1, +R.INTERVAL || 1), simple = end === Infinity && most === Infinity && !x.not.some(q => q > now) && !R.BYSETPOS, by = (R.BYDAY || "").split(",").filter(Boolean).sort().join(), here = new Date(at), wall = new Date(s.w), same = here.getDate() === new Date(at - early).getDate();
        if (simple && every === 1 && R.FREQ === "DAILY" && !by) r = "day"; else if (simple && every === 1 && same && /^(?:DAILY|WEEKLY)$/.test(R.FREQ) && by === "FR,MO,TH,TU,WE") r = "wd"; else if (simple && every === 1 && R.FREQ === "WEEKLY" && by.length < 3) r = "week"; else if (simple && same && !by && !/[,-]/.test(R.BYMONTHDAY || "") && (+R.BYMONTHDAY || wall.getUTCDate()) < 29 && (R.FREQ === "MONTHLY" ? !R.BYMONTH && [1, 3, 6, 12].includes(every) : R.FREQ === "YEARLY" && every === 1 && !/[,-]/.test(R.BYMONTH || "") && !R.BYWEEKNO && !R.BYYEARDAY)) { r = R.FREQ === "YEARLY" ? "year" : { 1: "month", 3: "m3", 6: "m6", 12: "year" }[every]; dom = here.getDate(); } else once = 1; }
      if (!at || at <= now) { if (x.r || !(moment(s.w, s.z) > now)) continue; at = moment(s.w, s.z); } /* the alarm is over, the event is not */
      const k = x.w + at; if (seen.has(k)) continue; seen.add(k); O.push({ w: x.w, at, r, dom, day: s.day ? 1 : 0, zone: s.odd ? 1 : 0, once });
    }
    return O.sort((a, b) => a.at - b.at);
  }
  if (typeof module === "object" && module.exports) module.exports = kcIcs; else root.kcIcs = kcIcs;
})(typeof window === "object" ? window : globalThis);
