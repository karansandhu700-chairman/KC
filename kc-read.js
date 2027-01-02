/* Reads a page of a PDF or a Word file the way a person sees it: lines stay lines, and a table stays a table with its empty cells.
   A bank statement is the reason: with all words in one row, nobody can tell "paid in" from "paid out". Everything happens on the device.
     page(items)   the pieces of text pdf.js found on one page, as text
     word(html)    what mammoth made of a Word file, as text
   Loaded when the first file is opened. */
(function () {
  "use strict";
  if (window.kcRead) return;
  const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/g, count = (s, r) => (s.match(r) || []).length, cell = s => s.replace(/\s+/g, " ").replace(/\|/g, "/").trim();

  /* ---------- lines ---------- */
  const rtlish = s => new RegExp(RTL.source).test(s);
  /* The pieces of one cell in the order they are read. Arabic and Hebrew often come letter by letter from left to right: they are turned round, their numbers are not. */
  function join(f, h) {
    if (f.some(p => rtlish(p.s))) { f = f.slice().sort((a, b) => b.x0 - a.x0); for (let i = 0; i < f.length;) { let n = i; while (n < f.length && !rtlish(f[n].s) && /[\p{L}\p{N}]/u.test(f[n].s)) n++; if (n - i > 1) f.splice(i, n - i, ...f.slice(i, n).reverse()); i = Math.max(n, i + 1); } }
    let out = "", p = null; for (const q of f) { const gap = p ? Math.max(q.x0 - p.x1, p.x0 - q.x1) : 0; out += (p && gap > h * 0.13 && !/\s$/.test(out) && !/^\s/.test(q.s) ? " " : "") + q.s; p = q; }
    return indic(out.normalize("NFKC").replace(/\s+/g, " ").trim());
  }
  /* Hindi, Punjabi, Bengali, Gujarati, Tamil: some files store a vowel sign where it is drawn, before its letter ("िबजली" for "बिजली"). A word in which that happens is put right; a word that is written well is left alone. */
  const SIGN = "िিেৈਿિெேை", VIRAMA = "्্੍્்", AHEAD = new RegExp("(^|[^\\p{Lo}\u093c\u09bc\u0a3c\u0abc])[" + SIGN + "]\\p{Lo}", "u"), TURN = new RegExp("([" + SIGN + "])(\\p{Lo}[\u093c\u09bc\u0a3c\u0abc]?(?:[" + VIRAMA + "]\\p{Lo})*)", "gu"), SPLIT = new RegExp("([" + VIRAMA + "]) (?=\\p{Lo})", "gu");
  const indic = s => /[\u0900-\u0bff]/.test(s) ? s.replace(/[\u0900-\u0963\u0966-\u0a83\u0a85-\u0bff ]+/g, x => x.replace(SPLIT, "$1")).split(" ").map(w => AHEAD.test(w) ? w.replace(TURN, "$2$1") : w).join(" ") : s;
  /* pieces are taken in the order of the file: a page in two columns is written column after column, and must be read like that */
  function lines(items) {
    const L = []; let l = null;
    for (const it of items || []) {
      const t = it.transform, s = String(it.str == null ? "" : it.str); if (!t || !s.trim()) continue;
      const h = Math.hypot(t[2], t[3]) || Math.abs(it.height) || 10, turned = Math.abs(t[1]) > Math.abs(t[0]), x = t[4], y = t[5], w = Math.abs(it.width || 0);
      const same = l && !turned && !l.turned && Math.abs(l.y - y) < Math.min(l.h, h) * 0.45;
      if (!same) { l = { y, h, turned, c: [] }; L.push(l); }
      const p = l.c[l.c.length - 1], gap = p ? Math.max(x - p.x1, p.x0 - (x + w)) : 0;
      if (!p || gap > h * 1.15) l.c.push({ x0: x, x1: x + w, f: [{ x0: x, x1: x + w, s }] });
      else { p.f.push({ x0: x, x1: x + w, s }); p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x + w); }
      l.h = Math.max(l.h, h);
    }
    for (const l of L) for (const c of l.c) c.s = join(c.f, l.h);
    return L;
  }

  /* ---------- tables ---------- */
  /* the columns are where the cells of the full rows stand */
  function columns(rows) {
    const most = Math.max(...rows.map(r => r.c.length)), C = [], out = [];
    for (const r of rows) if (r.c.length >= Math.max(2, most - 1)) for (const c of r.c) C.push([c.x0, c.x1]);
    C.sort((a, b) => a[0] - b[0]);
    for (const [a, b] of C) { const p = out[out.length - 1]; if (p && a < p[1] - 1) p[1] = Math.max(p[1], b); else out.push([a, b]); }
    return most > 1 && out.length > 1 && out.length <= most + 2 ? out : null;
  }
  const over = (a, b, c) => Math.min(b, c.x1) - Math.max(a, c.x0);
  const near = (cols, c) => { let best = 0, d = -Infinity; cols.forEach(([a, b], i) => { const x = over(a, b, c); if (x > d) { d = x; best = i; } }); return best; };
  /* A table that starts at line i, or null. A cell may have several lines, with the short cells beside it at its top or in its middle:
     whatever stands at the same height is one row. */
  function table(L, i, rtl) {
    let n = i, low = L[i].y; while (n < L.length && !L[n].turned && L[n].y <= L[i].y + L[i].h * 0.5 && Math.abs(low - L[n].y) < Math.max(L[i].h, L[n].h) * 3.4) low = Math.min(low, L[n++].y);
    const cols = columns(L.slice(i, n).filter(l => l.c.length > 1)); if (!cols) return null;
    const lead = rtl ? cols.length - 1 : 0, rows = []; let r = null;
    for (let k = i; k < n; k++) { const l = L[k]; let stop = false;
      if (l.c.length === 1 && cols.filter(([a, b]) => over(a, b, l.c[0]) > 1).length > 1) break;   /* text across the columns: the table has ended */
      for (const c of l.c) { const at = near(cols, c), one = l.c.length === 1, up = l.y + l.h * 0.7, down = l.y - l.h * 0.15;
        const same = r && up > r.down && down < r.up, more = r && !same && one && (r.last === at && r.lastOne || at !== lead && r.g[at]) && r.down - up < l.h * 0.75;
        if (!same && !more) { r = { g: cols.map(() => ""), up, down, end: k, cells: 0 }; rows.push(r); }
        if (!r.g[at]) r.cells++; r.g[at] += (r.g[at] ? " " : "") + cell(c.s); r.up = Math.max(r.up, up); r.down = Math.min(r.down, down); r.last = at; r.lastOne = one; r.end = k; }
    }
    /* a short cell in the middle of a tall one can come first in the file */
    for (let k = rows.length - 1; k > 0; k--) { const a = rows[k - 1], b = rows[k]; if (a.up > b.down && a.down < b.up && a.g.every((c, j) => !c || !b.g[j])) { b.g = b.g.map((c, j) => c || a.g[j]); b.cells += a.cells; b.up = Math.max(a.up, b.up); b.down = Math.min(a.down, b.down); rows.splice(k - 1, 1); } }
    /* a row with one cell is a heading inside a wide table; in two columns it is ordinary text again */
    if (cols.length === 2) { const x = rows.findIndex(r => r.cells < 2); if (x >= 0) rows.length = x; }
    while (rows.length && rows[rows.length - 1].cells < 2) rows.pop();
    if (rows.length < 3 || !(cols.length > 2 || rows.some(r => r.g.some(c => /\d/.test(c))))) return null;
    const row = g => "| " + (rtl ? g.slice().reverse() : g).join(" | ") + " |";
    return { text: [row(rows[0].g), "|" + cols.map(() => "---").join("|") + "|", ...rows.slice(1).map(r => row(r.g))].join("\n"), end: rows[rows.length - 1].end + 1 };
  }

  function page(items) {
    const L = lines(items), all = L.map(l => l.c.map(c => c.s).join("")).join(""), rtl = count(all, RTL) > all.length * 0.3, out = []; let last = null;
    for (let i = 0; i < L.length;) {
      const l = L[i], t = l.c.length > 1 && !l.turned ? table(L, i, rtl) : null;
      if (out.length && (t || last && last.y - l.y > Math.max(last.h, l.h) * 1.9)) out.push("");
      if (t) { out.push(t.text, ""); i = t.end; last = L[i - 1]; } else { out.push(l.c.map(c => c.s).join("   ")); last = l; i++; }
    }
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  /* ---------- Word ---------- */
  function word(html) {
    const d = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html"), out = [], say = e => e.textContent.replace(/[ \t\u00a0]+/g, " ").trim();
    const walk = (box, deep) => { for (const e of box.children) {
      if (/^H[1-6]$/.test(e.tagName)) { if (say(e)) out.push("", "#".repeat(+e.tagName[1]) + " " + say(e), ""); }
      else if (/^[OU]L$/.test(e.tagName)) { let k = 0; for (const li of e.children) { const own = [...li.childNodes].filter(n => !/^[OU]L$/.test(n.nodeName)).map(n => n.textContent).join("").replace(/\s+/g, " ").trim(); out.push("  ".repeat(deep) + (e.tagName === "OL" ? ++k + ". " : "- ") + own); for (const s of li.children) if (/^[OU]L$/.test(s.tagName)) { const w = document.createElement("div"); w.append(s.cloneNode(true)); walk(w, deep + 1); } } }
      else if (e.tagName === "TABLE") { const rows = [...e.querySelectorAll("tr")].filter(r => r.closest("table") === e).map(r => [...r.children].flatMap(c => [cell([...c.children].length ? [...c.children].map(say).join(" ") : say(c)), ...Array(Math.max(0, Math.min(40, c.colSpan || 1) - 1)).fill("")])), n = Math.max(0, ...rows.map(r => r.length)); if (!n) continue;
        if (n === 1) { rows.forEach(r => out.push(r[0])); continue; } const row = r => "| " + r.concat(Array(n - r.length).fill("")).join(" | ") + " |"; out.push("", row(rows[0]), "|" + "---|".repeat(n), ...rows.slice(1).map(row), ""); }
      else { for (const b of e.querySelectorAll("br")) b.replaceWith("\n"); if (say(e)) out.push(say(e)); }
    } };
    walk(d.body, 0); return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  window.kcRead = { page, word, lines };
})();
