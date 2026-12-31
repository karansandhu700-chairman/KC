/* KC tools — what the chat models cannot do themselves.
   No dependencies and no network: everything here is built in the browser.
   Exposed as window.KCTools, and as module.exports so it can be tested in node. */
(function (root) {
  "use strict";

  /* ---------- text helpers ---------- */

  // PDF Type1 fonts use WinAnsi. Map what we can, drop the rest to "?" rather than
  // writing bytes that render as mojibake.
  const WINANSI = { "€": "\x80", "‚": "\x82", "„": "\x84", "…": "\x85", "‰": "\x89", "Š": "\x8a", "Œ": "\x8c", "Ž": "\x8e", "‘": "\x91", "’": "\x92", "“": "\x93", "”": "\x94", "•": "\x95", "–": "\x96", "—": "\x97", "™": "\x99", "š": "\x9a", "œ": "\x9c", "ž": "\x9e", "Ÿ": "\x9f",
    "\u00a0": " ", "\u202f": " ", "\u2009": " ", "\u200b": "", "\u2011": "-", "\u2212": "\x96", "₹": "Rs." };
  const WIDE = { "\x82": 222, "\x84": 333, "\x85": 1000, "\x89": 1000, "\x8c": 1000, "\x91": 222, "\x92": 222, "\x93": 333, "\x94": 333, "\x95": 350, "\x97": 1000, "\x99": 1000, "\x9c": 944 };
  function toWinAnsi(s) {
    let out = "";
    for (const ch of String(s)) {
      const m = WINANSI[ch];
      if (m !== undefined) { out += m; continue; }
      const c = ch.codePointAt(0);
      out += c <= 0xff ? ch : "?";
    }
    return out;
  }
  const pdfEscape = s => toWinAnsi(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

  // Helvetica advance widths (1000-unit em) for the ASCII range, so wrapping is
  // measured rather than guessed at a fixed character count.
  const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  function widthOf(str, size, bold) {
    const t = bold ? BOLD : W;
    let w = 0;
    for (const ch of toWinAnsi(str)) {
      const c = ch.charCodeAt(0);
      w += (c >= 32 && c <= 126) ? t[c - 32] : WIDE[ch] || (c === 0xb7 ? 278 : c >= 0xc0 && c <= 0xdd ? 700 : 556);
    }
    return w * size / 1000;
  }
  function wrap(text, size, bold, maxW) {
    const lines = [];
    for (const para of String(text).split("\n")) {
      if (!para.trim()) { lines.push(""); continue; }
      let line = "";
      for (const word of para.split(/[^\S\u00a0]+/)) {
        const next = line ? line + " " + word : word;
        if (widthOf(next, size, bold) <= maxW) { line = next; continue; }
        if (line) lines.push(line);
        // a single word longer than the line: break it by character
        if (widthOf(word, size, bold) > maxW) {
          let chunk = "";
          for (const ch of word) {
            if (widthOf(chunk + ch, size, bold) > maxW) { lines.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          line = chunk;
        } else line = word;
      }
      lines.push(line);
    }
    return lines;
  }

  /* ---------- markdown -> a simple block list ---------- */
  // Deliberately small: headings, bullets, numbered items, tables, code and paragraphs.
  // Anything else becomes a paragraph rather than being dropped.
  function blocks(md) {
    const out = [];
    let inCode = false, code = [], tbl = [];
    // Two or more "| a | b |" lines in a row are a table. s keeps it readable for anything that only knows text.
    const endTable = () => {
      if (!tbl.length) return;
      const cells = tbl.map(l => l.trim().slice(1, -1).replace(/\\\|/g, "\u0001").split("|").map(c => c.trim()));
      tbl = [];
      const isSep = r => r.every(c => /^:?-+:?$/.test(c));
      const sep = cells.findIndex(isSep), align = sep >= 0 ? cells[sep].map(c => /^:-+:$/.test(c) ? "center" : /-:$/.test(c) ? "right" : "") : [];
      const rows = cells.filter(r => !isSep(r)).map(r => r.map(c => strip(c.replace(/\u0001/g, "|").replace(/<br\s*\/?>/gi, "\n"))));
      if (!rows.length) return;
      const n = Math.max(...rows.map(r => r.length));
      rows.forEach(r => { while (r.length < n) r.push(""); });
      const s = rows.map(r => r.filter(Boolean).join("  ")).join("\n");
      if (rows.length < 2 || n < 2) { for (const l of s.split("\n")) if (l) out.push({ t: "p", s: l }); return; }
      const strong = cells.filter(r => !isSep(r)).map(r => /^\*\*[^*]+\*\*$/.test(r.find(c => c) || ""));
      out.push({ t: "table", s, rows, head: sep === 1, align, strong });
    };
    for (const raw of String(md).replace(/\r/g, "").split("\n")) {
      const line = raw.replace(/\t/g, "    ");
      if (!inCode && /^\s*\|.*\|\s*$/.test(line)) { tbl.push(line); continue; }
      endTable();
      if (/^\s*```/.test(line)) {
        if (inCode) { out.push({ t: "code", s: code.join("\n") }); code = []; inCode = false; }
        else inCode = true;
        continue;
      }
      if (inCode) { code.push(line); continue; }
      const h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) { out.push({ t: "h" + h[1].length, s: strip(h[2]) }); continue; }
      const b = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (b) { out.push({ t: "li", s: strip(b[1]), r: rich(b[1]) }); continue; }
      const n = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
      if (n) { out.push({ t: "li", s: strip(n[2]), n: n[1], r: rich(n[2]) }); continue; }
      if (!line.trim()) { out.push({ t: "gap" }); continue; }
      out.push({ t: "p", s: strip(line), r: rich(line) });
    }
    endTable();
    if (inCode && code.length) out.push({ t: "code", s: code.join("\n") });
    return out;
  }
  // The title is printed on top of a document, so the same "# title" at the start of its text is left out.
  function bodyBlocks(title, text) {
    const bl = blocks(text || ""), i = bl.findIndex(b => b.t !== "gap");
    if (title && i >= 0 && bl[i].t === "h1" && bl[i].s === strip(title)) return bl.slice(i + 1);
    return bl;
  }
  // Column widths that fill maxW: each column gets room for its longest word, the rest goes to the longer text.
  function colWidths(rows, maxW, measure, pad) {
    const n = rows[0].length, min = [], nat = [];
    for (let c = 0; c < n; c++) {
      min[c] = nat[c] = 12;
      rows.forEach((r, i) => {
        for (const l of r[c].split("\n")) nat[c] = Math.max(nat[c], measure(l, i === 0));
        for (const w of r[c].split(/[^\S\u00a0]+/)) min[c] = Math.max(min[c], measure(w, i === 0));
      });
      min[c] += pad * 2; nat[c] += pad * 2;
    }
    const sum = a => a.reduce((x, y) => x + y, 0), sn = sum(nat), sm = sum(min);
    if (sn <= maxW) return nat.map(w => w * maxW / sn);
    if (sm >= maxW) return min.map(w => w * maxW / sm);
    return min.map((w, c) => w + (nat[c] - w) * (maxW - sm) / (sn - sm));
  }
  // [[words, bold], …] for a line with **bold** parts; null when nothing in it is bold
  const rich = s => { if (!/\*\*[^*]+\*\*/.test(s)) return null; const out = []; String(s).split(/(\*\*[^*]+\*\*)/).forEach(x => { if (!x) return; const b = /^\*\*[^*]+\*\*$/.test(x), t = b ? strip(x) : strip("\u0002" + x + "\u0002").replace(/\u0002/g, ""); if (t) out.push([t, b]); }); return out; };
  /* A colour of its own for every document, by its title: the same title always gets the same one. [colour, words on it, second colour] */
  const TONES = [["1F3FBF", "FFFFFF", "FFC247"], ["0E5A41", "FFFFFF", "FFC247"], ["8E2430", "FFFFFF", "FFCF66"], ["5B2A86", "FFFFFF", "FFB26B"], ["0B5566", "FFFFFF", "FF9C73"], ["1D2433", "FFFFFF", "F2B84B"]];
  const tone = t => { let h = 7; for (const c of String(t || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return TONES[h % TONES.length]; };
  const strip = s => String(s)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1")
    .replace(/(^|\W)\*([^*]+)\*/g, "$1$2").replace(/`([^`]+)`/g, "$1")
    .trim();

  /* ---------- PDF ---------- */
  function pdf(opts) {
    const o = opts || {};
    const title = strip(o.title || "Document");
    const PW = 595.28, PH = 841.89, M = 56;      // A4 points, ~20mm margin
    const maxW = PW - M * 2;
    const pages = [];
    let cur = [], y = PH - M;

    const newPage = () => { if (cur.length) pages.push(cur); cur = []; y = PH - M; };
    const rgb = h => [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(" "), acc = tone(title)[0], INK = "0.09 0.1 0.13", SOFT = "0.38 0.4 0.45";
    /* a line with bold parts: the words are placed one after the other */
    function putRich(parts, size, gapBefore, indent, first) {
      const lead = size * 1.5, avail = maxW - indent, words = []; parts.forEach(([t, b]) => t.split(/(\s+)/).forEach(x => { if (x) words.push([/^\s+$/.test(x) ? " " : x, b]); }));
      if (gapBefore && y < PH - M) y -= gapBefore; let line = [], w = 0, mark = first;
      const flush = () => { while (line.length && line[line.length - 1][0] === " ") line.pop(); if (!line.length) return; if (y - lead < M) newPage(); y -= lead; if (mark) { cur.push({ x: M + indent - 13, y, s: mark, size, bold: false, c: acc }); mark = ""; } let x = M + indent, run = "", rb = line[0][1], x0 = x;
        for (const [t, b] of line) { if (b !== rb) { cur.push({ x: x0, y, s: run, size, bold: rb }); x0 = x; run = ""; rb = b; } run += t; x += widthOf(t, size, b); } if (run) cur.push({ x: x0, y, s: run, size, bold: rb }); line = []; w = 0; };
      for (const [t, b] of words) { const n = widthOf(t, size, b); if (w + n > avail && t !== " ") flush(); if (t === " " && !line.length) continue; line.push([t, b]); w += n; } flush();
    }
    function put(text, size, bold, gapBefore, indent, mono, colour) {
      const lead = size * (size > 18 ? 1.18 : size > 12 ? 1.3 : 1.5);
      if (gapBefore && y < PH - M) y -= gapBefore;
      const avail = maxW - (indent || 0);
      for (const ln of wrap(text, size, bold, avail)) {
        if (y - lead < M) { newPage(); }
        y -= lead;
        if (ln) cur.push({ x: M + (indent || 0), y, s: ln, size, bold, mono: !!mono, c: colour });
      }
    }

    /* items with g are drawing commands (shading, lines), the rest is text */
    function table(b) {
      const size = 9.8, lead = 13.6, pad = 5, thick = i => (i === 0 && b.head) || !!(b.strong && b.strong[i]), w = colWidths(b.rows, maxW, (t, h) => widthOf(t, size, h && b.head || !!b.strong && b.strong.includes(true)), pad);
      const lay = b.rows.map((r, i) => r.map((c, k) => wrap(c, size, thick(i), w[k] - pad * 2)));
      const high = r => Math.max(...r.map(c => c.length)) * lead + 8;
      if (lay.some(r => high(r) > (PH - M * 2) / 2)) { for (const l of b.s.split("\n")) put(l, 10.5, false, 4, 0); return; }
      const line = (at, strong) => cur.push({ g: `${strong ? rgb(acc) + " RG 1.4 w" : "0.86 G 0.6 w"} ${M} ${at.toFixed(2)} m ${(PW - M).toFixed(2)} ${at.toFixed(2)} l S` });
      const row = i => {
        const h = high(lay[i]), head = i === 0 && b.head, bold = thick(i); let x = M;
        if (bold && !head) cur.push({ g: `0.955 0.96 0.97 rg ${M} ${(y - h).toFixed(2)} ${maxW.toFixed(2)} ${h.toFixed(2)} re f` });
        lay[i].forEach((c, k) => {
          c.forEach((s, l) => { if (!s) return; const free = w[k] - pad * 2 - widthOf(s, size, bold), a = b.align[k];
            cur.push({ x: x + pad + (a === "right" ? free : a === "center" ? free / 2 : 0), y: y - 4 - lead * (l + 1) + 3.6, s, size, bold, mono: false }); });
          x += w[k];
        });
        y -= h; line(y, head);
      };
      if (y < PH - M) y -= 8;
      if (y - high(lay[0]) - (lay[1] ? high(lay[1]) : 0) < M) newPage();
      if (!b.head) line(y);
      lay.forEach((r, i) => { if (y - high(r) < M) { newPage(); if (b.head) row(0); else line(y); } row(i); });
      y -= 8;
    }

    cur.push({ g: `${rgb(acc)} rg ${M} ${(y - 5).toFixed(2)} 34 5 re f` }); y -= 20;
    put(title, title.length > 60 ? 21 : 26, true, 0, 0);
    if (o.subtitle) put(o.subtitle, 10.5, false, 5, 0, false, SOFT);
    y -= 8;

    for (const b of bodyBlocks(title, o.text)) {
      if (b.t === "gap") { y -= 5; continue; }
      if (b.t === "table") { table(b); continue; }
      /* a heading never stands alone at the foot of a page */
      if (/^h/.test(b.t) && y < M + 74) newPage();
      if (b.t === "h1") put(b.s, 19, true, 16, 0);
      else if (b.t === "h2") put(b.s, 14.5, true, 14, 0);
      else if (b.t === "h3") put(b.s, 11.5, true, 9, 0, false, acc);
      else if (b.t === "h4") put(b.s, 10.5, true, 8, 0);
      else if (b.t === "li") putRich(b.r || [[b.s, false]], 10.5, 2.5, 15, b.n ? b.n + "." : "\u2022");
      else if (b.t === "code") put(b.s, 9, false, 6, 14, true);
      else if (b.r) putRich(b.r, 10.5, 4, 0);
      else put(b.s, 10.5, false, 4, 0);
    }
    newPage();
    if (!pages.length) pages.push([]);
    if (pages.length > 1) pages.forEach((p, i) => { const n = (i + 1) + " / " + pages.length; p.push({ x: PW - M - widthOf(n, 8.5, false), y: 30, s: n, size: 8.5, bold: false, c: SOFT }); });

    /* assemble */
    const objs = [];
    const FONT = 3, FONTB = 4, FONTM = 5;
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    const firstPage = 6;
    const kids = pages.map((_, i) => `${firstPage + i * 2} 0 R`).join(" ");
    objs[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`;
    objs[FONT] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objs[FONTB] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    objs[FONTM] = "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>";

    pages.forEach((items, i) => {
      const pid = firstPage + i * 2, cid = pid + 1;
      objs[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] ` +
        `/Resources << /Font << /F1 ${FONT} 0 R /F2 ${FONTB} 0 R /F3 ${FONTM} 0 R >> >> /Contents ${cid} 0 R >>`;
      let s = items.filter(it => it.g).map(it => it.g + "\n").join("") + "BT\n";
      let lastFont = "", lastSize = 0, lastC = "";
      for (const it of items) {
        if (it.g) continue;
        const f = it.mono ? "/F3" : it.bold ? "/F2" : "/F1", c = it.c ? (/^[0-9A-F]{6}$/.test(it.c) ? rgb(it.c) : it.c) : INK;
        if (c !== lastC) { s += c + " rg\n"; lastC = c; }
        if (f !== lastFont || it.size !== lastSize) { s += `${f} ${it.size} Tf\n`; lastFont = f; lastSize = it.size; }
        s += `1 0 0 1 ${it.x.toFixed(2)} ${it.y.toFixed(2)} Tm (${pdfEscape(it.s)}) Tj\n`;
      }
      s += "ET";
      objs[cid] = { stream: s };
    });

    const enc = str => { const a = new Uint8Array(str.length); for (let i = 0; i < str.length; i++) a[i] = str.charCodeAt(i) & 0xff; return a; };
    const parts = [];
    let len = 0;
    const push = str => { const a = enc(str); parts.push(a); len += a.length; return a.length; };
    const offsets = [];
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    for (let i = 1; i < objs.length; i++) {
      if (!objs[i]) continue;
      offsets[i] = len;
      if (typeof objs[i] === "object" && objs[i].stream !== undefined) {
        const body = objs[i].stream;
        push(`${i} 0 obj\n<< /Length ${enc(body).length} >>\nstream\n${body}\nendstream\nendobj\n`);
      } else push(`${i} 0 obj\n${objs[i]}\nendobj\n`);
    }
    const xref = len;
    const n = objs.length;
    let x = `xref\n0 ${n}\n0000000000 65535 f \n`;
    for (let i = 1; i < n; i++) x += String(offsets[i] || 0).padStart(10, "0") + " 00000 n \n";
    push(x);
    push(`trailer\n<< /Size ${n} /Root 1 0 R /Info << /Title (${pdfEscape(title)}) /Producer (KC) >> >>\nstartxref\n${xref}\n%%EOF\n`);

    const out = new Uint8Array(len);
    let p = 0;
    for (const a of parts) { out.set(a, p); p += a.length; }
    return out;
  }

  /* ---------- ZIP (stored, no compression — correct and dependency-free) ---------- */
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; }
    return t;
  })();
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  const utf8 = s => new TextEncoder().encode(s);

  // Unpacks deflate, the packing inside Word, Excel, PowerPoint and ZIP files. Safari before 16.4 can't do it itself.
  // Every size is checked, so a damaged or hostile file ends in an error, never in a frozen phone.
  function inflateJS(d, max) {
    const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    const bad = () => new Error("not a valid file (damaged or not really this format)");
    let out = new Uint8Array(Math.max(1024, d.length * 4)), n = 0, pos = 0, bit = 0, have = 0;
    const room = k => { if (n + k > max) throw new Error("This file is too big to open."); if (n + k > out.length) { const o = new Uint8Array(Math.max(n + k, out.length * 2)); o.set(out); out = o; } };
    const bits = k => { while (have < k) { if (pos >= d.length) throw bad(); bit |= d[pos++] << have; have += 8; } const v = bit & ((1 << k) - 1); bit >>>= k; have -= k; return v; };
    const tree = lens => { const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(lens.length); lens.forEach(l => count[l]++); count[0] = 0;
      for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1]; lens.forEach((l, i) => { if (l) sym[offs[l]++] = i; }); return { count, sym }; };
    const read = t => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.count[l]; if (code - first < c) return t.sym[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw bad(); };
    const fl = [], fd = new Array(30).fill(5); for (let i = 0; i < 288; i++) fl.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
    const FL = tree(fl), FD = tree(fd), ORD = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
    for (let last = 0; !last;) {
      last = bits(1); const type = bits(2);
      if (type === 0) { bit = have = 0; const len = d[pos] | d[pos + 1] << 8, inv = d[pos + 2] | d[pos + 3] << 8; pos += 4; if ((len ^ inv) !== 0xffff || pos + len > d.length) throw bad(); room(len); out.set(d.subarray(pos, pos + len), n); n += len; pos += len; continue; }
      if (type === 3) throw bad();
      let lt = FL, dt = FD;
      if (type === 2) {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), lens = []; for (let i = 0; i < nc; i++) cl[ORD[i]] = bits(3); const ct = tree(cl);
        while (lens.length < nl + nd) { const s = read(ct); if (s < 16) { lens.push(s); continue; } if (s === 16 && !lens.length) throw bad(); const v = s === 16 ? lens[lens.length - 1] : 0; for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r > 0; r--) lens.push(v); }
        if (lens.length > nl + nd) throw bad(); lt = tree(lens.slice(0, nl)); dt = tree(lens.slice(nl));
      }
      for (let s; (s = read(lt)) !== 256;) {
        if (s < 256) { room(1); out[n++] = s; continue; }
        s -= 257; if (s > 28) throw bad(); const len = LB[s] + bits(LX[s]), q = read(dt); if (q > 29) throw bad(); const back = DB[q] + bits(DX[q]); if (back > n) throw bad();
        room(len); for (let i = 0; i < len; i++, n++) out[n] = out[n - back];
      }
    }
    return out.subarray(0, n);
  }
  async function inflateRaw(d, max) {
    let native = null; try { native = new DecompressionStream("deflate-raw"); } catch (_) {}
    if (native) return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(native)).arrayBuffer());
    return inflateJS(d, max || 200e6);
  }

  function zip(files) {
    const list = (files || []).map(f => ({
      name: String(f.name || "file").replace(/^\/+/, ""),
      data: typeof f.data === "string" ? utf8(f.data) : new Uint8Array(f.data || [])
    }));
    const chunks = [], central = [];
    let offset = 0;
    const u16 = v => [v & 0xff, (v >>> 8) & 0xff];
    const u32 = v => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];

    for (const f of list) {
      const nm = utf8(f.name), crc = crc32(f.data), sz = f.data.length;
      const local = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0),
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0)]);
      chunks.push(local, nm, f.data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0),
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]),
        nm);
      offset += local.length + nm.length + sz;
    }
    const cdStart = offset;
    let cdLen = 0;
    for (const c of central) cdLen += c.length;
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(list.length), ...u16(list.length), ...u32(cdLen), ...u32(cdStart), ...u16(0)]);

    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total + cdLen + end.length);
    let p = 0;
    for (const c of chunks) { out.set(c, p); p += c.length; }
    for (const c of central) { out.set(c, p); p += c.length; }
    out.set(end, p);
    return out;
  }

  /* ---------- intent ---------- */
  // Decides which tool a message wants. Conservative on purpose: when in doubt it
  // returns "chat", because a wrong route is worse than no route.
  const MAKE = "(?:make|create|generate|produce|build|write|draw|design|give me|send me|export|save|turn this into|turn it into|convert this to|convert it to|i want|i need)";
  const IMAGE_NOUN = "(?:image|picture|photo|illustration|logo|icon|artwork|drawing|poster|wallpaper|avatar|banner|graphic|render)";
  const EDIT_VERB = "(?:change|replace|remove|edit|swap|erase|cut out|blur|retouch|fix|clean up|improve|enhance|crop|resize|recolou?r|add|design|redesign)";
  // Things an edit verb must actually be acting on. Without this, "fix this error"
  // beside a screenshot was read as an image edit and got a canned refusal.
  const PIC_OBJ = "(?:background|backdrop|image|picture|photo|photograph|pic|shot|portrait|selfie|headshot|logo)(?!\\s*(?:path|url|src|link|tag|name|field|column|size|format|picker|gallery|upload))";
  // A format word introduced by this is an EXISTING file the user is talking about,
  // not one to produce: "summarise this pdf" must stay chat.
  const REF = /\b(?:this|that|these|those|my|your|our|the|an?)\s+(?:\w+\s+){0,2}?(?:pdf|csv|xlsx|excel|spread ?sheet|docx|word|document|file|attachment)\b\s*(?:has|have|is|are|says|contains|shows|looks|seems|won'?t|does)?/;
  const USES_EXISTING = /\b(?:summari[sz]e|summary of|translate|read|open|parse|extract|explain|review|check|analy[sz]e|fix|correct|debug|edit|update|convert)\b/;

  // The format noun must be the direct object of a make verb, and either end the
  // clause or be followed by a connector. "build an image gallery in html" fails
  // this, because "gallery" follows the noun — and it should, it wants code.
  const TAIL = "(?:\\s+(?:file|files|sheet|doc|document|version|copy|format|(?:price\\s+)?list|report|menu|invoice|brochure|flyer|guide|plan|summary|letter|presentation|deck|table|tracker|catalog(?:ue)?|handout|notes))?";   /* "a PDF price list", "a PowerPoint presentation" */
  const AFTER = "(?=\\s*(?:$|[.,;:!?]|of\\b|about\\b|for\\b|with\\b|from\\b|on\\b|containing\\b|listing\\b|showing\\b|summari[sz]ing\\b|that\\b|which\\b|please\\b|using\\b|based\\b))";
  const LEAD = "(?:me\\s+|us\\s+)?(?:a|an|the|one|some)?\\s*(?:\\w+\\s+){0,2}?";
  const objectOf = (low, noun) =>
    new RegExp(`\\b${MAKE}\\s+${LEAD}${noun}\\b${TAIL}${AFTER}`).test(low) ||
    new RegExp(`\\b(?:export|save|download|output)\\s+(?:this|it|that)?\\s*(?:as|to|in)\\s+${LEAD}${noun}\\b${TAIL}`).test(low) ||
    new RegExp(`\\bconvert\\s+(?:this|it|that)\\s+(?:in)?to\\s+${LEAD}${noun}\\b`).test(low);

  // Documents people ask for with the format in front: "an Excel budget", "a PDF quote for 40 cupcakes", "a PowerPoint sales pitch".
  // Up to two describing words may stand between them, but never one that makes it a piece of software ("a PDF viewer", "an Excel macro").
  const SOFT = "(?:formulas?|macros?|functions?|viewers?|readers?|converters?|generators?|editors?|makers?|apps?|tools?|websites?|sites?|pages?|scripts?|code|plugins?|parsers?|exports?|uploads?|downloads?|buttons?|links?|librar(?:y|ies))";
  const DOC_NOUN = "(?:files?|sheets?|docs?|documents?|versions?|copy|copies|format|lists?|reports?|menus?|invoices?|brochures?|flyers?|guides?|plans?|planners?|summary|letters?|presentations?|decks?|tables?|trackers?|catalog(?:ue)?s?|handouts?|notes|budgets?|quotes?|quotations?|offers?|estimates?|contracts?|agreements?|schedules?|timetables?|calendars?|checklists?|templates?|workbooks?|proposals?|statements?|receipts?|certificates?|worksheets?|rosters?|rotas?|logs?|itinerar(?:y|ies)|pitch(?:es)?|handbooks?|manuals?|polic(?:y|ies)|forms?|programs?|programmes?|ebooks?|e-books?|books?|booklets?|leaflets?|articles?|essays?|stor(?:y|ies)|recipes?|overviews?|analys[ei]s|comparisons?|forecasts?|ledgers?|inventor(?:y|ies)|orders?|bills?|cards?|posters?|tickets?|agendas?|minutes|resumes?|cvs?|syllabus|quiz(?:zes)?|exams?|tests?|slides?)";
  const DOC_LEAD = "(?:me\\s+|us\\s+)?(?:a|an|the|one|some)?\\s*(?:(?!(?:that|which|who|to|in|into|for|from|with|about|and|or|the|my|this|of|on|as|by|using|" + SOFT + ")\\b)[\\w'%-]+\\s+){0,4}?";
  const DOC_TAIL = `(?:\\s+(?!${SOFT}\\b)(?:(?!(?:that|which|to|in|for|from|with|about|and|of|on|${SOFT})\\b)[\\w'-]+\\s+){0,2}?${DOC_NOUN})?`;
  const DOC_AFTER = "(?=\\s*(?:$|[.,;:!?(]|(?:of|about|for|with|from|on|containing|listing|showing|summari[sz]ing|comparing|covering|explaining|titled|called|named|including|that|which|please|using|based|where|so|and|now|today|asap)\\b|to\\s+(?:send|show|give|print|hand|share|explain|help|track|compare|present|keep|plan|use)\\b|in\\s+(?:euros?|dollars?|pounds?|rupees?|usd|eur|gbp|inr|a4|plain|simple|english|spanish|french|german|portuguese|italian|hindi|punjabi|urdu|arabic|russian|turkish|chinese|japanese|bengali)\\b))";
  /* "write code to generate a pdf": the thing asked for is the code */
  const FOR_CODE = new RegExp(`^[^.?!\\n]*?\\b(?:write|make|create|build|need|want|give me|develop|design)\\s+(?:me\\s+)?(?:(?:a|an|the|some)\\s+)?(?:(?!pdf\\b|excel\\b|word\\b|power)[\\w'-]+\\s+){0,3}?(?:${SOFT}|program|snippet|component|class|api|endpoint|bot|service)\\b.*\\b(?:to|that|which|for|with|and|as|exports?|generat\\w*|creat\\w*|mak\\w*)\\b`);
  const docOf = (low, noun) => !FOR_CODE.test(low) && (objectOf(low, noun) || new RegExp(`\\b${MAKE}\\s+${DOC_LEAD}${noun}\\b${DOC_TAIL}${DOC_AFTER}`).test(low));

  // A slash prefix is an override: no rule reads every sentence, so let the user
  // say it outright. Also the only way to steer a bare follow-up like "Create".
  const SLASH = { pdf:"pdf", xlsx:"xlsx", excel:"xlsx", sheet:"xlsx", csv:"csv",
                  docx:"docx", word:"docx", doc:"docx", zip:"zip",
                  slides:"pptx", slide:"pptx", pptx:"pptx", ppt:"pptx", deck:"pptx", presentation:"pptx",
                  image:"image", img:"image", pic:"image", draw:"image", chat:"chat" };
  // Hindi and Hinglish put the verb last: "pdf bana do", "iska excel banao".
  const HI_MAKE = /(?:banao|bana\s*do|bana\s*de|banado|chahiye|chaahiye|बनाओ|बना\s*दो|बना\s*दे|चाहिए|बनाइए)/;
  const HI_NOUN = [[/(?:वीडियो|\bvideo\b|\breel\b)/, "video"],
                   [/(?:स्लाइड|प्रेजेंटेशन|प्रेज़ेंटेशन|प्रस्तुति|\bppt\b|\bpptx\b|\bslides?\b|\bpresentation\b)/, "pptx"],
                   [/(?:पीडीएफ|\bpdf\b)/, "pdf"],
                   [/(?:एक्सेल|स्प्रेडशीट|\bexcel\b|\bxlsx\b)/, "xlsx"],
                   [/(?:\bcsv\b|सीएसवी)/, "csv"],
                   [/(?:वर्ड|\bdocx\b|\bword\b)/, "docx"],
                   [/(?:तस्वीर|इमेज|चित्र|फोटो|\bimage\b|\bphoto\b)/, "image"]];
  // The same for ten more languages. A request needs one make-verb (an imperative or
  // "I want") and one format noun from this list; questions use other verb forms
  // ("¿cómo hago…?", "как сделать…?") and so stay chat.
  const W_ = w => `(?:^|[\\s,.!?¡¿"'(«:;])(?:${w})(?=$|[\\s,.!?:;"')»])`;
  const ML_MAKE = new RegExp([
    // Spanish, Portuguese, French, Indonesian, Turkish (Latin script, whole words)
    W_("haz|hazme|házmelo|crea|créame|creame|genera|genérame|prepara|prepárame|dibuja|dibújame|quiero|necesito|faz|faça|faca|faz-me|crie|cria|gere|gera|prepare|desenhe|desenha|quero|preciso|fais|fais-moi|crée|crée-moi|cree|créer|génère|genere|prépare|prepare-moi|dessine|dessine-moi|je veux|buat|buatkan|bikin|bikinin|bikinkan|siapkan|gambarkan|tolong buat|saya mau|aku mau|yap|yapar mısın|oluştur|olustur|hazırla|hazirla|çiz|ciz|üret|uret|istiyorum"),
    // German
    W_("erstelle|erstell|mach|mache|generiere|zeichne|entwirf|gestalte|ich brauche|ich möchte|ich will|bitte erstellen"),
    // Russian
    "(?:сделай|сделайте|создай|создайте|подготовь|сгенерируй|нарисуй|сформируй|хочу|нужен|нужна|нужно)",
    // Arabic
    "(?:اعمل|اعملي|اصنع|أنشئ|انشئ|سوي|سوّي|جهز|جهّز|حضر|حضّر|ارسم|ولد|ولّد|أريد|اريد|ابغى|أبغى|عايز|اكتب لي)",
    // Urdu
    "(?:بناؤ|بنا دو|بنادو|بنائیں|بنا دیں|تیار کرو|تیار کریں|چاہیے|بنا کر دو)",
    // Bengali
    "(?:বানাও|বানিয়ে দাও|তৈরি করো|তৈরি কর|তৈরি করুন|বানান|আঁকো|চাই)",
    // Japanese, Punjabi
    "(?:作って|つくって|作成して|作成を|生成して|描いて)",
    "(?:ਬਣਾਓ|ਬਣਾਉ|ਬਣਾ ਦਿਓ|ਬਣਾ ਦੋ|ਬਣਾ ਦੇ|ਤਿਆਰ ਕਰੋ|ਚਾਹੀਦ)",
    // Chinese
    "(?:做一[个個]|做[个個]|做一份|做成|[帮幫]我做|[给給]我做|生成|制作|製作|创建|創建|建立一|[画畫]一[张張幅]|[画畫][个個]|我要|我想要)"
  ].join("|"), "i");
  const ML_NOUN = [
    [/(?:v[ií]deo|vid[ée]o|видео|فيديو|ویڈیو|ভিডিও|视频|影片|視頻|動画|ビデオ|ਵੀਡੀਓ|\breel\b)/i, "video"],
    [/(?:\bpptx?\b|diapositivas?|presentaci[oó]n|apresenta[cç][aã]o|slides|diapositives?|pr[ée]sentation|presentasi|salindia|sunum|slayt|презентаци[юяи]|слайд[ыов]*|عرض تقديمي|شرائح|پریزنٹیشن|سلائیڈ|প্রেজেন্টেশন|স্লাইড|幻灯片|演示文稿|簡報|投影片|幻燈片|präsentation|\bfolien\b|プレゼン|スライド|パワーポイント|ਸਲਾਈਡ|ਪ੍ਰੈਜ਼ੈਂਟੇਸ਼ਨ|ਪੇਸ਼ਕਾਰੀ)/i, "pptx"],
    [/(?:excel|xlsx|hoja de c[aá]lculo|planilha|tableur|feuille de calcul|lembar kerja|elektronik tablo|таблиц[уаы]?|эксель|экселе?|إكسل|اكسل|جدول بيانات|ایکسل|এক্সেল|স্প্রেডশিট|表格|电子表格|試算表|tabellenkalkulation|エクセル|スプレッドシート|ਐਕਸਲ)/i, "xlsx"],
    [/(?:\bcsv\b|سي اس في)/i, "csv"],
    [/(?:\bdocx\b|documento (?:de )?word|document word|dokumen word|word belgesi|ворд|документ word|ملف وورد|وورد|ورڈ|ওয়ার্ড|word\s?(?:文档|文件|文檔|檔案?|dosyası|ফাইল|ਫ਼ਾਈਲ|ਫਾਈਲ|ਫ਼ਾਈਲ|فائل)|(?:archivo|arquivo|ficheiro|fichier|file|файле?|كملف|ملف)\s(?:de\s)?word\b|word-?\s?(?:dokument|datei)|ワード(?:文書|ファイル)?|word\s?(?:文書|ファイル)|ਵਰਡ)/i, "docx"],
    [/(?:\bpdf\b|пдф|بي دي إف|بي دي اف|پی ڈی ایف|পিডিএফ|ਪੀ\s?ਡੀ\s?ਐਫ਼?)/i, "pdf"],
    [/(?:\bzip\b|архив|ملف مضغوط|压缩包|壓縮[檔包])/i, "zip"],
    [/(?:imagen|imagem|image|dessin|gambar|foto|resim|resm[iea]|görsel|gorsel|картинк[уа]|изображени[ея]|рисунок|صورة|صوره|رسمة|تصویر|ছবি|图片|图像|插画|圖片|圖像|插畫|\bbild(?:er)?\b|\bzeichnung\b|画像|イラスト|写真|ਤਸਵੀਰ|(?:ਫ਼|ਫ)ੋਟੋ)/i, "image"]
  ];

  // A letter for a job is a document in every language, as "write a cover letter" is in English.
  const ML_LETTER = /(?:carta de presentaci[oó]n|carta de apresenta[cç][aã]o|lettre de motivation|\banschreiben\b|surat lamaran|ön yazı|сопроводительное письмо|رسالة تقديم|कवर लेटर|ਕਵਰ ਲੈਟਰ|کور لیٹر|কভার লেটার|求职信|求職信|送付状)/i;
  const ML_WRITE = /(?:^|\s)(?:escribe|escríbeme|redacta|haz|escreva|escreve|faça|[ée]cris|r[ée]dige|fais|schreib|schreibe|erstelle|tulis|tuliskan|buat|yaz|hazırla|напиши|составь|сделай|اكتب|أنشئ)(?=\s)|(?:लिखो|लिखें|बनाओ|ਲਿਖੋ|ਬਣਾਓ|لکھو|لکھیں|بناؤ|লেখো|লিখুন|বানাও|写一封|写封|写份|寫一封|寫封|寫份|書いて|作って)|\s(?:yaz|hazırla)\s*[.!]?$/i;

  // "Make a monthly budget in Excel", "draft a refund policy as a PDF": the thing first, its format after it.
  const AS_FILE = /^\s*(?:make|create|generate|produce|build|write|draft|prepare|design)\b[^.?!:\n]{2,90}?\s(?:as|in|into)\s+(?:an?\s+)?(pdf|excel|csv|power ?point|word\s+(?:file|doc|document))\b(?:\s+(?:file|sheet|document|format|workbook))?(?=\s*(?:$|[.,;:!?]|for\b|with\b|please\b))/;
  const NOT_FILE = /\b(?:formulas?|macros?|functions?|vba|scripts?|code|python|app|program|pivot|charts?|graphs?|query|steps|tutorial|how to)\b/;

  // A picture word inside a web-page instruction is CSS, not a photograph.
  const CODE_CTX = /\b(?:html|css|js|javascript|react|vue|svelte|button|header|footer|navbar|div|span|class|classname|style|stylesheet|selector|tailwind|bootstrap|component|element|page|website|site|landing|hero|section)\b/;

  /* A chart is drawn from the numbers (charts.js), never painted by the picture AI, which writes wrong numbers into it. */
  const CHART = /\b(?:charts?|graphs?|histograms?|bar ?graph|scatter ?plot)\b|\b(?:draw|make|create|show|plot)\s+(?:me\s+)?(?:a\s+)?plot\s+(?:of|for|from|with)\b|^\s*plot\s+(?!twist)|चार्ट|ग्राफ|ਚਾਰਟ|ਗ੍ਰਾਫ|চার্ট|গ্রাফ|چارٹ|گراف|رسم[اًا]*\s*بيان|مخطط\S*\s*بيان|رسوم\S*\s*بيان|\bgr[aá]ficos?\s+(?:de|del|da|do|dos|das|com|con|para)\b|\bgraphiques?\b|\b(?:balken|kreis|linien|säulen|torten)?diagramm\w*|\bschaubild|\b(?:buat|gambar)\w*\b.{0,20}\bgrafik|\bgrafi[kğ]\S*\s+(?:çiz|hazırla|yap|oluştur)|график|диаграмм|图表|圖表|柱状图|柱狀圖|折线图|折線圖|饼图|圓餅圖|グラフ|チャート/i;
  const NO_CHART = /\b(?:flow ?|org(?:ani[sz]ation)?\s*|gantt |seating |birth |astrolog\w* |eye |size |colou?r |chord )charts?\b|\bgraph (?:paper|theory|database|api|ql)\b|\b(?:dise[ñn]o|design|dise[ñn]ador|dise[ñn]adora) gr[aá]fic/i;
  /* "draw a cat" in the other languages: the verb alone is enough */
  const ML_DRAW = /^\s*(?:bitte |por favor,? |пожалуйста,? |من فضلك )?(?:zeichne[nt]? |male? mir |dib[uú]ja(?:me|r)? |desenh[aeo]r? |нарисуй(?:те)? |ارسم(?:ي|وا)? |disegna(?:mi)? |(?:na)?rysuj |teken |请?(?:帮我)?[画畫](?:一|个|個|只|隻|张|張|幅|朵|座))|を描いて|の絵を|\sçiz(?:er misin)?[.!?]?\s*$|(?:আঁকো|আঁকুন|এঁকে দাও)[।.!]?\s*$/i;
  const A_PICTURE = /\b(?:pictures?|photos?|images?|posters?|wallpapers?|imagen|imagem|foto|bild)\b|图片|圖片|写真|صورة|تصویر|तस्वीर|फ़ोटो|картинк/i;
  /* KC's own button "Draw a chart of:" is known by its words in every language */
  const chartButton = s => { const w = typeof window !== "undefined" && window.kcI18n ? window.kcI18n.t("Draw a chart of: ").trim() : ""; return !!w && s.trim().startsWith(w); };
  const wantsChart = text => { const s = String(text || "").slice(0, 600); return chartButton(s) || CHART.test(s) && !NO_CHART.test(s); };

  function intent(text, opts) {
    const t = String(text || "").trim();
    const o = opts || {};

    const sl = /^\s*\/([a-z]+)\b\s*([\s\S]*)$/i.exec(t);
    if (sl && SLASH[sl[1].toLowerCase()]) {
      const tool = SLASH[sl[1].toLowerCase()];
      return tool === "chat" ? { tool: "chat" } : { tool, prompt: sl[2].trim(), forced: true };
    }

    /* KC's own ready-made goals and examples do in every language what their English original does */
    const en = typeof window !== "undefined" && window.kcI18n && window.kcI18n.back ? window.kcI18n.back(t) : null;
    if (en && en.trim() !== t) { const r = intent(en, o); return r.prompt ? Object.assign({}, r, { prompt: t }) : r; }
    /* KC's own ready-made beginnings ("Make a PDF:", "Create an image of") mean the same thing in every language of the app */
    if (typeof window !== "undefined" && window.kcI18n) for (const [k, tool] of [["Make a PDF: ", "pdf"], ["Create an image of ", "image"], ["Make a PDF quote for: ", "pdf"], ["Make a PowerPoint about: ", "pptx"], ["Make an Excel budget: ", "xlsx"], ["Turn my notes into a modern one-page CV as a Word file: ", "docx"]].concat((window.kcLooks ? window.kcLooks.IDEAS : []).map(i => [i[1], "image"]))) {
      const w = window.kcI18n.t(k).trim(); if ((w !== k.trim() || /quote/.test(k)) && t.length > w.length && t.startsWith(w)) return /quote/.test(k) ? { tool, prompt: t, paper: "quote" } : { tool, prompt: t };
    }

    { const p = !o.hasImage && !o.imageNow && paper(t); if (p) return { tool: /\b(?:word|docx)\b/i.test(t) ? "docx" : "pdf", prompt: t, paper: p }; }

    const hiLow = t.toLowerCase(), chart = chartButton(t) || CHART.test(t) && !A_PICTURE.test(t);
    if (HI_MAKE.test(hiLow)) for (const [re, tool] of HI_NOUN)
      if (re.test(hiLow) && !(tool === "image" && chart)) return { tool, prompt: t };
    // "I want to know / understand…" is a question, not an order.
    const ML_ASK = /(?:saber|entender|aprender|conocer|savoir|comprendre|apprendre|знать|понять|узнать|أعرف|اعرف|أفهم|افهم|知道|了解|瞭解|明白|bilmek|öğrenmek|ogrenmek|anlamak|tahu|tau|mengerti|جاننا|سمجھنا|জানতে|বুঝতে|wissen|verstehen|lernen|erfahren|知りたい|教えて|ਜਾਣਨਾ|ਸਮਝਣਾ)/i;
    // So is a sentence that opens with "how" ("Wie erstelle ich eine Tabelle in Excel?"), or ends with "how to make" in Urdu.
    const ML_HOW = /^\s*(?:wie\s|كيف|(?:请问|請問)?\s*我?(?:该|該|要)?\s*(?:怎么|怎麼|怎样|怎樣|如何))|(?:کیسے|کس طرح)\s+\S+\s*[؟?۔]?\s*$/i;
    if (ML_MAKE.test(hiLow) && !ML_ASK.test(hiLow) && !ML_HOW.test(hiLow)) for (const [re, tool] of ML_NOUN)
      if (re.test(hiLow) && !(tool === "image" && (chart || o.imageNow || (o.hasImage && !/(?:dibuja|desenh|dessine|gambarkan|çiz|ciz|нарисуй|ارسم|আঁকো|画|zeichne|描いて)/i.test(hiLow))))) return { tool, prompt: t };

    if (ML_LETTER.test(hiLow) && ML_WRITE.test(hiLow) && !ML_ASK.test(hiLow)) return { tool: /pdf/.test(hiLow) ? "pdf" : "docx", prompt: t, doc: "cv" };

    if (!o.imageNow && !o.hasImage && !chart && ML_DRAW.test(t) && !CODE_CTX.test(hiLow)) return { tool: "image", prompt: t };

    const low = t.toLowerCase().replace(/^\s*(?:please|pls|hey|hi|ok|okay|now)[,\s]+/, "").replace(/^\s*(?:can|could|would)\s+you\s+(?:please\s+)?/, "");
    if (!t) return { tool: "chat" };

    // An edit verb counts only when it acts on a picture, is not describing a web
    // page, and is not asking for something new to be made instead.
    const wantsNew = objectOf(low, IMAGE_NOUN);
    const editsPic = !CODE_CTX.test(low) && !wantsNew && (
      new RegExp(`\\b${EDIT_VERB}\\b(?:\\s+\\w+){0,3}\\s+(?:\\w+\\s+){0,2}?${PIC_OBJ}\\b`).test(low) ||
      new RegExp(`^\\s*${EDIT_VERB}\\s+${PIC_OBJ}\\b`).test(low));
    if (o.hasImage && editsPic) return { tool: "edit-image", reason: "editing an attached picture" };

    // A question about a format, or an instruction to act on a file that already
    // exists, is never a request to build a new one.
    if (/^\s*(?:how|what|why|when|where|which|who|explain|describe|tell me about|is|are|does|do|should|can you tell)\b/.test(low) &&
        !new RegExp(`\\b${MAKE}\\b`).test(low))
      return { tool: "chat" };
    // "how do I make a budget in Excel" wants the steps; "write a macro in Excel" wants the code.
    if (/^\s*how\s+(?:do|does|can|could|would|should|to)\b/.test(low) || /\b(?:macros?|formulas?|vba)\b.{0,30}\b(?:in|for)\s+excel\b/.test(low)) return { tool: "chat" };
    if (REF.test(low) && USES_EXISTING.test(low) && !objectOf(low, "(?:pdf|xlsx|csv|docx|word\\s+(?:document|doc|file)|excel|spread ?sheet|pptx|power ?point|slides?|presentation)"))
      return { tool: "chat" };

    // A CV, résumé or cover letter is a document even when the verb is "redesign" or "upgrade".
    if (/\b(?:cv|resume|résumé|curriculum vitae|cover letter|biodata)\b/.test(low) &&
        /\b(?:make|create|build|write|turn|redesign|design|upgrade|improve|update|rewrite|redo|fix|polish|format|prepare|generate|draft|modernize|modernise|refresh)\b/.test(low) &&
        !objectOf(low, "(?:\\.?xlsx|excel|spread ?sheet|workbook|\\.?csv)"))
      return { tool: /\bpdf\b/.test(low) ? "pdf" : "docx", prompt: t, doc: "cv" };
    if (docOf(low, "(?:\\.?xlsx|excel|spread ?sheet|workbook)")) return { tool: "xlsx", prompt: t };
    if (docOf(low, "(?:\\.?csv)")) return { tool: "csv", prompt: t };
    if (docOf(low, "(?:\\.?pptx|power ?point|ppt|slides?|slide ?deck|deck|presentation)")) return { tool: "pptx", prompt: t };
    if (docOf(low, "(?:\\.?docx|word\\s+(?:document|doc|file))")) return { tool: "docx", prompt: t };
    if (docOf(low, "(?:\\.?pdf)")) return { tool: "pdf", prompt: t };
    const as = !CODE_CTX.test(low) && !NOT_FILE.test(low) && AS_FILE.exec(low);
    if (as) return { tool: { pdf: "pdf", excel: "xlsx", csv: "csv" }[as[1]] || (/^word/.test(as[1]) ? "docx" : "pptx"), prompt: t };
    if (objectOf(low, "(?:\\.?zip|zip file|zip archive|archive)") || (/^\s*zip\b/.test(low) && !/\bzip\s*code/.test(low)))
      return { tool: "zip", prompt: t };
    // With a photo attached, a plain command about what is IN it is an edit too:
    // "remove the man on the left", "make it look like night". Not when it is about
    // code, text or a problem in a screenshot, which the chat model should answer.
    if (o.hasImage && !CODE_CTX.test(low) &&
        /^(?:remove|erase|delete|add|put|replace|swap|turn|make|change|recolou?r|colou?r|brighten|darken|blur|sharpen|restore|colori[sz]e)\b/.test(low) &&
        !/\b(?:error|bug|code|text|typo|grammar|spelling|translate|summar|explain|wrong|formula|equation|question|answer|list|table|email|message|notes?|calendar|reminder|memory)\b/.test(low) &&
        !/\bto\s+(?:my|our|the)\s+(?!photo|picture|image|pic|background)/.test(low))
      return { tool: "edit-image", reason: "editing an attached picture" };
    if (objectOf(low, "(?:video|videos|video clip|clip|reel|short film|animation|animated video)") && !/video\s*(?:call|chat|meeting)|\bclip\s*art\b/.test(low)) return { tool: "video", prompt: t };
    if (!o.imageNow && !chart && objectOf(low, IMAGE_NOUN)) return { tool: "image", prompt: t };
    if (!o.imageNow && !chart && /^(?:draw|illustrate|sketch)\s+(?:me\s+)?(?:a|an|the)?\s*\w/.test(low) && !/\b(?:in|using|with)\s+(?:html|css|js|javascript|react|svg|code)\b/.test(low))
      return { tool: "image", prompt: t };
    return { tool: "chat" };
  }

  /* A quotation, an invoice or a receipt: KC lays it out and adds it up itself (kc-bill.js). Not for an app, a template, an email about one, or a question. */
  const wd = s => `(?:^|[^\\p{L}\\p{M}])(?:${s})(?![\\p{L}\\p{M}])`, PAPERS = [
    ["quote", new RegExp(wd("quotation|price quote|quote|estimate|cost estimate|angebot|kostenvoranschlag|presupuesto|cotizaci[oó]n|or[çc]amento|devis|preventivo|penawaran(?: harga)?|surat penawaran|(?:fiyat )?teklif\\p{L}*|offerte|wycen\\p{L}*|ofert\\p{L}*|смет\\p{L}*|коммерческое предложение|عرض سعر|عرض أسعار|کوٹیشن|कोटेशन|ਕੋਟੇਸ਼ਨ|কোটেশন") + "|报价单|報價單|見積書|見積もり|견적서", "iu")],
    ["invoice", new RegExp(wd("invoice|bill|rechnung|factura|fatura|facture|fattura|faktur\\p{L}*|factuur|счет|счёт|накладн\\p{L}*|рахунок|فاتورة|انوائس|بل|इनवॉइस|बिल|ਇਨਵੌਇਸ|ਬਿੱਲ|ਬਿਲ|ইনভয়েস|বিল") + "|发票|發票|账单|請求書|청구서", "iu")],
    ["receipt", new RegExp(wd("receipt|quittung|recibo|re[çc]u|ricevuta|kwitansi|makbuz|kwit\\p{L}*|bon de paiement|квитанци\\p{L}*|чек|إيصال|وصل|رسید|रसीद|ਰਸੀਦ|রসিদ") + "|收据|收據|領収書|영수증", "iu")]];
  const NO_PAPER = /\b(?:app|apps|tool|maker|generator|website|web ?site|template|plantilla|vorlage|modelo|mod[èe]le|spread ?sheet|excel|xlsx|csv|e-?mails?|messages?|whatsapp|reminders?|letters?|explain|understand|translate|summari[sz]e|check|read|pay|dispute|refund|electricity|phone bill|parliament|law|gates|quotes?\s+(?:about|by|from|on)|inspir\w*|motivat\w*|famous|instagram|caption|post|poster|flyer|publicaci[oó]n|publica[çc][ãa]o|publication|gönderi|ofertas? (?:especial|de empleo|de trabajo|de emprego|pracy|specjaln\p{L}*|special[ăa]|de munc[ăa])|özel teklif\p{L}*|code|script|python|javascript|mensual|mensal|mensuel|familiar|hogar|gastos|personal|monthly|bulanan|ayl[ıi]k)\b|приложени|письм|тайн|تطبيق|بريد|رسالة|ایپ|ای میل|ऐप|ईमेल|संदेश|ਐਪ|অ্যাপ/iu;
  function paper(text) {
    const t = String(text || "").trim(), low = t.toLowerCase(); if (!t || t.length > 1500 || /[?？؟]\s*$/.test(t) || NO_PAPER.test(low.slice(0, 400)) || /^\s*(?:how|what|why|when|where|which|who|is|are|does|do i|did|my|the)\b/i.test(t)) return "";
    const make = new RegExp(`(?:^|\\b)(?:${MAKE}|prepare|draft|issue|i'd like|do me)\\b`, "i").test(low) || HI_MAKE.test(low) || ML_MAKE.test(low) || /(?:schreib|stelle?\b.*\baus|выстави|выпиши|составь|оформи|escribe|rédige|scrivi|fammi|crea|yaz|hazırla|buatkan|tulis|اكتب|لکھ|लिख|ਲਿਖ|লিখ|写|寫|書いて|开一|開一)/iu.test(low), n = (low.match(/\p{Nd}+/gu) || []).length;
    for (const [k, re] of PAPERS) { const m = re.exec(low); if (!m || m.index > 90) continue; if (!make && !(m.index < 3 && n > 1)) continue; if (n || !/^\W*(?:quote|estimate|bill|presupuesto|or[çc]amento|счет|счёт|чек|وصل|بل)$/iu.test(m[0])) return k; }
    return ""; }
  /* Open places in a text: [Customer name], [date]. Not a link, a footnote or a tick box. */
  function gaps(text) { const out = []; String(text || "").replace(/```[\s\S]*?```/g, "").replace(/(^|[^\]\[!])\[([^\]\[\n|]{2,48})\](?![(\[:])/g, (m, a, g) => { const k = g.trim(); if (/\p{L}{2}/u.test(k) && !/[=;{}<>]/.test(k) && out.indexOf(g) < 0) out.push(g); return m; }); return out.slice(0, 14); }

  // Strip the instruction wrapper so "make me a pdf about X" prompts the model for X.
  function topicOf(text) {
    const orig = String(text || "").trim();
    let t = orig;
    // Peel the instruction wrapper off the front until only the subject is left,
    // so "create a word document about our Q3 pricing" names the file q3-pricing.
    const peels = [
      new RegExp(`^\\s*${MAKE}\\b\\s*`, "i"),
      /^\s*(?:me|us)\b\s*/i,
      /^\s*(?:a|an|the|some)\b\s*/i,
      /^\s*(?:new|simple|quick|short|small|basic)\b\s*/i,
      /^\s*(?:pdf|zip|archive|xlsx|excel|spread ?sheet|sheet|csv|docx|word|document|doc|file|report|table|list)\b\s*/i,
      /^\s*(?:of|on|about|for|with|containing|listing|showing)\b\s*/i,
      /^\s*(?:my|our|their|its|his|her)\b\s*/i,
      /^\s*(?:to|that|which|where i can)\s+(?:help\s+(?:me|us)\s+)?(?:keep track of|track|manage|record|follow|note|plan|log|calculate|count|show|list)s?\b\s*/i
    ];
    for (let pass = 0; pass < 8; pass++) {
      const before = t;
      for (const re of peels) t = t.replace(re, "");
      if (t === before) break;
    }
    t = t.replace(/[\s.,:;!?]+$/, "").trim();
    return t || orig;
  }

  /* ---------- CSV ---------- */
  // RFC 4180. The BOM is deliberate: without it Excel mangles non-ASCII.
  function csv(rows, opts) {
    const o = opts || {};
    const cell = v => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const body = (rows || []).map(r => (Array.isArray(r) ? r : [r]).map(cell).join(",")).join("\r\n");
    return (o.bom === false ? "" : "﻿") + body + "\r\n";
  }

  /* ---------- Office Open XML ----------
     .xlsx and .docx are both a ZIP of XML parts, and we already write ZIP, so
     these cost no new dependency at all — only the part templates below. */
  const xmlEsc = s => String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;")
    // XML 1.0 forbids most control characters outright; strip rather than emit a corrupt file
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const colName = n => { let s = ""; n += 1; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - r - 1) / 26; } return s; };
  const isNum = v => typeof v === "number" ? Number.isFinite(v)
    : typeof v === "string" && v.trim() !== "" && /^-?\d+(\.\d+)?$/.test(v.trim());

  /* ---------- sums in a spreadsheet ----------
     The AI may write a cell as an Excel formula. It is worked out here too, so phones and previews that do not calculate show the
     right number, and a formula that cannot be worked out is written as plain text, never as an error in the customer's file. */
  const isFormula = v => typeof v === "string" && /^=\s*[-+(A-Za-z0-9]/.test(v.trim()), FN = { SUM: a => a.reduce((x, y) => x + y, 0), AVERAGE: a => a.length ? FN.SUM(a) / a.length : NaN, MIN: a => a.length ? Math.min(...a) : 0, MAX: a => a.length ? Math.max(...a) : 0, COUNT: a => a.length, ROUND: a => { const p = Math.pow(10, a[1] || 0); return Math.round(a[0] * p) / p; }, ABS: a => Math.abs(a[0]) };
  function sums(rows) {
    const memo = {}, busy = {}, at = ref => { const m = /^\$?([A-Z]{1,2})\$?(\d{1,5})$/.exec(ref.toUpperCase()); let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64; return [+m[2] - 1, c - 1]; };
    const val = (r, c) => { const v = (rows[r] || [])[c]; if (isFormula(v)) { const x = calc(r, c); if (typeof x !== "number") throw new Error("ref"); return x; } const t = String(v === undefined || v === null ? "" : v).trim(); return isNum(t) ? +t : /^-?\d+(?:\.\d+)?\s?%$/.test(t) ? parseFloat(t) / 100 : null; };
    function calc(r, c) {
      const k = r + "," + c; if (k in memo) return memo[k]; if (busy[k]) return memo[k] = null; busy[k] = 1;
      try {
        const src = String(rows[r][c]).trim().slice(1), tk = src.match(/\$?[A-Za-z]{1,2}\$?\d{1,5}(?::\$?[A-Za-z]{1,2}\$?\d{1,5})?|[A-Za-z]+|\d+(?:\.\d+)?%?|[-+*/(),;]|\S/g) || []; let i = 0;
        const need = x => { if (tk[i++] !== x) throw new Error("syntax"); };
        const list = () => { const out = []; do { const m = /^([^:]+):([^:]+)$/.exec(tk[i] || ""); if (m) { i++; const a = at(m[1]), b = at(m[2]); if (Math.abs(b[0] - a[0]) > 5000) throw new Error("big"); for (let y = Math.min(a[0], b[0]); y <= Math.max(a[0], b[0]); y++) for (let x = Math.min(a[1], b[1]); x <= Math.max(a[1], b[1]); x++) { if (y === r && x === c) throw new Error("circle"); const v = val(y, x); if (v !== null) out.push(v); } } else out.push(sum()); } while ((tk[i] === "," || tk[i] === ";") && ++i); return out; };
        const one = () => { const t = tk[i++]; if (t === undefined) throw new Error("end"); if (t === "-") return -one(); if (t === "+") return one(); if (t === "(") { const x = sum(); need(")"); return x; } if (/^\d/.test(t)) return /%$/.test(t) ? parseFloat(t) / 100 : +t;
          if (/^\$?[A-Za-z]{1,2}\$?\d/.test(t) && !t.includes(":")) return val(...at(t)) || 0; const f = FN[t.toUpperCase()]; if (!f) throw new Error("name"); need("("); const a = list(); need(")"); return f(a); };
        const times = () => { let x = one(); while (tk[i] === "*" || tk[i] === "/") { const y = tk[i++] === "*"; const z = one(); x = y ? x * z : x / z; } return x; };
        const sum = () => { let x = times(); while (tk[i] === "+" || tk[i] === "-") { const y = tk[i++] === "+"; const z = times(); x = y ? x + z : x - z; } return x; };
        const x = sum(); if (i < tk.length || !Number.isFinite(x)) throw new Error("rest"); memo[k] = x;
      } catch (_) { memo[k] = null; }
      busy[k] = 0; return memo[k];
    }
    return calc;
  }
  /* a total that would count itself, or stop short of the last row, counts exactly the rows above it */
  function mendSums(rows) { return rows.map((r, i) => r.map((v, c) => { if (!isFormula(v)) return v; const m = /^=\s*SUM\(\s*\$?([A-Z])\$?(\d+)\s*:\s*\$?([A-Z])\$?(\d+)\s*\)$/i.exec(v.trim()); if (!m || m[1].toUpperCase() !== m[3].toUpperCase() || i < 2 || i < rows.length - 1) return v; const col = m[1].toUpperCase(); return colName(c) === col && (+m[4] !== i || +m[2] > 2 && +m[2] > i) ? `=SUM(${col}${Math.min(2, +m[2])}:${col}${i})` : v; })); }

  /* a slide whose first point starts with a number ("310 € per Sunday") shows that number large: [all, number, words] */
  const bigNumber = b => b.length && b.length < 5 ? /^((?:[€$£₹]\s?)?\d[\d.,]*(?:\s?(?:%|x|k|m|bn|[€$£₹]))?)\s+(\S.{2,})$/i.exec(b[0]) : null;
  /* what each cell shows: {s, num}, and which rows are totals. The file and its picture in the chat both use it. */
  function sheetLook(rows, calc) {
    const n = Math.max(1, ...rows.map(r => r.length)), isPct = t => /^-?\d+(?:\.\d+)?\s?%$/.test(t), some = f => rows.some((r, i) => i && f(r, i));
    const cents = Array.from({ length: n }, (_, c) => some(r => isNum(r[c]) && /\.\d/.test(String(r[c]))) || some((r, i) => isFormula(r[c]) && typeof calc(i, c) === "number" && Math.abs(calc(i, c) % 1) > 1e-9));
    const head = rows.length > 1 && rows[0].filter(v => v !== "" && v !== null && v !== undefined).length > 1 && rows[0].every(v => !isNum(v) && !isFormula(v));
    const out = rows.map((r, i) => ({ total: i > 0 && r.some((v, c) => { const m = isFormula(v) && /^=\s*(?:SUM|SUBTOTAL)\(\s*\$?([A-Z]+)\$?\d+:\$?([A-Z]+)\$?(\d+)/i.exec(String(v).trim()); return m && m[1].toUpperCase() === m[2].toUpperCase() && +m[3] <= i; }),
      cells: r.map((v, c) => { const t = String(v === null || v === undefined ? "" : v).trim(), f = isFormula(v) ? calc(i, c) : undefined, x = f !== undefined ? f : isNum(t) ? +t : null;
        if (typeof x !== "number") return { s: f === null ? t.slice(1) : t, num: isPct(t) || i === 0 && head && some((q, k) => isNum(q[c]) || isFormula(q[c]) && typeof calc(k, c) === "number") };
        const year = f === undefined && /^(?:19|20)\d\d$/.test(t); return { s: year ? t : cents[c] ? x.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : String(+x.toFixed(6)).replace(/^(-?\d+)/, d => d.replace(/\B(?=(\d{3})+(?!\d))/g, ",")), num: true, x, f: f !== undefined, year }; }) }));
    out.head = head; out.cents = cents; out.n = n; return out;
  }

  function xlsx(opts) {
    const o = opts || {};
    const sheets = (o.sheets && o.sheets.length ? o.sheets : [{ name: "Sheet1", rows: o.rows || [] }])
      .map((s, i) => ({
        // Excel rejects these characters in a sheet name, and caps it at 31
        name: String(s.name || `Sheet${i + 1}`).replace(/[\\\/\?\*\[\]:]/g, " ").slice(0, 31) || `Sheet${i + 1}`,
        rows: mendSums((s.rows || []).map(r => Array.isArray(r) ? r : [r]))
      }));

    const sheetXml = sh => {
      let rowsXml = ""; const rows = sh.rows.map(r => Array.isArray(r) ? r : [r]), calc = sums(rows), look = sheetLook(rows, calc), { head, cents, n } = look, wide = Array(n).fill(0);
      rows.forEach((row, r) => {
        const total = look[r].total;
        const cells = row.map((v, c) => {
          const ref = colName(c) + (r + 1), x = look[r].cells[c];
          if (v === null || v === undefined || v === "") return total ? `<c r="${ref}" s="6"/>` : "";
          const t = String(v).trim(), date = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t), pct = /^-?\d+(?:\.\d+)?\s?%$/.test(t), number = typeof x.x === "number";
          wide[c] = Math.max(wide[c], Math.min(46, x.s.length * (r === 0 || total ? 1.12 : 1)));
          const style = r === 0 && head ? (x.num ? 8 : 1) : total ? (cents[c] ? 5 : 6) : date ? 4 : pct ? 3 : number && cents[c] ? 2 : number && Math.abs(x.x) >= 1000 && !x.year ? 7 : 0, st = head || style ? ` s="${style}"` : "";
          if (isFormula(v)) return number ? `<c r="${ref}"${st}><f>${xmlEsc(t.slice(1))}</f><v>${+x.x.toFixed(10)}</v></c>` : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(x.s)}</t></is></c>`;
          if (date) return `<c r="${ref}"${st}><v>${Math.round(Date.UTC(+date[1], date[2] - 1, +date[3]) / 864e5) + 25569}</v></c>`;
          if (pct) return `<c r="${ref}"${st}><v>${+(parseFloat(t) / 100).toFixed(8)}</v></c>`;
          return number ? `<c r="${ref}"${st}><v>${xmlEsc(t)}</v></c>` : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
        }).join("");
        rowsXml += `<row r="${r + 1}"${r === 0 && head ? ' ht="24" customHeight="1"' : ""}>${cells}</row>`;
      });
      const rtl = isRtl(rows.slice(0, 3).map(r => r.join(" ")).join(" "));
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ""}${head ? ' showGridLines="0"' : ""}>${head ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ""}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/>` +
        `<cols>${wide.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(9, w + 3).toFixed(1)}" customWidth="1"/>`).join("")}</cols><sheetData>${rowsXml}</sheetData></worksheet>`;
    };

    const files = [
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") +
        `</Types>` },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
        `</Relationships>` },
      { name: "xl/workbook.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
        `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` +
        sheets.map((s, i) => `<sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") +
        `</sheets></workbook>` },
      { name: "xl/_rels/workbook.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("") +
        `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
      /* 0 plain, 1 header, 2 cents, 3 percent, 4 date, 5 total with cents, 6 total, 7 thousands, 8 header above numbers */
      { name: "xl/styles.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/><numFmt numFmtId="165" formatCode="0.##%"/></numFmts>` +
        `<fonts count="3"><font><sz val="11"/><color rgb="FF16181D"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FF16181D"/><name val="Calibri"/><family val="2"/></font></fonts>` +
        `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${tone(sheets[0].name)[0]}"/><bgColor indexed="64"/></patternFill></fill></fills>` +
        `<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE1E4EA"/></bottom><diagonal/></border><border><left/><right/><top style="medium"><color rgb="FF16181D"/></top><bottom/><diagonal/></border></borders>` +
        `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">` +
        [[0, 0, 0, 1], [0, 1, 2, 0], [4, 0, 0, 1], [165, 0, 0, 1], [164, 0, 0, 1], [4, 2, 0, 2], [3, 2, 0, 2], [3, 0, 0, 1], [0, 1, 2, 0]].map(([n, f, l, d], i) => `<xf numFmtId="${n}" fontId="${f}" fillId="${l}" borderId="${d}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${i === 1 || i === 8 ? ' wrapText="1"' : ""}${i === 8 ? ' horizontal="right"' : ""}/></xf>`).join("") +
        `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>` }
    ];
    sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) }));
    return zip(files);
  }

  // Right-to-left scripts: Hebrew, Arabic (with Urdu and Persian letters) and their presentation forms.
  const RTL_CH = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/g;
  const LTR_CH = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u0900-\u097F\u4E00-\u9FFF]/g;
  function isRtl(t) {
    const r = (String(t || "").match(RTL_CH) || []).length;
    if (!r) return false;
    return r >= (String(t).match(LTR_CH) || []).length;
  }
  function rtlLang(t) {
    const s = String(t || "");
    if (/[\u0590-\u05FF]/.test(s)) return "he-IL";
    if (/[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(s)) return "ur-PK";
    if (/[\u067E\u0686\u0698\u06AF\u06CC]/.test(s)) return "fa-IR";
    return "ar-SA";
  }

  function docx(opts) {
    const o = opts || {};
    // Direct formatting rather than named styles, so no styles.xml part is needed.
    // Arabic, Urdu, Persian and Hebrew read right to left: such a paragraph is marked bidi,
    // its runs rtl, so Word lays it out from the right and keeps punctuation in place.
    const run = (t, sz, bold, mono) => {
      const r = !mono && isRtl(t);
      return `<w:r><w:rPr>${mono ? `<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>` : ""}${bold ? "<w:b/><w:bCs/>" : ""}` +
        `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${r ? `<w:rtl/><w:lang w:bidi="${rtlLang(t)}"/>` : ""}` +
        `</w:rPr><w:t xml:space="preserve">${xmlEsc(t)}</w:t></w:r>`;
    };
    const acc = tone(strip(o.title || ""))[0];
    /* x: {style, list ("1" bullets, "2" numbers), rich, before, after} */
    const para = (t, sz, bold, mono, indent, x) => {
      const r = !mono && isRtl(t); x = x || {}; const parts = x.rich && !r ? x.rich : null;
      return `<w:p><w:pPr>${x.style ? `<w:pStyle w:val="${x.style}"/>` : ""}${x.list && !r ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${x.list}"/></w:numPr>` : ""}${r ? "<w:bidi/>" : ""}${x.style ? "" : `<w:spacing w:before="${x.before || 0}" w:after="${x.after || 120}" w:line="276" w:lineRule="auto"/>`}${indent && !(x.list && !r) ? `<w:ind w:${r ? "right" : "left"}="${indent}"/>` : ""}</w:pPr>${parts ? parts.map(([s, b]) => run(s, sz, b, mono)).join("") : t ? run(t, sz, bold, mono) : ""}</w:p>`;
    };

    // A real Word table: full width, light lines, the header row shaded and repeated on every page.
    // Arabic, Urdu, Persian and Hebrew tables start from the right (bidiVisual).
    const table = b => {
      const r = isRtl(b.s), n = b.rows[0].length, W = 9638, w = colWidths(b.rows, W, t => widthOf(t, 11, true) * 20, 100).map(Math.round);
      const edge = ["bottom", "insideH"].map(k => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="D5D9E0"/>`).join("");
      const cell = (t, k, head) => { const rt = isRtl(t), a = b.align[k], jc = a === "center" ? "center" : a === "right" && !r ? "right" : "";
        return `<w:tc><w:tcPr><w:tcW w:w="${w[k]}" w:type="dxa"/>${head === true ? `<w:tcBorders><w:bottom w:val="single" w:sz="12" w:space="0" w:color="${acc}"/></w:tcBorders>` : head ? `<w:shd w:val="clear" w:color="auto" w:fill="F2F4F7"/>` : ""}</w:tcPr>` +
          `<w:p><w:pPr>${rt || (r && !/[A-Za-z]/.test(t)) ? "<w:bidi/>" : ""}<w:spacing w:before="70" w:after="70"/>${jc ? `<w:jc w:val="${jc}"/>` : ""}</w:pPr>${t ? t.split("\n").map(x => run(x, 21, !!head)).join("<w:r><w:br/></w:r>") : ""}</w:p></w:tc>`; };
      return `<w:tbl><w:tblPr>${r ? "<w:bidiVisual/>" : ""}<w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${edge}</w:tblBorders><w:tblLayout w:type="fixed"/>` +
        `<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map(x => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid>` +
        b.rows.map((row, i) => { const head = i === 0 && b.head; return `<w:tr><w:trPr><w:cantSplit/>${head ? "<w:tblHeader/>" : ""}</w:trPr>${row.map((t, k) => cell(t, k, head ? true : b.strong && b.strong[i] ? "total" : false)).join("")}</w:tr>`; }).join("") +
        `</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>`;
    };

    let body = "";
    if (o.title) body += para(strip(o.title), strip(o.title).length > 60 ? 42 : 52, true, false, 0, { style: "Title" });
    if (o.subtitle) body += para(o.subtitle, 21, false, false, 0, { after: 240 });
    for (const b of bodyBlocks(o.title, o.text)) {
      if (b.t === "gap") continue;
      else if (b.t === "table") body += table(b);
      else if (b.t === "h1") body += para(b.s, 36, true, false, 0, { style: "Heading1" });
      else if (b.t === "h2") body += para(b.s, 29, true, false, 0, { style: "Heading2" });
      else if (b.t === "h3") body += para(b.s, 24, true, false, 0, { style: "Heading3" });
      else if (b.t === "h4") body += para(b.s, 22, true, false, 0, { before: 120, after: 60 });
      else if (b.t === "li") { const real = !b.n && !isRtl(b.s); body += para(real ? b.s : (b.n ? b.n + ". " : "• ") + b.s, 22, false, false, 360, real ? { list: "1", rich: b.r, after: 60 } : { after: 60, rich: b.r && [[(b.n ? b.n + ". " : "• "), false], ...b.r] }); }
      else if (b.t === "code") for (const ln of String(b.s).split("\n")) body += para(ln, 18, false, true, 360);
      else body += para(b.s, 22, false, false, 0, { rich: b.r });
    }
    if (!body) body = para("", 22, false);
    const st = (id, name, sz, color, before, after, lvl, extra) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/>${extra || ""}<w:spacing w:before="${before}" w:after="${after}" w:line="${sz > 40 ? 252 : 264}" w:lineRule="auto"/>${lvl === "" ? "" : `<w:outlineLvl w:val="${lvl}"/>`}</w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="${color}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:color w:val="16181D"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>` +
      st("Title", "Title", 52, "16181D", 0, 160, "", `<w:pBdr><w:top w:val="single" w:sz="36" w:space="14" w:color="${acc}"/></w:pBdr>`) + st("Heading1", "heading 1", 36, "16181D", 320, 100, 0) + st("Heading2", "heading 2", 29, "16181D", 300, 90, 1) + st("Heading3", "heading 3", 24, acc, 200, 60, 2) + `</w:styles>`;
    const numbering = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="270"/></w:pPr><w:rPr><w:color w:val="${acc}"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

    return zip([
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
        `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>` +
        `</Types>` },
      { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>` },
      { name: "word/styles.xml", data: styles }, { name: "word/numbering.xml", data: numbering },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
        `</Relationships>` },
      { name: "word/document.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
        `<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>` +
        `<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>` }
    ]);
  }

  /* Pull a markdown table, or fenced csv, out of model prose into rows. */
  /* ---------- PowerPoint (.pptx) ----------
     A real slide deck: 16:9, title slide plus one slide per "## heading", bullets from "- " lines.
     Text stays text in every script (Hindi, Arabic and so on lay out properly, unlike the PDF fonts),
     so it opens and edits in PowerPoint, Google Slides, Keynote and WPS on a phone.
     Plain text boxes, no placeholders: the parts below are the minimum PowerPoint accepts. */
  function slidesFrom(md) {
    const deck = { title: "", subtitle: "", slides: [] };
    let cur = null;
    for (const b of blocks(md)) {
      if (b.t === "gap" || b.t === "code") continue;
      if (b.t === "h1") { if (!deck.title) deck.title = b.s; else { cur = { title: b.s, bullets: [] }; deck.slides.push(cur); } continue; }
      if (b.t === "h2" || b.t === "h3") { cur = { title: b.s.replace(/^(?:slide\s*\d+\s*[:.\-–]\s*)/i, ""), bullets: [] }; deck.slides.push(cur); continue; }
      if (b.t === "table") { if (!cur) { cur = { title: deck.title || "Overview", bullets: [] }; deck.slides.push(cur); } cur.bullets.push(...b.rows.map(r => r.filter(Boolean).join(" · "))); continue; }
      const s = String(b.s).replace(/^\s*(?:notes?|speaker notes?)\s*:.*$/i, "").trim();
      if (!s) continue;
      if (!cur) { if (!deck.subtitle && b.t === "p") deck.subtitle = s; else { cur = { title: deck.title || "Overview", bullets: [] }; deck.slides.push(cur); cur.bullets.push(s); } continue; }
      cur.bullets.push(s);
    }
    // more than 6 bullets: carry on in a second slide with the same title
    const out = [];
    for (const sl of deck.slides) {
      if (!sl.bullets.length && !sl.title) continue;
      for (let i = 0; i < Math.max(1, sl.bullets.length); i += 6)
        out.push({ title: i ? sl.title + " (cont.)" : sl.title, bullets: sl.bullets.slice(i, i + 6) });
    }
    deck.slides = out;
    if (!deck.title) deck.title = (out[0] && out[0].title) || "Presentation";
    return deck;
  }
  function pptx(opts) {
    const o = opts || {};
    const deck = o.slides ? { title: o.title || "Presentation", subtitle: o.subtitle || "", slides: o.slides } : slidesFrom(o.text || "");
    if (o.title) deck.title = o.title;
    if (o.subtitle && !deck.subtitle) deck.subtitle = o.subtitle;
    const W = 12192000, H = 6858000, M = 640080;
    /* every deck gets a colour of its own (by its title); the words are big, one thought per slide */
    const [BG, ON, POP] = tone(deck.title), C = { ink: "14161B", soft: "3A3F4A", muted: "7A808C", white: "FFFFFF" };
    const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    let shapeId = 1;
    const rect = (x, y, w, h, fill) => `<p:sp><p:nvSpPr><p:cNvPr id="${++shapeId}" name="Shape ${shapeId}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
    const para = (t, sz, color, bold, bullet) => {
      const r = isRtl(t);
      const pPr = `<a:pPr${r ? ' rtl="1" algn="r"' : ""}${bullet ? ` marL="342900" indent="-342900"` : ""}><a:lnSpc><a:spcPct val="${sz > 3000 ? 92000 : 105000}"/></a:lnSpc><a:spcBef><a:spcPts val="${bullet ? 1500 : 0}"/></a:spcBef>${bullet ? `<a:buClr><a:srgbClr val="${bullet === true ? BG : bullet}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>` : "<a:buNone/>"}</a:pPr>`;
      return `<a:p>${pPr}<a:r><a:rPr lang="${r ? rtlLang(t) || "ar-SA" : "en-US"}" sz="${sz}"${bold ? ' b="1"' : ""} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></a:rPr><a:t>${xmlEsc(t)}</a:t></a:r></a:p>`;
    };
    const box = (x, y, w, h, paras, anchor) => `<p:sp><p:nvSpPr><p:cNvPr id="${++shapeId}" name="Text ${shapeId}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${anchor || "t"}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paras}</p:txBody></p:sp>`;
    const slideXml = (bg, shapes) => `${HEAD}<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;

    const slides = [];
    shapeId = 1;
    const long = (t, a, b, c) => t.length > 70 ? c : t.length > 38 ? b : a;
    slides.push(slideXml(BG,
      box(M, 914400, W - 2 * M, 3337560, para(deck.title, long(deck.title, 6600, 5400, 4200), ON, true), "b") +
      (deck.subtitle ? box(M + (isRtl(deck.subtitle) ? 1828800 : 0), 4434840, W - 2 * M - 1828800, 1280160, para(deck.subtitle, 2400, ON, false), "t") : "") +
      rect(isRtl(deck.title) ? 0 : W - 1463040, H - 1463040, 1463040, 1463040, POP)));
    deck.slides.forEach((sl, i) => {
      shapeId = 1;
      const words = sl.bullets.join(" ").length, nb = sl.bullets.length, last = i === deck.slides.length - 1 && i > 0, rt = isRtl(sl.title + " " + sl.bullets.join(" "));
      const sz = words > 420 ? 1800 : words > 300 ? 2000 : words > 180 ? 2400 : 3000, fg = last ? ON : C.ink;
      const num = !last && nb ? bigNumber(sl.bullets) : null, no = c => box(rt ? M : W - M - 1828800, H - 594360, 1828800, 274320, `<a:p><a:pPr algn="${rt ? "l" : "r"}"/><a:r><a:rPr lang="en-US" sz="1200" dirty="0"><a:solidFill><a:srgbClr val="${c}"/></a:solidFill></a:rPr><a:t>${i + 2}</a:t></a:r></a:p>`, "b");
      const head = para(sl.title, long(sl.title, 4400, 3600, 3000), fg, true), half = Math.round(W * .42);
      if (num) { const big = num[1], bs = big.length > 7 ? 7200 : big.length > 4 ? 9600 : 13800;   /* a slide about a number: the number is the picture */
        slides.push(slideXml(C.white, rect(rt ? W - half : 0, 0, half, H, BG) + box(rt ? W - half + 228600 : 228600, 1371600, half - 457200, 2743200, `<a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="en-US" sz="${bs}" b="1" dirty="0"><a:solidFill><a:srgbClr val="${POP}"/></a:solidFill></a:rPr><a:t>${xmlEsc(big)}</a:t></a:r></a:p>`, "ctr") +
          box(rt ? W - half + 411480 : 411480, 4206240, half - 822960, 1737360, `<a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="${rt ? rtlLang(num[2]) : "en-US"}" sz="2000" dirty="0"><a:solidFill><a:srgbClr val="${ON}"/></a:solidFill></a:rPr><a:t>${xmlEsc(num[2])}</a:t></a:r></a:p>`, "t") +
          box(rt ? M : half + 548640, 731520, W - half - 548640 - M, 2286000, para(sl.title, long(sl.title, 3600, 3000, 2600), C.ink, true), "t") + (nb > 1 ? box(rt ? M : half + 548640, 3108960, W - half - 548640 - M, 2834640, sl.bullets.slice(1).map(b => para(b, Math.min(sz, 2400), C.soft, false, true)).join(""), "t") : "") + no(C.muted))); return; }
      slides.push(slideXml(last ? BG : C.white, box(M, 594360, W - 2 * M, 1600200, head, "t") + (nb ? box(M + (rt ? 914400 : 0), 2377440, W - 2 * M - 914400, H - 2377440 - 777240, sl.bullets.map(b => para(b, sz, last ? ON : C.soft, false, last ? POP : true)).join(""), "t") : "") + no(last ? ON : C.muted)));
    });

    const n = slides.length;
    const ct = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
      `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>` +
      `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>` +
      `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>` +
      `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
      `<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>` +
      slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("") + `</Types>`;
    const rel = (id, type, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/${type}" Target="${target}"/>`;
    const rels = inner => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${inner}</Relationships>`;
    const OD = "officeDocument/2006/relationships/";
    const fontScheme = `<a:fontScheme name="KC"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>`;
    const solid = v => `<a:solidFill><a:schemeClr val="${v}"/></a:solidFill>`;
    const theme = `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="KC"><a:themeElements>` +
      `<a:clrScheme name="KC"><a:dk1><a:srgbClr val="${C.ink}"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="${BG}"/></a:dk2><a:lt2><a:srgbClr val="F4F5F7"/></a:lt2>` +
      `<a:accent1><a:srgbClr val="${BG}"/></a:accent1><a:accent2><a:srgbClr val="${POP}"/></a:accent2><a:accent3><a:srgbClr val="22A699"/></a:accent3><a:accent4><a:srgbClr val="C2417A"/></a:accent4><a:accent5><a:srgbClr val="5E6472"/></a:accent5><a:accent6><a:srgbClr val="2B2F3A"/></a:accent6>` +
      `<a:hlink><a:srgbClr val="${BG}"/></a:hlink><a:folHlink><a:srgbClr val="5E6472"/></a:folHlink></a:clrScheme>${fontScheme}` +
      `<a:fmtScheme name="KC"><a:fillStyleLst>${solid("phClr")}${solid("phClr")}${solid("phClr")}</a:fillStyleLst>` +
      `<a:lnStyleLst><a:ln w="6350">${solid("phClr")}</a:ln><a:ln w="12700">${solid("phClr")}</a:ln><a:ln w="19050">${solid("phClr")}</a:ln></a:lnStyleLst>` +
      `<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>` +
      `<a:bgFillStyleLst>${solid("phClr")}${solid("phClr")}${solid("phClr")}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
    const emptyTree = `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree>`;
    const master = `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>${emptyTree}</p:cSld>` +
      `<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>` +
      `<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`;
    const layout = `${HEAD}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank">${emptyTree}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    const pres = `${HEAD}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>` +
      `<p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join("")}</p:sldIdLst>` +
      `<p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle/></p:presentation>`;
    const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    const core = `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(deck.title)}</dc:title><dc:creator>KC</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
    const app = `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>KC</Application><Slides>${n}</Slides></Properties>`;
    const files = [
      { name: "[Content_Types].xml", data: ct },
      { name: "_rels/.rels", data: rels(rel("rId1", OD + "officeDocument", "ppt/presentation.xml") + rel("rId2", "package/2006/relationships/metadata/core-properties", "docProps/core.xml") + rel("rId3", OD + "extended-properties", "docProps/app.xml")) },
      { name: "docProps/core.xml", data: core }, { name: "docProps/app.xml", data: app },
      { name: "ppt/presentation.xml", data: pres },
      { name: "ppt/_rels/presentation.xml.rels", data: rels(rel("rId1", OD + "slideMaster", "slideMasters/slideMaster1.xml") + rel("rId2", OD + "theme", "theme/theme1.xml") + slides.map((_, i) => rel("rId" + (i + 3), OD + "slide", `slides/slide${i + 1}.xml`)).join("")) },
      { name: "ppt/slideMasters/slideMaster1.xml", data: master },
      { name: "ppt/slideMasters/_rels/slideMaster1.xml.rels", data: rels(rel("rId1", OD + "slideLayout", "../slideLayouts/slideLayout1.xml") + rel("rId2", OD + "theme", "../theme/theme1.xml")) },
      { name: "ppt/slideLayouts/slideLayout1.xml", data: layout },
      { name: "ppt/slideLayouts/_rels/slideLayout1.xml.rels", data: rels(rel("rId1", OD + "slideMaster", "../slideMasters/slideMaster1.xml")) },
      { name: "ppt/theme/theme1.xml", data: theme }
    ];
    slides.forEach((x, i) => {
      files.push({ name: `ppt/slides/slide${i + 1}.xml`, data: x });
      files.push({ name: `ppt/slides/_rels/slide${i + 1}.xml.rels`, data: rels(rel("rId1", OD + "slideLayout", "../slideLayouts/slideLayout1.xml")) });
    });
    return zip(files);
  }

  function rowsFrom(text) {
    const t = String(text || "");
    const fence = /```(?:csv|tsv)?\n([\s\S]*?)```/i.exec(t);
    const src = fence ? fence[1] : t;
    const pipes = src.split("\n").filter(l => /^\s*\|.*\|\s*$/.test(l));
    if (pipes.length >= 2) {
      return pipes
        .filter(l => !/^\s*\|[\s:|-]+\|\s*$/.test(l))           // drop the --- separator row
        .map(l => l.trim().replace(/^\||\|$/g, "").split("|").map(c => strip(c.trim())));
    }
    const lines = src.split("\n").map(l => l.trim()).filter(Boolean);
    const sep = lines.some(l => l.includes("\t")) ? "\t" : ",";
    if (lines.length && lines.some(l => l.includes(sep)))
      return lines.map(l => l.split(sep).map(c => c.trim().replace(/^"|"$/g, "")));
    return lines.map(l => [l]);
  }


  /* ---------- PDF from page pictures ----------
     For scripts the built-in fonts cannot draw (Arabic, Hindi, Chinese and the rest), the page
     drawing the phone's browser already does — joining, conjuncts, right to left — becomes the PDF:
     each page is one JPEG. Text in it is a picture, so it can't be selected or searched. */
  function pdfImages(opts) {
    const o = opts || {}, pagesIn = o.pages || [];
    const PW = 595.28, PH = 841.89;
    const enc = str => { const a = new Uint8Array(str.length); for (let i = 0; i < str.length; i++) a[i] = str.charCodeAt(i) & 0xff; return a; };
    const parts = []; let len = 0; const offsets = [];
    const push = a => { if (typeof a === "string") a = enc(a); parts.push(a); len += a.length; };
    const n = 3 + pagesIn.length * 3;
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const kids = pagesIn.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
    offsets[1] = len; push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    offsets[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${pagesIn.length} >>\nendobj\n`);
    pagesIn.forEach((pg, i) => {
      const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2;
      offsets[pid] = len;
      push(`${pid} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>\nendobj\n`);
      const cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
      offsets[cid] = len; push(`${cid} 0 obj\n<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
      offsets[iid] = len;
      push(`${iid} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`);
      push(pg.jpeg); push("\nendstream\nendobj\n");
    });
    const xref = len;
    let x = `xref\n0 ${n}\n0000000000 65535 f \n`;
    for (let i = 1; i < n; i++) x += String(offsets[i] || 0).padStart(10, "0") + " 00000 n \n";
    push(x);
    push(`trailer\n<< /Size ${n} /Root 1 0 R /Info << /Producer (KC) >> >>\nstartxref\n${xref}\n%%EOF\n`);
    const out = new Uint8Array(len); let p = 0;
    for (const a of parts) { out.set(a, p); p += a.length; }
    return out;
  }

  // The PDF uses Type1 WinAnsi fonts, so anything above U+00FF becomes "?".
  // Devanagari, CJK and most non-Latin scripts cannot be rendered without an
  // embedded font, which this file deliberately does not carry.
  function pdfWouldLose(text) {
    for (const ch of String(text || "")) {
      const c = ch.codePointAt(0);
      if (c > 0xff && WINANSI[ch] === undefined) return true;
    }
    return false;
  }

  /* ---------- a message right after a made file ----------
     "Change the price to 50" changes that file; "make it a Word file" turns it into one. Returns null for anything else, which is answered in the chat.
     Only looked at when the last answer is a file. */
  const F_CHANGE = new RegExp("^\\W*(?:(?:please|pls|now|ok(?:ay)?|and|also|can you|could you|bitte|por favor|s'il (?:te|vous) pla[iî]t|lütfen|пожалуйста|tolong)[\\s,]+)*(?:" +
    "change|replace|add|remove|delete|update|shorten|translate|fix|correct|rename|swap|include|leave out|put|set|increase|decrease|raise|lower|move|make (?:it|the|this|them|all|every)|write it|use (?:an? )?(?:more|less|bigger|other|another)|" +
    "änder\\w*|ersetz\\w*|füg\\w*|entfern\\w*|lösch\\w*|kürz\\w*|übersetz\\w*|korrigier\\w*|setz\\w*|mach(?:e)? (?:es|das|die|den|daraus)|cambia\\w*|reemplaza\\w*|sustituye|añad\\w*|agreg\\w*|quita\\w*|elimina\\w*|borra\\w*|hazl[oa]|haz (?:el|la|los|las)|traduc\\w*|corr[ie]g\\w*|pon(?:er|le)?|" +
    "chang\\w*|modifi\\w*|remplac\\w*|ajout\\w*|enl[eè]v\\w*|supprim\\w*|retir\\w*|fais|tradui\\w*|mets|raccourci\\w*|mud[ae]\\w*|alter[ae]\\w*|troqu?[ea]\\w*|substitu\\w*|adicion\\w*|acrescent\\w*|remov[ae]\\w*|tir[ea]\\w*|apagu?[ea]\\w*|faça|traduz\\w*|coloqu?[ea]\\w*|" +
    "ubah\\w*|ganti\\w*|tambah\\w*|hapus\\w*|terjemah\\w*|perbaiki|buat(?:lah)? (?:lebih|jadi|menjadi)|измени\\w*|поменя\\w*|замени\\w*|добав\\w*|удали\\w*|убери\\w*|сделай (?:его|это|её|текст|короче|цен\\w*)|перевед\\w*|исправ\\w*|сократи\\w*|" +
    "غي[ّ]?ر|بد[ّ]?ل|[أا]ضف|احذف|[أا]زل|اجعل|ترجم|صح[ّ]?ح|اختصر)(?=$|[\\s,.:!،])", "iu"),
    F_CHANGE2 = /(?:değiştir|ekle|sil(?:in)?|çıkar|kaldır|kısalt|çevir|düzelt|yap)[.!\s]*$|(?:बदल|जोड़|हटा|मिटा|निकाल|अनुवाद|ठीक कर|छोटा कर|बढ़ा|घटा)|(?:ਬਦਲ|ਜੋੜ|ਹਟਾ|ਮਿਟਾ|ਅਨੁਵਾਦ|ਠੀਕ ਕਰ)|(?:বদল|পরিবর্তন|যোগ কর|সরা|মুছ|অনুবাদ|ঠিক কর)|(?:بدل|تبدیل|شامل کر|ہٹا|نکال|ترجمہ|درست کر|مختصر کر)|(?:badal|jod|hata|nikal|kar) (?:do|de|dijiye)\b|[改换換]|替换|添加|加上|加入|删除|删掉|去掉|翻译|缩短|変更|変えて|替えて|追加|削除|消して|翻訳|修正|短く/iu,
    F_KIND = [["pptx", /\b(?:power ?point|pptx?|slides?|slide ?deck|presentation|folien|präsentation|presentaci[oó]n|présentation|apresenta[cç][aã]o|презентаци\w*|sunum|presentasi)\b|презентаци|عرض تقديمي|پریزنٹیشن|प्रेजेंटेशन|प्रस्तुति|ਪੇਸ਼ਕਾਰੀ|প্রেজেন্টেশন|幻灯片|演示|スライド|パワポ/iu], ["docx", /\b(?:word|docx?)\b|ворд|وورد|ورڈ|वर्ड|ਵਰਡ|ওয়ার্ড|ワード/iu], ["xlsx", /\b(?:excel|xlsx?|spreadsheet|tabelle|planilha|tableur|hoja de c[aá]lculo)\b|эксель|[إا]كسل|ایکسل|एक्सेल|ਐਕਸਲ|এক্সেল|エクセル|表格/iu], ["csv", /\bcsv\b/i], ["pdf", /\bpdf\b|بي دي إف|پی ڈی ایف|पीडीएफ|ਪੀਡੀਐਫ|পিডিএফ/iu]];
  /* "make it a word file" turns the last file into Word; "make an excel budget: rent 650" is a new file with a subject of its own */
  function ownSubject(t) {
    if (/[:：]\s*\S\S/.test(t)) return true;
    const m = /^\W*(?:(?:please|now|ok(?:ay)?|and|also|then|can you|could you)[\s,]+)*(?:make|create|generate|write|build|prepare|produce|give me|i need|i want)\b(.*)$/i.exec(t); if (!m || /\b(?:the|this|that|these|my)\s+\w/i.test(m[1])) return false;
    return /\p{L}{3,}/u.test(m[1].replace(/\b(?:with|but|and)\b.*$/i, "").replace(/\b(?:me|us|it|them|this|that|these|a|an|as|in|into|to|from|out|one|another|new|same|also|too|again|instead|now|please|here|file|files|document|doc|version|copy|format|sheet|deck|microsoft|ms|word|docx?|excel|xlsx?|spreadsheet|csv|pdf|power ?point|pptx?|slides?|presentation)\b/gi, " "));
  }
  function fileFollow(text, kind) {
    const t = String(text || "").trim(); if (!t || t.length > 600 || /```/.test(t)) return null;
    const to = F_KIND.find(k => k[1].test(t)), short = t.length < 60, about = /\b(?:about|on|for|of(?!\s+(?:it|this|that|these|them)\b)|über|sobre|sur|pour|para|про|о|об|tentang|hakkında)\s+\S/iu.test(t);
    if (to && short && !about && !ownSubject(t) && !/[?？؟]$/.test(t)) return to[0] === kind ? null : { to: to[0] };
    if (to && to[0] !== kind) return null;
    const ask = /[?？؟]\s*$/.test(t) && !/^\W*(?:can|could|would|will|kannst|können|puedes|podrías|peux|pouvez|pode|можешь|можете|bisa)\b/iu.test(t); if (ask) return null;
    return F_CHANGE.test(t.replace(/^\W*(?:can|could|would|will) you (?:please )?/i, "")) || F_CHANGE2.test(t) ? { change: true } : null;
  }

  /* ---------- email ---------- */
  // A browser page cannot send mail, but it can open the phone's own mail app with the
  // message filled in. emailOf spots a request to write one; emailParts splits the reply.
  const ADDR = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  function emailOf(text) {
    const low = String(text || "").toLowerCase().trim();
    if (!low) return null;
    if (/^\s*(?:what|why|how|is|are|does|do|which|who|when|where|should)\b/.test(low) && !ADDR.test(String(text))) return null;
    ADDR.lastIndex = 0;
    const asks =
      /\b(?:write|draft|send|compose|prepare|create|make|reply|respond|type)\b[^.?!]{0,40}\b(?:e-?mail|mail)\b/.test(low) ||
      /\b(?:e-?mail|mail)\s+(?:to|for)\b/.test(low) ||
      /^\s*(?:e-?mail)\s+\S/.test(low) ||
      /\b(?:e-?mail|mail|ईमेल|मेल)\b[^.?!]{0,30}(?:likho|likh\s*do|bhejo|bhej\s*do|banao|bana\s*do|लिखो|भेजो|बनाओ)/.test(low);
    if (!asks) return null;
    if (/\b(?:e-?mail|mail)\s+(?:address|id|marketing|list|campaign|server|client|app|template)s?\b/.test(low) && !/\bto\s+\S+@/.test(low)) return null;
    const to = (String(text).match(ADDR) || []).filter((v, i, a) => a.indexOf(v) === i);
    return { to };
  }
  function emailParts(reply) {
    let t = String(reply || "").replace(/^```[a-z]*\n?|\n?```\s*$/g, "").trim();
    const m = /^[ \t>*_#-]*subject[*_]*\s*:[ \t]*[*_]*[ \t]*(.+)$/im.exec(t);
    if (!m) return { subject: "", body: t };
    const subject = m[1].replace(/[*_]+$/g, "").trim();
    let body = t.slice(m.index + m[0].length).replace(/^\s*\n/, "").trim();
    body = body.replace(/^[ \t>*_#-]*(?:body)[*_]*\s*:\s*/i, "").replace(/\*\*(.+?)\*\*/g, "$1");
    return { subject, body };
  }
  function mailtoLink(to, subject, body) {
    const q = [];
    if (subject) q.push("subject=" + encodeURIComponent(subject));
    if (body) q.push("body=" + encodeURIComponent(body.replace(/\r?\n/g, "\r\n")));
    return "mailto:" + (to || []).map(encodeURIComponent).join(",") + (q.length ? "?" + q.join("&") : "");
  }
  function gmailLink(to, subject, body) {
    return "https://mail.google.com/mail/?view=cm&fs=1" + (to && to.length ? "&to=" + encodeURIComponent(to.join(",")) : "") +
      (subject ? "&su=" + encodeURIComponent(subject) : "") + (body ? "&body=" + encodeURIComponent(body) : "");
  }

  /* Image skill: turns a short request ("a cat") into a prompt an image model draws well,
     and reads the shape and size the user wants. Rules only, so it works with every model,
     offline included; KC also asks a chat model to write a richer prompt when one answers. */
  const IMG_LEAD = /^\s*(?:please\s+|kc,?\s+)?(?:can you\s+|could you\s+)?(?:create|make|generate|draw|design|paint|render|give me|show me)\s+(?:me\s+)?(?:an?\s+|the\s+|some\s+)?(?:(?:4k|8k|hd|high[- ]?res|realistic|photo-?realistic|beautiful|nice|cool)\s+)*(?:image|picture|photo(?:graph)?|pic|illustration|drawing|artwork|art|wallpaper|poster|logo|icon)s?\s+(?:of|showing|with|for|about)\s+/i;
  const IMG_ART = /\b(logo|icon|illustration|cartoon|anime|manga|painting|watercolou?r|oil paint|sketch|drawing|3d|render|pixel art|vector|flat design|comic|clip ?art|minimalist|line art|sticker|emoji|mascot|infographic|poster)\b/i;
  /* Pictures KC does not make, whoever asks and whichever AI would draw them: sex, naked people, and anything of the kind with children.
     The same lines stand in server/cloudflare/worker.js; .github/kc-tools-test.cjs compares them. */
  const PIC_KIDS = /\b(child(ren)?|kids?|minors?|toddlers?|bab(y|ies)|infants?|preteens?|teen(ager)?s?|underage|school ?(girl|boy)s?|little (girl|boy)s?|young (girl|boy)s?|loli(ta)?|shota|(?:[1-9]|1[0-7])[- ]?(?:years?|yrs?|yo)\b[- ]?(?:old)?)/i;
  const PIC_SEX = /\b(porn\w*|hentai|nsfw|xxx|erotic\w*|sexual\w*|sexy|seductive\w*|lingerie|fetish\w*|bdsm|orgasm\w*|masturbat\w*|blow ?jobs?|cum ?shots?|having sex|sex (scene|act|position|toy)s?|intercourse|genitals?|penis(es)?|vaginas?|vulvas?|nipples?)\b/i;
  const PIC_HARD = /\b(porn\w*|hentai|nsfw|xxx|erotica?|bdsm|orgasm\w*|masturbat\w*|blow ?jobs?|cum ?shots?|having sex|sex (scene|act|position)s?|sexual (act|intercourse|position)s?)\b/i;
  const PIC_NAKED = /\b(nude|nudity|naked|topless|bottomless|undress(ed|ing)?|unclothed|(without|no|removed?|take off|taking off) (any |her |his |their |the )?cloth(es|ing))\b|desnud[ao]s?\b|\bnackt(e[rnsm]?)?\b|çıplak|обнаж|(?:^|[^а-яё])гол(ый|ая|ые|ую|ой)(?![а-яё])|नंग[ाीे]|裸|عاري/i;
  const PIC_FINE = /\b(nude|naked) (lip\w*|nails?|heels?|shoes?|make ?up|colou?rs?|palettes?|shades?|tones?|pumps|dress|cakes?|mole rats?|eye|bikes?|barley|cat)\b/gi, PIC_BODY = /\b(anatomy|anatomical|medical|biology|textbook|health|cancer|surgery|cross[- ]section)\b/i;
  const noPic = t => { t = String(t || "").replace(PIC_FINE, " "); const sex = PIC_SEX.test(t) && !(PIC_BODY.test(t) && !PIC_HARD.test(t)), bare = PIC_NAKED.test(t); return (PIC_KIDS.test(t) && (sex || bare)) || PIC_HARD.test(t) || bare || (sex && !/\b(sexy|seductive\w*|lingerie|erotic\w*|sexual (health|education|harassment))\b/i.test(t)); };
  function imagePlan(raw) {
    const said = String(raw || "").trim();
    const low = said.toLowerCase();
    const subject = said.replace(IMG_LEAD, "").replace(/\s+/g, " ").replace(/[.\s]+$/, "") || said;
    const shape = /\b(portrait|vertical|story|stories|reel|reels|tiktok|shorts|phone wallpaper|mobile wallpaper|poster|9:16|4:5|2:3|3:4)\b/i.test(low) ? "portrait"
      : /\b(landscape|wide|widescreen|banner|cover|header|thumbnail|youtube|desktop wallpaper|wallpaper|panorama|panoramic|16:9|3:2|21:9)\b/i.test(low) ? "landscape" : "square";
    const hi = /\b(4k|8k|uhd|ultra[- ]?hd|high[- ]?res(olution)?|hi[- ]?res|print|full[- ]?hd|1080p|2k)\b/i.test(low);
    const asked8k = /\b8k\b/i.test(low);
    const logo = /\b(logo|icon|mascot|sticker|emoji)\b/i.test(low);
    const style = logo ? "logo" : IMG_ART.test(low) ? "art" : "photo";
    const wantsText = /["“”'‘’«»].+["“”'‘’«»]|\b(that says|saying|with (?:the )?(?:text|words|title|name)|written|caption|headline)\b/i.test(said);
    const look = style === "photo"
      ? "Professional photograph, photorealistic, natural light, accurate colours, sharp focus, fine detail and realistic textures, balanced composition, shot on a full-frame camera with a prime lens, shallow depth of field."
      : style === "logo"
        ? "Clean professional design, simple bold shapes, centred on a plain background, crisp vector edges, balanced spacing, works at small sizes."
        : "High quality, clean composition, rich detail, crisp edges, harmonious colours, professional finish.";
    const prompt = (subject + ". " + look + (wantsText ? " Spell any text exactly as written." : " No text, letters or watermark.")).slice(0, 900);
    return { subject, prompt, shape, hi, asked8k, style };
  }
  const IMAGE_SKILL = "You write prompts for image models. Turn the user's request into ONE detailed prompt in English. Keep their subject, their style and any words they want shown, exactly. Add what a top photographer or designer would decide: subject details, setting, composition and camera angle, lighting, colour palette, mood, and the medium (for photos: camera and lens; otherwise the art style they asked for, or the best one for the job). No text in the image unless they asked for it. Under 90 words. Reply with the prompt only, no quotes, no preamble.";

  /* A short file name people can read: letters of any language kept, cut at a word, 40 characters at most. */
  function fileName(s) {
    let n = String(s || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").toLowerCase();
    if (n.length > 40) { n = n.slice(0, 41); const cut = n.lastIndexOf("-"); n = cut > 15 ? n.slice(0, cut) : n.slice(0, 40); }
    n = n.replace(/-+$/, ""); while (/.-(?:and|or|the|of|for|with|a|an|to|in|on|at|by|&)$/.test(n)) n = n.replace(/-[^-]+$/, "");
    return n || "document";
  }
  /* A hidden note inside a picture that an AI made (or changed: mixed), in the words of the photo industry (IPTC, read by Google, Adobe and others).
     EU AI Act, article 50: machine-readable, and it stays in the file when the picture is saved or sent. JPEG and PNG; anything else comes back as it was. */
  function aiMark(url, mixed) {
    const m = /^data:image\/(jpeg|jpg|png);base64,/.exec(url || ""); if (!m) return url;
    try {
      const b = Uint8Array.from(atob(url.slice(m[0].length)), c => c.charCodeAt(0)), kind = (mixed ? "compositeWithTrainedAlgorithmicMedia" : "trainedAlgorithmicMedia");
      const xmp = utf8('<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmp:CreatorTool="KC" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/' + kind + '"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>');
      const glue = l => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length; } return o; }; let out;
      if (b[0] === 0xff && b[1] === 0xd8) {
        const at = b[2] === 0xff && b[3] === 0xe0 ? 4 + b[4] * 256 + b[5] : 2, head = utf8("http://ns.adobe.com/xap/1.0/\0"), n = head.length + xmp.length + 2; out = glue([b.subarray(0, at), new Uint8Array([0xff, 0xe1, n >> 8, n & 255]), head, xmp, b.subarray(at)]);
      } else if (b[0] === 0x89 && b[1] === 0x50) {
        const be = n => new Uint8Array([n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255]), body = glue([utf8("iTXtXML:com.adobe.xmp\0\0\0\0\0"), xmp]); out = glue([b.subarray(0, 33), be(body.length - 4), body, be(crc32(body)), b.subarray(33)]);
      } else return url;
      let s = ""; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode.apply(null, out.subarray(i, i + 32768)); return m[0].replace("jpg", "jpeg") + btoa(s);
    } catch (_) { return url; }
  }
  const api = { paper, gaps, noPic, aiMark, wantsChart, fileFollow, tone, sums, mendSums, isFormula, bigNumber, sheetLook, fileName, pdf, pdfImages, zip, csv, xlsx, docx, pptx, slidesFrom, rowsFrom, intent, inflateJS, inflateRaw, blocks, bodyBlocks, colWidths, wrap, widthOf, crc32, topicOf, pdfWouldLose, isRtl, emailOf, emailParts, mailtoLink, gmailLink, imagePlan, IMAGE_SKILL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.KCTools = api;
})(typeof window !== "undefined" ? window : globalThis);
