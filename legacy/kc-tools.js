(function(root) {
  "use strict";
  const WINANSI = { "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"', "\u2013": "-", "\u2014": "--", "\u2026": "...", "\xA0": " ", "\u2022": "-", "\u20B9": "Rs." };
  function toWinAnsi(s) {
    let out = "";
    for (const ch of String(s)) {
      const m = WINANSI[ch];
      if (m !== void 0) {
        out += m;
        continue;
      }
      const c = ch.codePointAt(0);
      out += c <= 255 ? ch : "?";
    }
    return out;
  }
  const pdfEscape = (s) => toWinAnsi(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
  function widthOf(str, size, bold) {
    const t = bold ? BOLD : W;
    let w = 0;
    for (const ch of toWinAnsi(str)) {
      const c = ch.charCodeAt(0);
      w += c >= 32 && c <= 126 ? t[c - 32] : bold ? 556 : 556;
    }
    return w * size / 1e3;
  }
  function wrap(text, size, bold, maxW) {
    const lines = [];
    for (const para of String(text).split("\n")) {
      if (!para.trim()) {
        lines.push("");
        continue;
      }
      let line = "";
      for (const word of para.split(/\s+/)) {
        const next = line ? line + " " + word : word;
        if (widthOf(next, size, bold) <= maxW) {
          line = next;
          continue;
        }
        if (line) lines.push(line);
        if (widthOf(word, size, bold) > maxW) {
          let chunk = "";
          for (const ch of word) {
            if (widthOf(chunk + ch, size, bold) > maxW) {
              lines.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          line = chunk;
        } else line = word;
      }
      lines.push(line);
    }
    return lines;
  }
  function blocks(md) {
    const out = [];
    let inCode = false, code = [], tbl = [];
    const endTable = () => {
      if (!tbl.length) return;
      const cells = tbl.map((l) => l.trim().slice(1, -1).replace(/\\\|/g, "").split("|").map((c) => c.trim()));
      tbl = [];
      const isSep = (r) => r.every((c) => /^:?-+:?$/.test(c));
      const sep = cells.findIndex(isSep), align = sep >= 0 ? cells[sep].map((c) => /^:-+:$/.test(c) ? "center" : /-:$/.test(c) ? "right" : "") : [];
      const rows = cells.filter((r) => !isSep(r)).map((r) => r.map((c) => strip(c.replace(/\u0001/g, "|").replace(/<br\s*\/?>/gi, " "))));
      if (!rows.length) return;
      const n = Math.max(...rows.map((r) => r.length));
      rows.forEach((r) => {
        while (r.length < n) r.push("");
      });
      const s = rows.map((r) => r.filter(Boolean).join("  ")).join("\n");
      if (rows.length < 2 || n < 2) {
        for (const l of s.split("\n")) if (l) out.push({ t: "p", s: l });
        return;
      }
      out.push({ t: "table", s, rows, head: sep === 1, align });
    };
    for (const raw of String(md).replace(/\r/g, "").split("\n")) {
      const line = raw.replace(/\t/g, "    ");
      if (!inCode && /^\s*\|.*\|\s*$/.test(line)) {
        tbl.push(line);
        continue;
      }
      endTable();
      if (/^\s*```/.test(line)) {
        if (inCode) {
          out.push({ t: "code", s: code.join("\n") });
          code = [];
          inCode = false;
        } else inCode = true;
        continue;
      }
      if (inCode) {
        code.push(line);
        continue;
      }
      const h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) {
        out.push({ t: "h" + h[1].length, s: strip(h[2]) });
        continue;
      }
      const b = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (b) {
        out.push({ t: "li", s: strip(b[1]) });
        continue;
      }
      const n = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
      if (n) {
        out.push({ t: "li", s: strip(n[2]), n: n[1] });
        continue;
      }
      if (!line.trim()) {
        out.push({ t: "gap" });
        continue;
      }
      out.push({ t: "p", s: strip(line) });
    }
    endTable();
    if (inCode && code.length) out.push({ t: "code", s: code.join("\n") });
    return out;
  }
  function bodyBlocks(title, text) {
    const bl = blocks(text || ""), i = bl.findIndex((b) => b.t !== "gap");
    if (title && i >= 0 && bl[i].t === "h1" && bl[i].s === strip(title)) return bl.slice(i + 1);
    return bl;
  }
  function colWidths(rows, maxW, measure, pad) {
    const n = rows[0].length, min = [], nat = [];
    for (let c = 0; c < n; c++) {
      min[c] = nat[c] = 12;
      rows.forEach((r, i) => {
        nat[c] = Math.max(nat[c], measure(r[c], i === 0));
        for (const w of r[c].split(/\s+/)) min[c] = Math.max(min[c], measure(w, i === 0));
      });
      min[c] += pad * 2;
      nat[c] += pad * 2;
    }
    const sum = (a) => a.reduce((x, y) => x + y, 0), sn = sum(nat), sm = sum(min);
    if (sn <= maxW) return nat.map((w) => w * maxW / sn);
    if (sm >= maxW) return min.map((w) => w * maxW / sm);
    return min.map((w, c) => w + (nat[c] - w) * (maxW - sm) / (sn - sm));
  }
  const strip = (s) => String(s).replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/(^|\W)\*([^*]+)\*/g, "$1$2").replace(/`([^`]+)`/g, "$1").trim();
  function pdf(opts) {
    const o = opts || {};
    const title = strip(o.title || "Document");
    const PW = 595.28, PH = 841.89, M = 56;
    const maxW = PW - M * 2;
    const pages = [];
    let cur = [], y = PH - M;
    const newPage = () => {
      if (cur.length) pages.push(cur);
      cur = [];
      y = PH - M;
    };
    function put(text, size, bold, gapBefore, indent, mono) {
      const lead = size * 1.42;
      if (gapBefore && y < PH - M) y -= gapBefore;
      const avail = maxW - (indent || 0);
      for (const ln of wrap(text, size, bold, avail)) {
        if (y - lead < M) {
          newPage();
        }
        y -= lead;
        if (ln) cur.push({ x: M + (indent || 0), y, s: ln, size, bold, mono: !!mono });
      }
    }
    function table(b) {
      const size = 9.5, lead = 13.5, pad = 6, w = colWidths(b.rows, maxW, (t, h) => widthOf(t, size, h && b.head), pad);
      const lay = b.rows.map((r, i) => r.map((c, k) => wrap(c, size, i === 0 && b.head, w[k] - pad * 2)));
      const high = (r) => Math.max(...r.map((c) => c.length)) * lead + 8;
      if (lay.some((r) => high(r) > (PH - M * 2) / 2)) {
        for (const l of b.s.split("\n")) put(l, 10.5, false, 4, 0);
        return;
      }
      const line = (at) => cur.push({ g: `0.82 G 0.6 w ${M} ${at.toFixed(2)} m ${(PW - M).toFixed(2)} ${at.toFixed(2)} l S` });
      const row = (i) => {
        const h = high(lay[i]), bold = i === 0 && b.head;
        let x2 = M;
        if (bold) cur.push({ g: `0.94 g ${M} ${(y - h).toFixed(2)} ${maxW.toFixed(2)} ${h.toFixed(2)} re f 0 g` });
        lay[i].forEach((c, k) => {
          c.forEach((s, l) => {
            if (!s) return;
            const free = w[k] - pad * 2 - widthOf(s, size, bold), a = b.align[k];
            cur.push({ x: x2 + pad + (a === "right" ? free : a === "center" ? free / 2 : 0), y: y - 4 - lead * (l + 1) + 3.6, s, size, bold, mono: false });
          });
          x2 += w[k];
        });
        y -= h;
        line(y);
      };
      if (y < PH - M) y -= 8;
      if (y - high(lay[0]) - (lay[1] ? high(lay[1]) : 0) < M) newPage();
      line(y);
      lay.forEach((r, i) => {
        if (y - high(r) < M) {
          newPage();
          line(y);
          if (b.head) row(0);
        }
        row(i);
      });
      y -= 8;
    }
    put(title, 20, true, 0, 0);
    y -= 6;
    if (o.subtitle) put(o.subtitle, 10, false, 2, 0);
    y -= 10;
    for (const b of bodyBlocks(title, o.text)) {
      if (b.t === "gap") {
        y -= 5;
        continue;
      }
      if (b.t === "table") {
        table(b);
        continue;
      }
      if (b.t === "h1") put(b.s, 17, true, 14, 0);
      else if (b.t === "h2") put(b.s, 14, true, 12, 0);
      else if (b.t === "h3") put(b.s, 12, true, 10, 0);
      else if (b.t === "h4") put(b.s, 11, true, 8, 0);
      else if (b.t === "li") put((b.n ? b.n + ". " : "- ") + b.s, 10.5, false, 2, 14);
      else if (b.t === "code") put(b.s, 9, false, 6, 14, true);
      else put(b.s, 10.5, false, 4, 0);
    }
    newPage();
    if (!pages.length) pages.push([]);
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
      objs[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] /Resources << /Font << /F1 ${FONT} 0 R /F2 ${FONTB} 0 R /F3 ${FONTM} 0 R >> >> /Contents ${cid} 0 R >>`;
      let s = items.filter((it) => it.g).map((it) => it.g + "\n").join("") + "BT\n";
      let lastFont = "", lastSize = 0;
      for (const it of items) {
        if (it.g) continue;
        const f = it.mono ? "/F3" : it.bold ? "/F2" : "/F1";
        if (f !== lastFont || it.size !== lastSize) {
          s += `${f} ${it.size} Tf
`;
          lastFont = f;
          lastSize = it.size;
        }
        s += `1 0 0 1 ${it.x.toFixed(2)} ${it.y.toFixed(2)} Tm (${pdfEscape(it.s)}) Tj
`;
      }
      s += "ET";
      objs[cid] = { stream: s };
    });
    const enc = (str) => {
      const a = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) a[i] = str.charCodeAt(i) & 255;
      return a;
    };
    const parts = [];
    let len = 0;
    const push = (str) => {
      const a = enc(str);
      parts.push(a);
      len += a.length;
      return a.length;
    };
    const offsets = [];
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    for (let i = 1; i < objs.length; i++) {
      if (!objs[i]) continue;
      offsets[i] = len;
      if (typeof objs[i] === "object" && objs[i].stream !== void 0) {
        const body = objs[i].stream;
        push(`${i} 0 obj
<< /Length ${enc(body).length} >>
stream
${body}
endstream
endobj
`);
      } else push(`${i} 0 obj
${objs[i]}
endobj
`);
    }
    const xref = len;
    const n = objs.length;
    let x = `xref
0 ${n}
0000000000 65535 f 
`;
    for (let i = 1; i < n; i++) x += String(offsets[i] || 0).padStart(10, "0") + " 00000 n \n";
    push(x);
    push(`trailer
<< /Size ${n} /Root 1 0 R /Info << /Title (${pdfEscape(title)}) /Producer (KC) >> >>
startxref
${xref}
%%EOF
`);
    const out = new Uint8Array(len);
    let p = 0;
    for (const a of parts) {
      out.set(a, p);
      p += a.length;
    }
    return out;
  }
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();
  function crc32(buf) {
    let c = 4294967295;
    for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  const utf8 = (s) => new TextEncoder().encode(s);
  function inflateJS(d, max) {
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    const bad = () => new Error("not a valid file (damaged or not really this format)");
    let out = new Uint8Array(Math.max(1024, d.length * 4)), n = 0, pos = 0, bit = 0, have = 0;
    const room = (k) => {
      if (n + k > max) throw new Error("This file is too big to open.");
      if (n + k > out.length) {
        const o = new Uint8Array(Math.max(n + k, out.length * 2));
        o.set(out);
        out = o;
      }
    };
    const bits = (k) => {
      while (have < k) {
        if (pos >= d.length) throw bad();
        bit |= d[pos++] << have;
        have += 8;
      }
      const v = bit & (1 << k) - 1;
      bit >>>= k;
      have -= k;
      return v;
    };
    const tree = (lens) => {
      const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(lens.length);
      lens.forEach((l) => count[l]++);
      count[0] = 0;
      for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
      lens.forEach((l, i) => {
        if (l) sym[offs[l]++] = i;
      });
      return { count, sym };
    };
    const read = (t) => {
      let code = 0, first = 0, idx = 0;
      for (let l = 1; l < 16; l++) {
        code |= bits(1);
        const c = t.count[l];
        if (code - first < c) return t.sym[idx + code - first];
        idx += c;
        first = first + c << 1;
        code <<= 1;
      }
      throw bad();
    };
    const fl = [], fd = new Array(30).fill(5);
    for (let i = 0; i < 288; i++) fl.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
    const FL = tree(fl), FD = tree(fd), ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    for (let last = 0; !last; ) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        bit = have = 0;
        const len = d[pos] | d[pos + 1] << 8, inv = d[pos + 2] | d[pos + 3] << 8;
        pos += 4;
        if ((len ^ inv) !== 65535 || pos + len > d.length) throw bad();
        room(len);
        out.set(d.subarray(pos, pos + len), n);
        n += len;
        pos += len;
        continue;
      }
      if (type === 3) throw bad();
      let lt = FL, dt = FD;
      if (type === 2) {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), lens = [];
        for (let i = 0; i < nc; i++) cl[ORD[i]] = bits(3);
        const ct = tree(cl);
        while (lens.length < nl + nd) {
          const s = read(ct);
          if (s < 16) {
            lens.push(s);
            continue;
          }
          if (s === 16 && !lens.length) throw bad();
          const v = s === 16 ? lens[lens.length - 1] : 0;
          for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r > 0; r--) lens.push(v);
        }
        if (lens.length > nl + nd) throw bad();
        lt = tree(lens.slice(0, nl));
        dt = tree(lens.slice(nl));
      }
      for (let s; (s = read(lt)) !== 256; ) {
        if (s < 256) {
          room(1);
          out[n++] = s;
          continue;
        }
        s -= 257;
        if (s > 28) throw bad();
        const len = LB[s] + bits(LX[s]), q = read(dt);
        if (q > 29) throw bad();
        const back = DB[q] + bits(DX[q]);
        if (back > n) throw bad();
        room(len);
        for (let i = 0; i < len; i++, n++) out[n] = out[n - back];
      }
    }
    return out.subarray(0, n);
  }
  async function inflateRaw(d, max) {
    let native = null;
    try {
      native = new DecompressionStream("deflate-raw");
    } catch (_) {
    }
    if (native) return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(native)).arrayBuffer());
    return inflateJS(d, max || 2e8);
  }
  function zip(files) {
    const list = (files || []).map((f) => ({
      name: String(f.name || "file").replace(/^\/+/, ""),
      data: typeof f.data === "string" ? utf8(f.data) : new Uint8Array(f.data || [])
    }));
    const chunks = [], central = [];
    let offset = 0;
    const u16 = (v) => [v & 255, v >>> 8 & 255];
    const u32 = (v) => [v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255];
    for (const f of list) {
      const nm = utf8(f.name), crc = crc32(f.data), sz = f.data.length;
      const local = new Uint8Array([
        ...u32(67324752),
        ...u16(20),
        ...u16(2048),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(crc),
        ...u32(sz),
        ...u32(sz),
        ...u16(nm.length),
        ...u16(0)
      ]);
      chunks.push(local, nm, f.data);
      central.push(
        new Uint8Array([
          ...u32(33639248),
          ...u16(20),
          ...u16(20),
          ...u16(2048),
          ...u16(0),
          ...u16(0),
          ...u16(0),
          ...u32(crc),
          ...u32(sz),
          ...u32(sz),
          ...u16(nm.length),
          ...u16(0),
          ...u16(0),
          ...u16(0),
          ...u16(0),
          ...u32(0),
          ...u32(offset)
        ]),
        nm
      );
      offset += local.length + nm.length + sz;
    }
    const cdStart = offset;
    let cdLen = 0;
    for (const c of central) cdLen += c.length;
    const end = new Uint8Array([...u32(101010256), ...u16(0), ...u16(0), ...u16(list.length), ...u16(list.length), ...u32(cdLen), ...u32(cdStart), ...u16(0)]);
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total + cdLen + end.length);
    let p = 0;
    for (const c of chunks) {
      out.set(c, p);
      p += c.length;
    }
    for (const c of central) {
      out.set(c, p);
      p += c.length;
    }
    out.set(end, p);
    return out;
  }
  const MAKE = "(?:make|create|generate|produce|build|write|draw|design|give me|send me|export|save|turn this into|turn it into|convert this to|convert it to|i want|i need)";
  const IMAGE_NOUN = "(?:image|picture|photo|illustration|logo|icon|artwork|drawing|poster|wallpaper|avatar|banner|graphic|render)";
  const EDIT_VERB = "(?:change|replace|remove|edit|swap|erase|cut out|blur|retouch|fix|clean up|improve|enhance|crop|resize|recolou?r|add|design|redesign)";
  const PIC_OBJ = "(?:background|backdrop|image|picture|photo|photograph|pic|shot|portrait|selfie|headshot|logo)(?!\\s*(?:path|url|src|link|tag|name|field|column|size|format|picker|gallery|upload))";
  const REF = /\b(?:this|that|these|those|my|your|our|the|an?)\s+(?:\w+\s+){0,2}?(?:pdf|csv|xlsx|excel|spread ?sheet|docx|word|document|file|attachment)\b\s*(?:has|have|is|are|says|contains|shows|looks|seems|won'?t|does)?/;
  const USES_EXISTING = /\b(?:summari[sz]e|summary of|translate|read|open|parse|extract|explain|review|check|analy[sz]e|fix|correct|debug|edit|update|convert)\b/;
  const TAIL = "(?:\\s+(?:file|files|sheet|doc|document|version|copy|format|(?:price\\s+)?list|report|menu|invoice|brochure|flyer|guide|plan|summary|letter|presentation|deck|table|tracker|catalog(?:ue)?|handout|notes))?";
  const AFTER = "(?=\\s*(?:$|[.,;:!?]|of\\b|about\\b|for\\b|with\\b|from\\b|on\\b|containing\\b|listing\\b|showing\\b|summari[sz]ing\\b|that\\b|which\\b|please\\b|using\\b|based\\b))";
  const LEAD = "(?:me\\s+|us\\s+)?(?:a|an|the|one|some)?\\s*(?:\\w+\\s+){0,2}?";
  const objectOf = (low, noun) => new RegExp(`\\b${MAKE}\\s+${LEAD}${noun}\\b${TAIL}${AFTER}`).test(low) || new RegExp(`\\b(?:export|save|download|output)\\s+(?:this|it|that)?\\s*(?:as|to|in)\\s+${LEAD}${noun}\\b${TAIL}`).test(low) || new RegExp(`\\bconvert\\s+(?:this|it|that)\\s+(?:in)?to\\s+${LEAD}${noun}\\b`).test(low);
  const SLASH = {
    pdf: "pdf",
    xlsx: "xlsx",
    excel: "xlsx",
    sheet: "xlsx",
    csv: "csv",
    docx: "docx",
    word: "docx",
    doc: "docx",
    zip: "zip",
    slides: "pptx",
    slide: "pptx",
    pptx: "pptx",
    ppt: "pptx",
    deck: "pptx",
    presentation: "pptx",
    image: "image",
    img: "image",
    pic: "image",
    draw: "image",
    chat: "chat"
  };
  const HI_MAKE = /(?:banao|bana\s*do|bana\s*de|banado|chahiye|chaahiye|बनाओ|बना\s*दो|बना\s*दे|चाहिए|बनाइए)/;
  const HI_NOUN = [
    [/(?:वीडियो|\bvideo\b|\breel\b)/, "video"],
    [/(?:स्लाइड|प्रेजेंटेशन|प्रेज़ेंटेशन|प्रस्तुति|\bppt\b|\bpptx\b|\bslides?\b|\bpresentation\b)/, "pptx"],
    [/(?:पीडीएफ|\bpdf\b)/, "pdf"],
    [/(?:एक्सेल|स्प्रेडशीट|\bexcel\b|\bxlsx\b)/, "xlsx"],
    [/(?:\bcsv\b|सीएसवी)/, "csv"],
    [/(?:वर्ड|\bdocx\b|\bword\b)/, "docx"],
    [/(?:तस्वीर|इमेज|चित्र|फोटो|\bimage\b|\bphoto\b)/, "image"]
  ];
  const W_ = (w) => `(?:^|[\\s,.!?\xA1\xBF"'(\xAB:;])(?:${w})(?=$|[\\s,.!?:;"')\xBB])`;
  const ML_MAKE = new RegExp([
    // Spanish, Portuguese, French, Indonesian, Turkish (Latin script, whole words)
    W_("haz|hazme|h\xE1zmelo|crea|cr\xE9ame|creame|genera|gen\xE9rame|prepara|prep\xE1rame|dibuja|dib\xFAjame|quiero|necesito|faz|fa\xE7a|faca|faz-me|crie|cria|gere|gera|prepare|desenhe|desenha|quero|preciso|fais|fais-moi|cr\xE9e|cr\xE9e-moi|cree|cr\xE9er|g\xE9n\xE8re|genere|pr\xE9pare|prepare-moi|dessine|dessine-moi|je veux|buat|buatkan|bikin|bikinin|bikinkan|siapkan|gambarkan|tolong buat|saya mau|aku mau|yap|yapar m\u0131s\u0131n|olu\u015Ftur|olustur|haz\u0131rla|hazirla|\xE7iz|ciz|\xFCret|uret|istiyorum"),
    // German
    W_("erstelle|erstell|mach|mache|generiere|zeichne|entwirf|gestalte|ich brauche|ich m\xF6chte|ich will|bitte erstellen"),
    // Russian
    "(?:\u0441\u0434\u0435\u043B\u0430\u0439|\u0441\u0434\u0435\u043B\u0430\u0439\u0442\u0435|\u0441\u043E\u0437\u0434\u0430\u0439|\u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435|\u043F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u044C|\u0441\u0433\u0435\u043D\u0435\u0440\u0438\u0440\u0443\u0439|\u043D\u0430\u0440\u0438\u0441\u0443\u0439|\u0441\u0444\u043E\u0440\u043C\u0438\u0440\u0443\u0439|\u0445\u043E\u0447\u0443|\u043D\u0443\u0436\u0435\u043D|\u043D\u0443\u0436\u043D\u0430|\u043D\u0443\u0436\u043D\u043E)",
    // Arabic
    "(?:\u0627\u0639\u0645\u0644|\u0627\u0639\u0645\u0644\u064A|\u0627\u0635\u0646\u0639|\u0623\u0646\u0634\u0626|\u0627\u0646\u0634\u0626|\u0633\u0648\u064A|\u0633\u0648\u0651\u064A|\u062C\u0647\u0632|\u062C\u0647\u0651\u0632|\u062D\u0636\u0631|\u062D\u0636\u0651\u0631|\u0627\u0631\u0633\u0645|\u0648\u0644\u062F|\u0648\u0644\u0651\u062F|\u0623\u0631\u064A\u062F|\u0627\u0631\u064A\u062F|\u0627\u0628\u063A\u0649|\u0623\u0628\u063A\u0649|\u0639\u0627\u064A\u0632|\u0627\u0643\u062A\u0628 \u0644\u064A)",
    // Urdu
    "(?:\u0628\u0646\u0627\u0624|\u0628\u0646\u0627 \u062F\u0648|\u0628\u0646\u0627\u062F\u0648|\u0628\u0646\u0627\u0626\u06CC\u06BA|\u0628\u0646\u0627 \u062F\u06CC\u06BA|\u062A\u06CC\u0627\u0631 \u06A9\u0631\u0648|\u062A\u06CC\u0627\u0631 \u06A9\u0631\u06CC\u06BA|\u0686\u0627\u06C1\u06CC\u06D2|\u0628\u0646\u0627 \u06A9\u0631 \u062F\u0648)",
    // Bengali
    "(?:\u09AC\u09BE\u09A8\u09BE\u0993|\u09AC\u09BE\u09A8\u09BF\u09AF\u09BC\u09C7 \u09A6\u09BE\u0993|\u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09CB|\u09A4\u09C8\u09B0\u09BF \u0995\u09B0|\u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09C1\u09A8|\u09AC\u09BE\u09A8\u09BE\u09A8|\u0986\u0981\u0995\u09CB|\u099A\u09BE\u0987)",
    // Japanese, Punjabi
    "(?:\u4F5C\u3063\u3066|\u3064\u304F\u3063\u3066|\u4F5C\u6210\u3057\u3066|\u4F5C\u6210\u3092|\u751F\u6210\u3057\u3066|\u63CF\u3044\u3066)",
    "(?:\u0A2C\u0A23\u0A3E\u0A13|\u0A2C\u0A23\u0A3E\u0A09|\u0A2C\u0A23\u0A3E \u0A26\u0A3F\u0A13|\u0A2C\u0A23\u0A3E \u0A26\u0A4B|\u0A2C\u0A23\u0A3E \u0A26\u0A47|\u0A24\u0A3F\u0A06\u0A30 \u0A15\u0A30\u0A4B|\u0A1A\u0A3E\u0A39\u0A40\u0A26)",
    // Chinese
    "(?:\u505A\u4E00[\u4E2A\u500B]|\u505A[\u4E2A\u500B]|\u505A\u4E00\u4EFD|\u505A\u6210|[\u5E2E\u5E6B]\u6211\u505A|[\u7ED9\u7D66]\u6211\u505A|\u751F\u6210|\u5236\u4F5C|\u88FD\u4F5C|\u521B\u5EFA|\u5275\u5EFA|\u5EFA\u7ACB\u4E00|[\u753B\u756B]\u4E00[\u5F20\u5F35\u5E45]|[\u753B\u756B][\u4E2A\u500B]|\u6211\u8981|\u6211\u60F3\u8981)"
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
  const ML_LETTER = /(?:carta de presentaci[oó]n|carta de apresenta[cç][aã]o|lettre de motivation|\banschreiben\b|surat lamaran|ön yazı|сопроводительное письмо|رسالة تقديم|कवर लेटर|ਕਵਰ ਲੈਟਰ|کور لیٹر|কভার লেটার|求职信|求職信|送付状)/i;
  const ML_WRITE = /(?:^|\s)(?:escribe|escríbeme|redacta|haz|escreva|escreve|faça|[ée]cris|r[ée]dige|fais|schreib|schreibe|erstelle|tulis|tuliskan|buat|yaz|hazırla|напиши|составь|сделай|اكتب|أنشئ)(?=\s)|(?:लिखो|लिखें|बनाओ|ਲਿਖੋ|ਬਣਾਓ|لکھو|لکھیں|بناؤ|লেখো|লিখুন|বানাও|写一封|写封|写份|寫一封|寫封|寫份|書いて|作って)|\s(?:yaz|hazırla)\s*[.!]?$/i;
  const AS_FILE = /^\s*(?:make|create|generate|produce|build|write|draft|prepare|design)\b[^.?!:\n]{2,90}?\s(?:as|in|into)\s+(?:an?\s+)?(pdf|excel|csv|power ?point|word\s+(?:file|doc|document))\b(?:\s+(?:file|sheet|document|format|workbook))?(?=\s*(?:$|[.,;:!?]|for\b|with\b|please\b))/;
  const NOT_FILE = /\b(?:formulas?|macros?|functions?|vba|scripts?|code|python|app|program|pivot|charts?|graphs?|query|steps|tutorial|how to)\b/;
  const CODE_CTX = /\b(?:html|css|js|javascript|react|vue|svelte|button|header|footer|navbar|div|span|class|classname|style|stylesheet|selector|tailwind|bootstrap|component|element|page|website|site|landing|hero|section)\b/;
  function intent(text, opts) {
    const t = String(text || "").trim();
    const o = opts || {};
    const sl = /^\s*\/([a-z]+)\b\s*([\s\S]*)$/i.exec(t);
    if (sl && SLASH[sl[1].toLowerCase()]) {
      const tool = SLASH[sl[1].toLowerCase()];
      return tool === "chat" ? { tool: "chat" } : { tool, prompt: sl[2].trim(), forced: true };
    }
    const en = typeof window !== "undefined" && window.kcI18n && window.kcI18n.back ? window.kcI18n.back(t) : null;
    if (en && en.trim() !== t) {
      const r = intent(en, o);
      return r.prompt ? Object.assign({}, r, { prompt: t }) : r;
    }
    if (typeof window !== "undefined" && window.kcI18n) for (const [k, tool] of [["Make a PDF: ", "pdf"], ["Create an image of ", "image"]].concat((window.kcLooks ? window.kcLooks.IDEAS : []).map((i) => [i[1], "image"]))) {
      const w = window.kcI18n.t(k).trim();
      if (w !== k.trim() && t.length > w.length && t.startsWith(w)) return { tool, prompt: t };
    }
    const hiLow = t.toLowerCase();
    if (HI_MAKE.test(hiLow)) {
      for (const [re, tool] of HI_NOUN)
        if (re.test(hiLow)) return { tool, prompt: t };
    }
    const ML_ASK = /(?:saber|entender|aprender|conocer|savoir|comprendre|apprendre|знать|понять|узнать|أعرف|اعرف|أفهم|افهم|知道|了解|瞭解|明白|bilmek|öğrenmek|ogrenmek|anlamak|tahu|tau|mengerti|جاننا|سمجھنا|জানতে|বুঝতে|wissen|verstehen|lernen|erfahren|知りたい|教えて|ਜਾਣਨਾ|ਸਮਝਣਾ)/i;
    if (ML_MAKE.test(hiLow) && !ML_ASK.test(hiLow)) {
      for (const [re, tool] of ML_NOUN)
        if (re.test(hiLow) && !(tool === "image" && (o.imageNow || o.hasImage && !/(?:dibuja|desenh|dessine|gambarkan|çiz|ciz|нарисуй|ارسم|আঁকো|画|zeichne|描いて)/i.test(hiLow)))) return { tool, prompt: t };
    }
    if (ML_LETTER.test(hiLow) && ML_WRITE.test(hiLow) && !ML_ASK.test(hiLow)) return { tool: /pdf/.test(hiLow) ? "pdf" : "docx", prompt: t, doc: "cv" };
    const low = t.toLowerCase().replace(/^\s*(?:please|pls|hey|hi|ok|okay|now)[,\s]+/, "").replace(/^\s*(?:can|could|would)\s+you\s+(?:please\s+)?/, "");
    if (!t) return { tool: "chat" };
    const wantsNew = objectOf(low, IMAGE_NOUN);
    const editsPic = !CODE_CTX.test(low) && !wantsNew && (new RegExp(`\\b${EDIT_VERB}\\b(?:\\s+\\w+){0,3}\\s+(?:\\w+\\s+){0,2}?${PIC_OBJ}\\b`).test(low) || new RegExp(`^\\s*${EDIT_VERB}\\s+${PIC_OBJ}\\b`).test(low));
    if (o.hasImage && editsPic) return { tool: "edit-image", reason: "editing an attached picture" };
    if (/^\s*(?:how|what|why|when|where|which|who|explain|describe|tell me about|is|are|does|do|should|can you tell)\b/.test(low) && !new RegExp(`\\b${MAKE}\\b`).test(low))
      return { tool: "chat" };
    if (/^\s*how\s+(?:do|does|can|could|would|should|to)\b/.test(low) || /\b(?:macros?|formulas?|vba)\b.{0,30}\b(?:in|for)\s+excel\b/.test(low)) return { tool: "chat" };
    if (REF.test(low) && USES_EXISTING.test(low) && !objectOf(low, "(?:pdf|xlsx|csv|docx|word\\s+(?:document|doc|file)|excel|spread ?sheet|pptx|power ?point|slides?|presentation)"))
      return { tool: "chat" };
    if (/\b(?:cv|resume|résumé|curriculum vitae|cover letter|biodata)\b/.test(low) && /\b(?:make|create|build|write|redesign|design|upgrade|improve|update|rewrite|redo|fix|polish|format|prepare|generate|draft|modernize|modernise|refresh)\b/.test(low) && !objectOf(low, "(?:\\.?xlsx|excel|spread ?sheet|workbook|\\.?csv)"))
      return { tool: /\bpdf\b/.test(low) ? "pdf" : "docx", prompt: t, doc: "cv" };
    if (objectOf(low, "(?:\\.?xlsx|excel|spread ?sheet|workbook)")) return { tool: "xlsx", prompt: t };
    if (objectOf(low, "(?:\\.?csv)")) return { tool: "csv", prompt: t };
    if (objectOf(low, "(?:\\.?pptx|power ?point|ppt|slides?|slide ?deck|deck|presentation)")) return { tool: "pptx", prompt: t };
    if (objectOf(low, "(?:\\.?docx|word\\s+(?:document|doc|file))")) return { tool: "docx", prompt: t };
    if (objectOf(low, "(?:\\.?pdf)")) return { tool: "pdf", prompt: t };
    const as = !CODE_CTX.test(low) && !NOT_FILE.test(low) && AS_FILE.exec(low);
    if (as) return { tool: { pdf: "pdf", excel: "xlsx", csv: "csv" }[as[1]] || (/^word/.test(as[1]) ? "docx" : "pptx"), prompt: t };
    if (objectOf(low, "(?:\\.?zip|zip file|zip archive|archive)") || /^\s*zip\b/.test(low) && !/\bzip\s*code/.test(low))
      return { tool: "zip", prompt: t };
    if (o.hasImage && !CODE_CTX.test(low) && /^(?:remove|erase|delete|add|put|replace|swap|turn|make|change|recolou?r|colou?r|brighten|darken|blur|sharpen|restore|colori[sz]e)\b/.test(low) && !/\b(?:error|bug|code|text|typo|grammar|spelling|translate|summar|explain|wrong|formula|equation|question|answer|list|table|email|message|notes?|calendar|reminder|memory)\b/.test(low) && !/\bto\s+(?:my|our|the)\s+(?!photo|picture|image|pic|background)/.test(low))
      return { tool: "edit-image", reason: "editing an attached picture" };
    if (objectOf(low, "(?:video|videos|video clip|clip|reel|short film|animation|animated video)") && !/video\s*(?:call|chat|meeting)|\bclip\s*art\b/.test(low)) return { tool: "video", prompt: t };
    if (!o.imageNow && objectOf(low, IMAGE_NOUN)) return { tool: "image", prompt: t };
    if (!o.imageNow && /^(?:draw|illustrate|sketch)\s+(?:me\s+)?(?:a|an|the)?\s*\w/.test(low) && !/\b(?:in|using|with)\s+(?:html|css|js|javascript|react|svg|code)\b/.test(low))
      return { tool: "image", prompt: t };
    return { tool: "chat" };
  }
  function topicOf(text) {
    const orig = String(text || "").trim();
    let t = orig;
    const peels = [
      new RegExp(`^\\s*${MAKE}\\b\\s*`, "i"),
      /^\s*(?:me|us)\b\s*/i,
      /^\s*(?:a|an|the|some)\b\s*/i,
      /^\s*(?:new|simple|quick|short|small|basic)\b\s*/i,
      /^\s*(?:pdf|zip|archive|xlsx|excel|spread ?sheet|sheet|csv|docx|word|document|doc|file|report|table|list)\b\s*/i,
      /^\s*(?:of|on|about|for|with|containing|listing|showing)\b\s*/i,
      /^\s*(?:my|our|their|its|his|her)\b\s*/i
    ];
    for (let pass = 0; pass < 8; pass++) {
      const before = t;
      for (const re of peels) t = t.replace(re, "");
      if (t === before) break;
    }
    t = t.replace(/[\s.,:;!?]+$/, "").trim();
    return t || orig;
  }
  function csv(rows, opts) {
    const o = opts || {};
    const cell = (v) => {
      const s = v === null || v === void 0 ? "" : String(v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const body = (rows || []).map((r) => (Array.isArray(r) ? r : [r]).map(cell).join(",")).join("\r\n");
    return (o.bom === false ? "" : "\uFEFF") + body + "\r\n";
  }
  const xmlEsc = (s) => String(s === null || s === void 0 ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const colName = (n) => {
    let s = "";
    n += 1;
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = (n - r - 1) / 26;
    }
    return s;
  };
  const isNum = (v) => typeof v === "number" ? Number.isFinite(v) : typeof v === "string" && v.trim() !== "" && /^-?\d+(\.\d+)?$/.test(v.trim());
  function xlsx(opts) {
    const o = opts || {};
    const sheets = (o.sheets && o.sheets.length ? o.sheets : [{ name: "Sheet1", rows: o.rows || [] }]).map((s, i) => ({
      // Excel rejects these characters in a sheet name, and caps it at 31
      name: String(s.name || `Sheet${i + 1}`).replace(/[\\\/\?\*\[\]:]/g, " ").slice(0, 31) || `Sheet${i + 1}`,
      rows: s.rows || []
    }));
    const sheetXml = (sh) => {
      let rowsXml = "";
      sh.rows.forEach((row, r) => {
        const cells = (Array.isArray(row) ? row : [row]).map((v, c) => {
          const ref = colName(c) + (r + 1);
          if (v === null || v === void 0 || v === "") return "";
          return isNum(v) ? `<c r="${ref}"><v>${xmlEsc(String(v).trim())}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
        }).join("");
        rowsXml += `<row r="${r + 1}">${cells}</row>`;
      });
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowsXml}</sheetData></worksheet>`;
    };
    const files = [
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` + sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") + `</Types>` },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name: "xl/workbook.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` + sheets.map((s, i) => `<sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") + `</sheets></workbook>` },
      { name: "xl/_rels/workbook.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("") + `</Relationships>` }
    ];
    sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) }));
    return zip(files);
  }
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
    const run = (t, sz, bold, mono) => {
      const r = !mono && isRtl(t);
      return `<w:r><w:rPr>${mono ? `<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>` : ""}${bold ? "<w:b/><w:bCs/>" : ""}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${r ? `<w:rtl/><w:lang w:bidi="${rtlLang(t)}"/>` : ""}</w:rPr><w:t xml:space="preserve">${xmlEsc(t)}</w:t></w:r>`;
    };
    const para = (t, sz, bold, mono, indent) => {
      const r = !mono && isRtl(t);
      return `<w:p><w:pPr>${r ? "<w:bidi/>" : ""}<w:spacing w:after="120"/>${indent ? `<w:ind w:${r ? "right" : "left"}="${indent}"/>` : ""}</w:pPr>${t ? run(t, sz, bold, mono) : ""}</w:p>`;
    };
    const table = (b) => {
      const r = isRtl(b.s), n = b.rows[0].length, W2 = 9638, w = colWidths(b.rows, W2, (t) => widthOf(t, 11, true) * 20, 100).map(Math.round);
      const edge = ["top", "left", "bottom", "right", "insideH", "insideV"].map((k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`).join("");
      const cell = (t, k, head) => {
        const rt = isRtl(t), a = b.align[k], jc = a === "center" ? "center" : a === "right" && !r ? "right" : "";
        return `<w:tc><w:tcPr><w:tcW w:w="${w[k]}" w:type="dxa"/>${head ? `<w:shd w:val="clear" w:color="auto" w:fill="F0F0F0"/>` : ""}</w:tcPr><w:p><w:pPr>${rt || r && !/[A-Za-z]/.test(t) ? "<w:bidi/>" : ""}<w:spacing w:before="40" w:after="40"/>${jc ? `<w:jc w:val="${jc}"/>` : ""}</w:pPr>${t ? run(t, 21, head) : ""}</w:p></w:tc>`;
      };
      return `<w:tbl><w:tblPr>${r ? "<w:bidiVisual/>" : ""}<w:tblW w:w="${W2}" w:type="dxa"/><w:tblBorders>${edge}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map((x) => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid>` + b.rows.map((row, i) => {
        const head = i === 0 && b.head;
        return `<w:tr><w:trPr><w:cantSplit/>${head ? "<w:tblHeader/>" : ""}</w:trPr>${row.map((t, k) => cell(t, k, head)).join("")}</w:tr>`;
      }).join("") + `</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>`;
    };
    let body = "";
    if (o.title) body += para(strip(o.title), 40, true);
    if (o.subtitle) body += para(o.subtitle, 18, false);
    for (const b of bodyBlocks(o.title, o.text)) {
      if (b.t === "gap") continue;
      else if (b.t === "table") body += table(b);
      else if (b.t === "h1") body += para(b.s, 34, true);
      else if (b.t === "h2") body += para(b.s, 28, true);
      else if (b.t === "h3") body += para(b.s, 25, true);
      else if (b.t === "h4") body += para(b.s, 23, true);
      else if (b.t === "li") body += para((b.n ? b.n + ". " : "\u2022 ") + b.s, 22, false, false, 360);
      else if (b.t === "code") for (const ln of String(b.s).split("\n")) body += para(ln, 18, false, true, 360);
      else body += para(b.s, 22, false);
    }
    if (!body) body = para("", 22, false);
    return zip([
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>` },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>` },
      { name: "word/document.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>` }
    ]);
  }
  function slidesFrom(md) {
    const deck = { title: "", subtitle: "", slides: [] };
    let cur = null;
    for (const b of blocks(md)) {
      if (b.t === "gap" || b.t === "code") continue;
      if (b.t === "h1") {
        if (!deck.title) deck.title = b.s;
        else {
          cur = { title: b.s, bullets: [] };
          deck.slides.push(cur);
        }
        continue;
      }
      if (b.t === "h2" || b.t === "h3") {
        cur = { title: b.s.replace(/^(?:slide\s*\d+\s*[:.\-–]\s*)/i, ""), bullets: [] };
        deck.slides.push(cur);
        continue;
      }
      if (b.t === "table") {
        if (!cur) {
          cur = { title: deck.title || "Overview", bullets: [] };
          deck.slides.push(cur);
        }
        cur.bullets.push(...b.rows.map((r) => r.filter(Boolean).join(" \xB7 ")));
        continue;
      }
      const s = String(b.s).replace(/^\s*(?:notes?|speaker notes?)\s*:.*$/i, "").trim();
      if (!s) continue;
      if (!cur) {
        if (!deck.subtitle && b.t === "p") deck.subtitle = s;
        else {
          cur = { title: deck.title || "Overview", bullets: [] };
          deck.slides.push(cur);
          cur.bullets.push(s);
        }
        continue;
      }
      cur.bullets.push(s);
    }
    const out = [];
    for (const sl of deck.slides) {
      if (!sl.bullets.length && !sl.title) continue;
      for (let i = 0; i < Math.max(1, sl.bullets.length); i += 6)
        out.push({ title: i ? sl.title + " (cont.)" : sl.title, bullets: sl.bullets.slice(i, i + 6) });
    }
    deck.slides = out;
    if (!deck.title) deck.title = out[0] && out[0].title || "Presentation";
    return deck;
  }
  function pptx(opts) {
    const o = opts || {};
    const deck = o.slides ? { title: o.title || "Presentation", subtitle: o.subtitle || "", slides: o.slides } : slidesFrom(o.text || "");
    if (o.title) deck.title = o.title;
    if (o.subtitle && !deck.subtitle) deck.subtitle = o.subtitle;
    const W2 = 12192e3, H = 6858e3, M = 640080;
    const C = { ink: "151823", muted: "5E6472", indigo: "3D4FD6", deep: "1E2A78", teal: "22A699", saffron: "F2A93B", mist: "F4F6FB", white: "FFFFFF" };
    const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    let shapeId = 1;
    const rect = (x, y, w, h, fill) => `<p:sp><p:nvSpPr><p:cNvPr id="${++shapeId}" name="Shape ${shapeId}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
    const para = (t, sz, color, bold, bullet) => {
      const r = isRtl(t);
      const pPr = `<a:pPr${r ? ' rtl="1" algn="r"' : ""}${bullet ? ` marL="342900" indent="-342900"` : ""}><a:spcBef><a:spcPts val="${bullet ? 1400 : 0}"/></a:spcBef>${bullet ? `<a:buClr><a:srgbClr val="${C.indigo}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#8226;"/>` : "<a:buNone/>"}</a:pPr>`;
      return `<a:p>${pPr}<a:r><a:rPr lang="${r ? rtlLang(t) || "ar-SA" : "en-US"}" sz="${sz}"${bold ? ' b="1"' : ""} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></a:rPr><a:t>${xmlEsc(t)}</a:t></a:r></a:p>`;
    };
    const box = (x, y, w, h, paras, anchor) => `<p:sp><p:nvSpPr><p:cNvPr id="${++shapeId}" name="Text ${shapeId}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${anchor || "t"}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paras}</p:txBody></p:sp>`;
    const slideXml = (bg, shapes) => `${HEAD}<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
    const slides = [];
    shapeId = 1;
    slides.push(slideXml(
      C.deep,
      rect(0, H - 182880, W2, 182880, C.saffron) + rect(M, 2286e3, 1097280, 54864, C.teal) + box(M, 2468880, W2 - 2 * M, 1645920, para(deck.title, deck.title.length > 60 ? 3600 : 4800, C.white, true), "t") + (deck.subtitle ? box(M, 4206240, W2 - 2 * M, 914400, para(deck.subtitle, 2200, "C9CEF2", false), "t") : "")
    ));
    deck.slides.forEach((sl, i) => {
      shapeId = 1;
      const words = sl.bullets.join(" ").length, nb = sl.bullets.length;
      const sz = words > 420 ? 1800 : words > 300 ? 2e3 : words > 180 ? 2200 : nb <= 3 ? 2800 : 2400;
      const rt = isRtl(sl.title + " " + sl.bullets.join(" "));
      slides.push(slideXml(
        C.mist,
        rect(rt ? W2 - 91440 : 0, 0, 91440, H, C.indigo) + box(M, 457200, W2 - 2 * M, 914400, para(sl.title, sl.title.length > 55 ? 2800 : 3400, C.ink, true), "b") + rect(rt ? W2 - M - 731520 : M, 1463040, 731520, 45720, C.saffron) + box(M, 1737360, W2 - 2 * M, H - 1737360 - 731520, sl.bullets.map((b) => para(b, sz, "2B2F3A", false, true)).join(""), "t") + box(W2 - M - 1828800, H - 548640, 1828800, 274320, `<a:p><a:pPr algn="r"/><a:r><a:rPr lang="en-US" sz="1100" dirty="0"><a:solidFill><a:srgbClr val="${C.muted}"/></a:solidFill></a:rPr><a:t>${i + 2}</a:t></a:r></a:p>`, "b")
      ));
    });
    const n = slides.length;
    const ct = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>` + slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("") + `</Types>`;
    const rel = (id, type, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/${type}" Target="${target}"/>`;
    const rels = (inner) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${inner}</Relationships>`;
    const OD = "officeDocument/2006/relationships/";
    const fontScheme = `<a:fontScheme name="KC"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>`;
    const solid = (v) => `<a:solidFill><a:schemeClr val="${v}"/></a:solidFill>`;
    const theme = `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="KC"><a:themeElements><a:clrScheme name="KC"><a:dk1><a:srgbClr val="${C.ink}"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="${C.deep}"/></a:dk2><a:lt2><a:srgbClr val="${C.mist}"/></a:lt2><a:accent1><a:srgbClr val="${C.indigo}"/></a:accent1><a:accent2><a:srgbClr val="${C.teal}"/></a:accent2><a:accent3><a:srgbClr val="${C.saffron}"/></a:accent3><a:accent4><a:srgbClr val="C2417A"/></a:accent4><a:accent5><a:srgbClr val="5E6472"/></a:accent5><a:accent6><a:srgbClr val="2B2F3A"/></a:accent6><a:hlink><a:srgbClr val="${C.indigo}"/></a:hlink><a:folHlink><a:srgbClr val="${C.deep}"/></a:folHlink></a:clrScheme>${fontScheme}<a:fmtScheme name="KC"><a:fillStyleLst>${solid("phClr")}${solid("phClr")}${solid("phClr")}</a:fillStyleLst><a:lnStyleLst><a:ln w="6350">${solid("phClr")}</a:ln><a:ln w="12700">${solid("phClr")}</a:ln><a:ln w="19050">${solid("phClr")}</a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>${solid("phClr")}${solid("phClr")}${solid("phClr")}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
    const emptyTree = `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree>`;
    const master = `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>${emptyTree}</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`;
    const layout = `${HEAD}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank">${emptyTree}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    const pres = `${HEAD}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join("")}</p:sldIdLst><p:sldSz cx="${W2}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle/></p:presentation>`;
    const now = (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d+Z$/, "Z");
    const core = `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(deck.title)}</dc:title><dc:creator>KeyChat</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
    const app = `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>KeyChat</Application><Slides>${n}</Slides></Properties>`;
    const files = [
      { name: "[Content_Types].xml", data: ct },
      { name: "_rels/.rels", data: rels(rel("rId1", OD + "officeDocument", "ppt/presentation.xml") + rel("rId2", "package/2006/relationships/metadata/core-properties", "docProps/core.xml") + rel("rId3", OD + "extended-properties", "docProps/app.xml")) },
      { name: "docProps/core.xml", data: core },
      { name: "docProps/app.xml", data: app },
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
    const pipes = src.split("\n").filter((l) => /^\s*\|.*\|\s*$/.test(l));
    if (pipes.length >= 2) {
      return pipes.filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => strip(c.trim())));
    }
    const lines = src.split("\n").map((l) => l.trim()).filter(Boolean);
    const sep = lines.some((l) => l.includes("	")) ? "	" : ",";
    if (lines.length && lines.some((l) => l.includes(sep)))
      return lines.map((l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, "")));
    return lines.map((l) => [l]);
  }
  function pdfImages(opts) {
    const o = opts || {}, pagesIn = o.pages || [];
    const PW = 595.28, PH = 841.89;
    const enc = (str) => {
      const a = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) a[i] = str.charCodeAt(i) & 255;
      return a;
    };
    const parts = [];
    let len = 0;
    const offsets = [];
    const push = (a) => {
      if (typeof a === "string") a = enc(a);
      parts.push(a);
      len += a.length;
    };
    const n = 3 + pagesIn.length * 3;
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const kids = pagesIn.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
    offsets[1] = len;
    push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    offsets[2] = len;
    push(`2 0 obj
<< /Type /Pages /Kids [${kids}] /Count ${pagesIn.length} >>
endobj
`);
    pagesIn.forEach((pg, i) => {
      const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2;
      offsets[pid] = len;
      push(`${pid} 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>
endobj
`);
      const cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
      offsets[cid] = len;
      push(`${cid} 0 obj
<< /Length ${cs.length} >>
stream
${cs}
endstream
endobj
`);
      offsets[iid] = len;
      push(`${iid} 0 obj
<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>
stream
`);
      push(pg.jpeg);
      push("\nendstream\nendobj\n");
    });
    const xref = len;
    let x = `xref
0 ${n}
0000000000 65535 f 
`;
    for (let i = 1; i < n; i++) x += String(offsets[i] || 0).padStart(10, "0") + " 00000 n \n";
    push(x);
    push(`trailer
<< /Size ${n} /Root 1 0 R /Info << /Producer (KC) >> >>
startxref
${xref}
%%EOF
`);
    const out = new Uint8Array(len);
    let p = 0;
    for (const a of parts) {
      out.set(a, p);
      p += a.length;
    }
    return out;
  }
  function pdfWouldLose(text) {
    for (const ch of String(text || "")) {
      const c = ch.codePointAt(0);
      if (c > 255 && WINANSI[ch] === void 0) return true;
    }
    return false;
  }
  const ADDR = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  function emailOf(text) {
    const low = String(text || "").toLowerCase().trim();
    if (!low) return null;
    if (/^\s*(?:what|why|how|is|are|does|do|which|who|when|where|should)\b/.test(low) && !ADDR.test(String(text))) return null;
    ADDR.lastIndex = 0;
    const asks = /\b(?:write|draft|send|compose|prepare|create|make|reply|respond|type)\b[^.?!]{0,40}\b(?:e-?mail|mail)\b/.test(low) || /\b(?:e-?mail|mail)\s+(?:to|for)\b/.test(low) || /^\s*(?:e-?mail)\s+\S/.test(low) || /\b(?:e-?mail|mail|ईमेल|मेल)\b[^.?!]{0,30}(?:likho|likh\s*do|bhejo|bhej\s*do|banao|bana\s*do|लिखो|भेजो|बनाओ)/.test(low);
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
    return "https://mail.google.com/mail/?view=cm&fs=1" + (to && to.length ? "&to=" + encodeURIComponent(to.join(",")) : "") + (subject ? "&su=" + encodeURIComponent(subject) : "") + (body ? "&body=" + encodeURIComponent(body) : "");
  }
  const IMG_LEAD = /^\s*(?:please\s+|kc,?\s+)?(?:can you\s+|could you\s+)?(?:create|make|generate|draw|design|paint|render|give me|show me)\s+(?:me\s+)?(?:an?\s+|the\s+|some\s+)?(?:(?:4k|8k|hd|high[- ]?res|realistic|photo-?realistic|beautiful|nice|cool)\s+)*(?:image|picture|photo(?:graph)?|pic|illustration|drawing|artwork|art|wallpaper|poster|logo|icon)s?\s+(?:of|showing|with|for|about)\s+/i;
  const IMG_ART = /\b(logo|icon|illustration|cartoon|anime|manga|painting|watercolou?r|oil paint|sketch|drawing|3d|render|pixel art|vector|flat design|comic|clip ?art|minimalist|line art|sticker|emoji|mascot|infographic|poster)\b/i;
  function imagePlan(raw) {
    const said = String(raw || "").trim();
    const low = said.toLowerCase();
    const subject = said.replace(IMG_LEAD, "").replace(/\s+/g, " ").replace(/[.\s]+$/, "") || said;
    const shape = /\b(portrait|vertical|story|stories|reel|reels|tiktok|shorts|phone wallpaper|mobile wallpaper|poster|9:16|4:5|2:3|3:4)\b/i.test(low) ? "portrait" : /\b(landscape|wide|widescreen|banner|cover|header|thumbnail|youtube|desktop wallpaper|wallpaper|panorama|panoramic|16:9|3:2|21:9)\b/i.test(low) ? "landscape" : "square";
    const hi = /\b(4k|8k|uhd|ultra[- ]?hd|high[- ]?res(olution)?|hi[- ]?res|print|full[- ]?hd|1080p|2k)\b/i.test(low);
    const asked8k = /\b8k\b/i.test(low);
    const logo = /\b(logo|icon|mascot|sticker|emoji)\b/i.test(low);
    const style = logo ? "logo" : IMG_ART.test(low) ? "art" : "photo";
    const wantsText = /["“”'‘’«»].+["“”'‘’«»]|\b(that says|saying|with (?:the )?(?:text|words|title|name)|written|caption|headline)\b/i.test(said);
    const look = style === "photo" ? "Professional photograph, photorealistic, natural light, accurate colours, sharp focus, fine detail and realistic textures, balanced composition, shot on a full-frame camera with a prime lens, shallow depth of field." : style === "logo" ? "Clean professional design, simple bold shapes, centred on a plain background, crisp vector edges, balanced spacing, works at small sizes." : "High quality, clean composition, rich detail, crisp edges, harmonious colours, professional finish.";
    const prompt = (subject + ". " + look + (wantsText ? " Spell any text exactly as written." : " No text, letters or watermark.")).slice(0, 900);
    return { subject, prompt, shape, hi, asked8k, style };
  }
  const IMAGE_SKILL = "You write prompts for image models. Turn the user's request into ONE detailed prompt in English. Keep their subject, their style and any words they want shown, exactly. Add what a top photographer or designer would decide: subject details, setting, composition and camera angle, lighting, colour palette, mood, and the medium (for photos: camera and lens; otherwise the art style they asked for, or the best one for the job). No text in the image unless they asked for it. Under 90 words. Reply with the prompt only, no quotes, no preamble.";
  function fileName(s) {
    let n = String(s || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").toLowerCase();
    if (n.length > 40) {
      n = n.slice(0, 41);
      const cut = n.lastIndexOf("-");
      n = cut > 15 ? n.slice(0, cut) : n.slice(0, 40);
    }
    n = n.replace(/-+$/, "");
    while (/.-(?:and|or|the|of|for|with|a|an|to|in|on|at|by|&)$/.test(n)) n = n.replace(/-[^-]+$/, "");
    return n || "document";
  }
  const api = { fileName, pdf, pdfImages, zip, csv, xlsx, docx, pptx, slidesFrom, rowsFrom, intent, inflateJS, inflateRaw, blocks, bodyBlocks, colWidths, wrap, widthOf, crc32, topicOf, pdfWouldLose, isRtl, emailOf, emailParts, mailtoLink, gmailLink, imagePlan, IMAGE_SKILL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.KCTools = api;
})(typeof window !== "undefined" ? window : globalThis);
