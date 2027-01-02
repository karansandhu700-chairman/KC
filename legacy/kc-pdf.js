(function(root) {
  "use strict";
  if (root.kcPdf) return;
  const T = (s, ...a) => root.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const say = (t) => {
    if (root.toast) root.toast(t);
  }, pro = () => !root.kcPlan || kcPlan.pro(), sells = () => !root.kcPlan || kcPlan.canBuy();
  const KEPT = "kc-signature-v1", FREE_AT_ONCE = 5, PRO_AT_ONCE = 50, BIG = 8e7;
  function spot(box, turn, X, Y) {
    const { x, y, width: W, height: H } = box, p = turn === 90 ? [Y, X] : turn === 180 ? [W - X, Y] : turn === 270 ? [W - Y, H - X] : [X, H - Y];
    return { x: x + p[0], y: y + p[1] };
  }
  const round = (n) => (n % 360 + 360) % 360;
  function paper(w, h) {
    const r = h / w, a4 = 842 / 595;
    if (Math.abs(r / a4 - 1) < 0.06) return [595, 842];
    if (Math.abs(r * a4 - 1) < 0.06) return [842, 595];
    return w > h ? [842, 842 * r] : [595, 595 * r];
  }
  async function fillForm(P, doc, values2, picture2) {
    const form = doc.getForm(), later = [];
    for (const [name2, v] of Object.entries(values2)) {
      const f = form.getFieldMaybe(name2);
      if (!f) continue;
      if (f instanceof P.PDFCheckBox) {
        if (v) f.check();
        else f.uncheck();
      } else if (f instanceof P.PDFRadioGroup) {
        if (v) f.select(v);
        else f.clear();
      } else if (f instanceof P.PDFDropdown || f instanceof P.PDFOptionList) {
        if (v) f.select(v);
        else f.clear();
      } else if (f instanceof P.PDFTextField) {
        if (!v || /^[\x20-\x7e\u00a0-\u00ff\n]*$/.test(v)) f.setText(v || void 0);
        else later.push([f, v]);
      }
    }
    for (const [f, v] of later) {
      const places = f.acroField.getWidgets().map((w) => ({ r: w.getRectangle(), page: doc.getPages().find((p) => p.ref === w.P() || p.node.Annots() && p.node.Annots().asArray().some((a) => doc.context.lookup(a) === w.dict)) }));
      for (const { r, page } of places) {
        if (!page) continue;
        const png = await doc.embedPng(await picture2(v, r.width, r.height, f.isMultiline()));
        page.drawImage(png, { x: r.x, y: r.y, width: r.width, height: r.height });
      }
      form.removeField(f);
    }
  }
  async function build(P, plan, picture2) {
    const open2 = [], values2 = plan.values || [];
    for (let k = 0; k < plan.docs.length; k++) open2.push(await P.PDFDocument.load(plan.docs[k], { password: (plan.keys || [])[k] || void 0, updateMetadata: false }));
    for (let k = 0; k < open2.length; k++) if (values2[k] && Object.keys(values2[k]).length) await fillForm(P, open2[k], values2[k], picture2);
    const whole = open2.length === 1 && !(plan.keys || [])[0] && plan.pages.length === open2[0].getPageCount() && plan.pages.every((p, i) => p.d === 0 && p.i === i);
    let out = open2[0];
    if (!whole) {
      out = await P.PDFDocument.create();
      for (let k = 0; k < open2.length; k++) {
        const form = open2[k].getForm();
        if (form.getFields().length) try {
          form.flatten();
        } catch (_) {
        }
      }
      const got = [];
      for (let k = 0; k < open2.length; k++) {
        const want = plan.pages.filter((p) => p.d === k).map((p) => p.i), L = want.length ? await out.copyPages(open2[k], want) : [];
        got.push(L);
      }
      for (const p of plan.pages) {
        if (p.jpg) {
          const [w, h] = paper(p.w, p.h), page = out.addPage([w, h]), img = await out.embedJpg(p.jpg);
          page.drawImage(img, { x: 0, y: 0, width: w, height: h });
        } else out.addPage(got[p.d].shift());
      }
    }
    const pics = /* @__PURE__ */ new Map();
    for (let n = 0; n < plan.pages.length; n++) {
      const p = plan.pages[n], page = out.getPage(n), turn = round(page.getRotation().angle + (p.turn || 0));
      if (p.turn) page.setRotation(P.degrees(turn));
      if (!(p.marks || []).length) continue;
      const box = page.getCropBox(), wide = turn % 180 ? box.height : box.width, tall = turn % 180 ? box.width : box.height;
      for (const m of p.marks) {
        let img = pics.get(m.png);
        if (!img) pics.set(m.png, img = await out.embedPng(m.png));
        const at2 = spot(box, turn, m.x * wide, (m.y + m.h) * tall);
        page.drawImage(img, { x: at2.x, y: at2.y, width: m.w * wide, height: m.h * tall, rotate: P.degrees(turn) });
      }
    }
    if (plan.title) out.setTitle(plan.title);
    out.setModificationDate(/* @__PURE__ */ new Date());
    return out.save();
  }
  function warp(q, w, h) {
    const to = [[0, 0], [w, 0], [w, h], [0, h]], A = [];
    to.forEach(([x, y], i) => {
      const [u, v] = q[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    });
    for (let c = 0; c < 8; c++) {
      let b = c;
      for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[b][c])) b = r;
      [A[c], A[b]] = [A[b], A[c]];
      if (Math.abs(A[c][c]) < 1e-9) return null;
      for (let r = 0; r < 8; r++) if (r !== c) {
        const f = A[r][c] / A[c][c];
        for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
      }
    }
    return A.map((r, i) => r[8] / r[i]);
  }
  function flatten(src, sw, sh, q, w, h) {
    const m = warp(q, w, h);
    if (!m) return null;
    const out = new Uint8ClampedArray(w * h * 4), [a, b, c, d, e, f, g, i] = m;
    for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
      const z = g * x + i * y + 1, u = Math.min(sw - 1.001, Math.max(0, (a * x + b * y + c) / z)), v = Math.min(sh - 1.001, Math.max(0, (d * x + e * y + f) / z)), x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, p = (y0 * sw + x0) * 4, r = p + sw * 4;
      for (let k = 0; k < 3; k++) out[o + k] = (src[p + k] * (1 - fx) + src[p + 4 + k] * fx) * (1 - fy) + (src[r + k] * (1 - fx) + src[r + 4 + k] * fx) * fy;
      out[o + 3] = 255;
    }
    return out;
  }
  function whiten(px, w, h) {
    const S = Math.max(8, Math.round(Math.max(w, h) / 48)), cw = Math.ceil(w / S), ch = Math.ceil(h / S), bg = [0, 1, 2].map(() => new Float32Array(cw * ch));
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) for (let k = 0; k < 3; k++) {
      const L = [];
      for (let y = j * S; y < Math.min(h, (j + 1) * S); y += 2) for (let x = i * S; x < Math.min(w, (i + 1) * S); x += 2) L.push(px[(y * w + x) * 4 + k]);
      L.sort((a, b) => a - b);
      bg[k][j * cw + i] = L[Math.floor(L.length * 0.85)] || 255;
    }
    const soft = bg.map((b) => {
      const o = new Float32Array(b.length);
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const L = [];
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
          const u = i + x, v = j + y;
          if (u >= 0 && v >= 0 && u < cw && v < ch) L.push(b[v * cw + u]);
        }
        L.sort((x, y) => x - y);
        o[j * cw + i] = Math.max(60, L[Math.floor(L.length * 0.6)]);
      }
      return o;
    });
    for (let y = 0; y < h; y++) {
      const gy = Math.min(ch - 1.001, Math.max(0, y / S - 0.5)), j = gy | 0, fy = gy - j, dn = j + 1 < ch ? cw : 0;
      for (let x = 0; x < w; x++) {
        const gx = Math.min(cw - 1.001, Math.max(0, x / S - 0.5)), i = gx | 0, fx = gx - i, rt = i + 1 < cw ? 1 : 0, p = (y * w + x) * 4, at2 = j * cw + i;
        for (let k = 0; k < 3; k++) {
          const b = soft[k], s = (b[at2] * (1 - fx) + b[at2 + rt] * fx) * (1 - fy) + (b[at2 + dn] * (1 - fx) + b[at2 + dn + rt] * fx) * fy, v = px[p + k] / s;
          px[p + k] = v > 0.92 ? 255 : Math.max(0, (v - 0.12) / 0.8 * 255);
        }
      }
    }
    return px;
  }
  let docs = [], pages = [], values = [], picked = /* @__PURE__ */ new Set(), name = "", view = "start", at = 0, hold = null, sheet = null, busy = "", run = 0, ask = null, touched = false;
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const bytesOf = (c, type, q) => new Promise((ok, no) => c.toBlob((b) => b ? b.arrayBuffer().then((x) => ok(new Uint8Array(x)), no) : no(new Error("no picture")), type, q));
  const load = (url) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = url;
  });
  function empty() {
    for (const d of docs) try {
      d.js.destroy();
    } catch (_) {
    }
    for (const p of pages) if (p.shown) URL.revokeObjectURL(p.shown);
    docs = [];
    pages = [];
    values = [];
    picked = /* @__PURE__ */ new Set();
    name = "";
    view = "start";
    at = 0;
    hold = null;
    ask = null;
    touched = false;
  }
  async function addPdf(file, key) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let js;
    try {
      js = await root.pdfjsLib.getDocument({ data: bytes.slice(), password: key || void 0 }).promise;
    } catch (e) {
      if (e && e.name === "PasswordException") {
        ask = { file, wrong: !!key };
        return false;
      }
      throw e;
    }
    if (js.isPureXfa) {
      js.destroy();
      throw new Error(T("This form only opens in Adobe Reader. KC can't fill it in."));
    }
    let doc;
    try {
      doc = await root.PDFLib.PDFDocument.load(bytes, { password: key || void 0, updateMetadata: false });
    } catch (_) {
      js.destroy();
      throw new Error(T("KC can show this file, but not change it."));
    }
    const P = root.PDFLib, all = doc.getForm().getFields(), d = docs.length, fields = [];
    if (doc.getPageCount() !== js.numPages) {
      js.destroy();
      throw new Error(T("KC can show this file, but not change it."));
    }
    const can = new Map(all.filter((f) => !f.isReadOnly()).map((f) => [f.getName(), f])), seen = /* @__PURE__ */ new Set();
    if (can.size) for (let i = 0; i < js.numPages; i++) for (const a of await (await js.getPage(i + 1)).getAnnotations()) {
      const f = can.get(a.fieldName);
      if (!f || a.subtype !== "Widget" || f instanceof P.PDFButton || f instanceof P.PDFSignature || seen.has(a.fieldName)) continue;
      seen.add(a.fieldName);
      const x = { name: a.fieldName, i, rect: a.rect, label: a.alternativeText || nameOf(a.fieldName) };
      if (f instanceof P.PDFCheckBox) Object.assign(x, { k: "tick", v: f.isChecked() });
      else if (f instanceof P.PDFRadioGroup) Object.assign(x, { k: "one", v: f.getSelected() || "", of: f.getOptions() });
      else if (f instanceof P.PDFDropdown || f instanceof P.PDFOptionList) Object.assign(x, { k: "one", v: f.getSelected()[0] || "", of: f.getOptions() });
      else if (f instanceof P.PDFTextField) {
        let v = "";
        try {
          v = f.getText() || "";
        } catch (_) {
          continue;
        }
        Object.assign(x, { k: "text", v, long: f.isMultiline(), max: f.getMaxLength() || 2e3 });
      } else continue;
      fields.push(x);
    }
    fields.sort((a, b) => a.i - b.i || Math.round((b.rect[3] - a.rect[3]) / 8) || a.rect[0] - b.rect[0]);
    docs.push({ name: file.name, bytes, key: key || "", js, fields, sealed: all.some((f) => f instanceof P.PDFSignature && f.acroField.dict.has(P.PDFName.of("V"))) });
    values.push({});
    for (let i = 0; i < js.numPages; i++) pages.push({ d, i, turn: 0, marks: [] });
    return true;
  }
  const nameOf = (s) => String(s).split(".").pop().replace(/\[\d+\]/g, "").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim() || String(s);
  async function addPhoto(file) {
    const url = URL.createObjectURL(file);
    let img;
    try {
      img = await load(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    const k = Math.min(1, 2200 / Math.max(img.width, img.height)), c = canvas(img.width * k, img.height * k), g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const photo = await bytesOf(c, "image/jpeg", 0.9), p = { photo, raw: photo, w: c.width, h: c.height, rw: c.width, rh: c.height, turn: 0, marks: [], q: null, white: false };
    p.shown = URL.createObjectURL(new Blob([photo], { type: "image/jpeg" }));
    pages.push(p);
    c.width = c.height = 0;
  }
  const isPdf = (f) => /\.pdf$/i.test(f.name || "") || f.type === "application/pdf", isPic = (f) => /^image\//.test(f.type || "");
  let waiting = [];
  async function add(files) {
    const good = [...files].filter((f) => isPdf(f) || isPic(f)), had = pages.length;
    if (!good.length) {
      if (files.length) say(T("Choose PDF files or photos."));
      return show();
    }
    const most = pro() ? PRO_AT_ONCE : FREE_AT_ONCE, have = docs.length + pages.filter((p) => p.photo).length, room = Math.max(0, most - have);
    let L = good;
    if (good.length > room) {
      L = good.slice(0, room);
      if (pro() || !sells()) say(T("KC takes {1} files at once.", most));
      else kcPlan.wall(T("Free joins up to {1} files at once. Pro takes {2}.", FREE_AT_ONCE, PRO_AT_ONCE));
    }
    waiting = L;
    await next();
    if (!had && pages.length && !name) name = (L[0].name || "").replace(/\.\w+$/, "").slice(0, 80);
  }
  async function next() {
    const mine = ++run;
    busy = T("Opening your file\u2026");
    view = "pages";
    show();
    try {
      await Promise.all([root.kcPdfKit(), root.kcPdfJs()]);
    } catch (_) {
      busy = "";
      waiting = [];
      say(T("The PDF tools need the internet the first time."));
      if (!pages.length) view = "start";
      return show();
    }
    while (waiting.length && mine === run) {
      const f = waiting[0];
      if (!name && f.name) name = f.name.replace(/\.\w+$/, "").slice(0, 80);
      try {
        if (f.size > BIG) throw new Error(T("This file is too large for this device."));
        if (isPdf(f)) {
          if (!await addPdf(f, f === (ask && ask.file) ? ask.key : "")) {
            busy = "";
            return show();
          }
          ask = null;
        } else await addPhoto(f);
        touched = touched || pages.length > 1 && isPic(f);
      } catch (e) {
        ask = null;
        say(T("Couldn't read {1}", f.name) + (e && /[A-Z]/.test(String(e.message)[0]) && !/^Invalid|^Failed|^Missing|^Expected/.test(e.message) ? ". " + e.message : ""));
      }
      waiting.shift();
    }
    if (mine !== run) return;
    busy = "";
    if (!pages.length) view = "start";
    show();
  }
  async function paint(p, c, wide) {
    if (p.photo) {
      const img = await load(p.shown), t = p.turn % 180, k = wide / (t ? img.height : img.width);
      c.width = Math.round(wide);
      c.height = Math.round((t ? img.width : img.height) * k);
      const g2 = c.getContext("2d");
      g2.translate(c.width / 2, c.height / 2);
      g2.rotate(p.turn * Math.PI / 180);
      g2.drawImage(img, -img.width * k / 2, -img.height * k / 2, img.width * k, img.height * k);
    } else {
      const page = await docs[p.d].js.getPage(p.i + 1), rotation = round(page.rotate + p.turn), v = page.getViewport({ scale: 1, rotation }), view2 = page.getViewport({ scale: wide / v.width, rotation }), b = canvas(view2.width, view2.height);
      await page.render({ canvasContext: b.getContext("2d"), viewport: view2 }).promise;
      c.width = b.width;
      c.height = b.height;
      c.getContext("2d").drawImage(b, 0, 0);
      b.width = b.height = 0;
    }
    const g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (c.dataset.bare === void 0) for (const m of p.marks) {
      const i = await load(m.url);
      g.drawImage(i, m.x * c.width, m.y * c.height, m.w * c.width, m.h * c.height);
    }
  }
  let eye = null;
  function watch() {
    if (eye) eye.disconnect();
    const one = (c) => {
      const p = pages[+c.dataset.thumb];
      if (p && !c.dataset.done) {
        c.dataset.done = "1";
        paint(p, c, 220).catch(() => {
          delete c.dataset.done;
        });
      }
    }, L = sheet.querySelectorAll("[data-thumb]");
    if (!root.IntersectionObserver) {
      L.forEach(one);
      return;
    }
    eye = new IntersectionObserver((R) => R.forEach((r) => {
      if (r.isIntersecting) {
        eye.unobserve(r.target);
        one(r.target);
      }
    }), { root: sheet.querySelector(".bd"), rootMargin: "300px" });
    L.forEach((c) => eye.observe(c));
  }
  const FONT = '-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Arabic","Noto Sans Devanagari","Noto Sans Gurmukhi","Noto Sans CJK SC",sans-serif';
  function words(text, o) {
    const S = 4, size2 = (o.size || 14) * S, m = canvas(1, 1).getContext("2d");
    m.font = size2 + "px " + FONT;
    const rtl = /[\u0590-\u08ff\ufb1d-\ufefc]/.test(text), lines = [];
    for (const para of String(text).split("\n")) {
      let line = "";
      for (const w of para.split(/(\s+)/)) {
        if (o.wide && line && m.measureText(line + w).width > o.wide * S) {
          lines.push(line.trim());
          line = w.trim();
        } else line += w;
      }
      lines.push(line.trimEnd());
    }
    const wide = o.wide ? o.wide * S : Math.max(...lines.map((l) => m.measureText(l).width)) + size2 * 0.3, tall = o.tall ? o.tall * S : lines.length * size2 * 1.35, c = canvas(wide, tall), g = c.getContext("2d");
    g.font = size2 + "px " + FONT;
    g.fillStyle = "#111";
    g.textBaseline = "middle";
    g.direction = rtl ? "rtl" : "ltr";
    g.textAlign = rtl ? "right" : "left";
    lines.forEach((l, i) => g.fillText(l, rtl ? wide - size2 * 0.12 : size2 * 0.12, o.tall && lines.length === 1 && !o.top ? tall / 2 : size2 * (0.72 + i * 1.35)));
    return c;
  }
  const picture = async (text, w, h, many) => {
    let size2 = many ? 11 : Math.min(12, h * 0.7), c = words(text, { size: size2, wide: w, tall: h, top: many });
    if (!many) {
      const g = canvas(1, 1).getContext("2d");
      g.font = size2 + "px " + FONT;
      const need = g.measureText(text).width;
      if (need > w * 0.96) size2 *= w * 0.96 / need;
      c = words(text, { size: size2, tall: h });
      const f = canvas(w * 4, h * 4);
      f.getContext("2d").drawImage(c, /[\u0590-\u08ff]/.test(text) ? f.width - c.width : 0, 0);
      c = f;
    }
    return bytesOf(c, "image/png");
  };
  const svg = (d, w) => `<svg viewBox="0 0 24 24" aria-hidden="true"${w ? ` class="${w}"` : ""}>${d}</svg>`, ICON = { x: '<path d="M6 6l12 12M18 6 6 18"/>', turn: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>', up: '<path d="m15 6-6 6 6 6"/>', down: '<path d="m9 6 6 6-6 6"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', cut: '<path d="M7 2v15h15M2 7h15v15"/>', all: '<path d="M5 12l5 5L20 7"/>' };
  const left = () => pro() ? Infinity : kcPlan.limitLeft("pdf"), btn = (a, t, o) => `<button type="button" class="btn${o && o.main ? "" : " ghost"}" data-pd="${a}"${o && o.off ? " disabled" : ""}>${E(T(t))}</button>`;
  const privacy = () => `<p class="kmo-soft">${E(T("Everything happens on this device. Your file is not sent anywhere."))}</p>`;
  const startHtml = () => `${root.kcDesign ? kcDesign.scene("file", "pink", T("Scan, sign, fill in or join")) : ""}<div class="kmo-row">${btn("files", "Choose PDFs or photos", { main: true })}${btn("snap", "Scan with the camera")}</div>${privacy()}`;
  const keyHtml = () => `<form class="kmo-card" data-pdkey><label>${E(T("This file has a password. Type it to open the file."))}<input name="key" type="password" autocomplete="off" dir="ltr"></label>${ask.wrong ? `<p class="kmo-warn" role="alert">${E(T("That password doesn't open it."))}</p>` : ""}<div class="kmo-row"><button class="btn">${E(T("Open"))}</button>${btn("skip", "Cancel")}</div></form>`;
  function pagesHtml() {
    const n = picked.size, one = n === 1 ? pages[[...picked][0]] : null, F = docs.reduce((s, d) => s + d.fields.length, 0), l = left();
    return `<div class="kmo-row">${btn("sign", "Sign")}${btn("write", "Write on it")}${F ? btn("fill", "Fill in the form") : ""}${btn("files", "Add pages")}</div>
      ${docs.some((d) => d.sealed) ? `<p class="kmo-warn" role="note">${E(T("This file already has an electronic signature. If you change the file, that signature is no longer valid."))}</p>` : ""}
      <div class="kpd-bar${n ? " on" : ""}" role="toolbar" aria-label="${E(T("Pages"))}"><span aria-live="polite">${E(n ? T("{1} selected", n) : T("Tap a page to turn, move or remove it."))}</span>${n ? [["turn", "Turn"], ["up", "Move earlier"], ["down", "Move later"], ...one && one.photo ? [["cut", "Straighten"]] : [], ["bin", "Remove"]].map(([a, t]) => `<button type="button" data-pd="${a}" aria-label="${E(T(t))}" title="${E(T(t))}"${a === "up" && picked.has(0) || a === "down" && picked.has(pages.length - 1) ? " disabled" : ""}>${svg(ICON[a])}</button>`).join("") : ""}</div>
      <div class="kpd-grid">${pages.map((p, i) => `<button type="button" class="kpd-page" data-pd="pick" data-i="${i}" aria-pressed="${picked.has(i)}" aria-label="${E(T("Page {1}", i + 1) + (p.turn ? " \xB7 " + p.turn + "\xB0" : ""))}"><canvas data-thumb="${i}" width="220" height="${p.photo ? Math.round(220 * p.h / p.w) : 300}"></canvas><span>${i + 1}</span></button>`).join("")}</div>
      <div class="kmo-card"><label>${E(T("Name of the file"))}<input id="kpdName" maxlength="80" dir="auto" value="${E(name)}"></label><div class="kmo-row">${btn("save", "Save as PDF", { main: true })}${n && n < pages.length ? btn("part", "Save only the selected pages") : ""}</div>${l === Infinity ? "" : `<p class="kmo-soft">${E(T("Free files left today: {1}", l))}</p>`}</div>${privacy()}`;
  }
  const placeHtml = () => `<div class="kmo-row">${btn("newsign", "Add signature")}${btn("newtext", "Add text")}${btn("newdate", "Today's date")}</div>
      <div class="kpd-nav"><button type="button" data-pd="prev" aria-label="${E(T("Page before"))}"${at ? "" : " disabled"}>${svg(ICON.up)}</button><span aria-live="polite">${E(T("Page {1} of {2}", at + 1, pages.length))}</span><button type="button" data-pd="next" aria-label="${E(T("Next page"))}"${at < pages.length - 1 ? "" : " disabled"}>${svg(ICON.down)}</button></div>
      <div class="kpd-stage"><canvas data-bare></canvas>${pages[at].marks.map((m, i) => `<div class="kpd-mark${m === hold ? " on" : ""}" data-m="${i}" tabindex="0" role="group" aria-label="${E(m.label)}" style="left:${m.x * 100}%;top:${m.y * 100}%;width:${m.w * 100}%;height:${m.h * 100}%"><img src="${E(m.url)}" alt="" draggable="false"></div>`).join("")}</div>
      ${hold ? `<div class="kmo-card"><label>${E(T("Size"))}<input type="range" id="kpdSize" min="4" max="95" value="${Math.round(hold.w * 100)}"></label><button type="button" class="kmo-link" data-pd="unmark">${E(T("Remove"))}</button></div>` : pages[at].marks.length ? `<p class="kmo-soft">${E(T("Drag it to the right place. Tap it to change the size."))}</p>` : ""}<div class="kmo-row">${btn("pages", "Done", { main: true })}</div>`;
  const kept = () => {
    try {
      return JSON.parse(localStorage.getItem(KEPT)) || null;
    } catch (_) {
      return null;
    }
  };
  const signHtml = () => {
    const k = kept();
    return `${k ? `<div class="kmo-card"><p>${E(T("Your saved signature"))}</p><img class="kpd-kept" src="${E(k.url)}" alt="${E(T("Your saved signature"))}"><div class="kmo-row">${btn("usekept", "Use it", { main: true })}${btn("forget", "Delete it")}</div></div>` : ""}<p class="kmo-soft">${E(T("Sign here with your finger, a pen or the mouse."))}</p><canvas class="kpd-pad" aria-label="${E(T("Sign here with your finger, a pen or the mouse."))}"></canvas>
      <label class="kpd-keep"><input type="checkbox" id="kpdKeep"><span>${E(T("Keep it on this device for next time"))}${pro() ? "" : " <i data-noi18n>Pro</i>"}</span></label><div class="kmo-row">${btn("used", "Use it", { main: true })}${btn("wipe", "Clear")}${btn("place", "Cancel")}</div><p class="kmo-soft">${E(T("This is a drawn signature. Some contracts and offices ask for a certified electronic signature, which this is not."))}</p>`;
  };
  const textHtml = () => `<div class="kmo-card"><label>${E(T("Your text"))}<textarea id="kpdText" maxlength="600" dir="auto" rows="3"></textarea></label><div class="kmo-row">${btn("textok", "Put it on the page", { main: true })}${btn("place", "Cancel")}</div></div>`;
  function fillHtml() {
    let h = "", k = -1;
    docs.forEach((d, n) => d.fields.forEach((f, j) => {
      k++;
      const v = Object.hasOwn(values[n], f.name) ? values[n][f.name] : f.v, id = "kpdF" + k, at2 = `id="${id}" data-f="${n}:${j}"`;
      h += `<div class="kmo-card"><canvas class="kpd-strip" data-strip="${n}:${j}" aria-hidden="true" width="600" height="110"></canvas>${f.k === "tick" ? `<label class="kpd-keep"><input type="checkbox" ${at2}${v ? " checked" : ""}><span dir="auto" data-noi18n>${E(f.label)}</span></label>` : `<label for="${id}" dir="auto" data-noi18n>${E(f.label)}</label>${f.k === "one" ? `<select ${at2} data-noi18n><option value=""></option>${f.of.map((o) => `<option${o === v ? " selected" : ""}>${E(o)}</option>`).join("")}</select>` : f.long ? `<textarea ${at2} dir="auto" maxlength="${f.max}" rows="3">${E(v)}</textarea>` : `<input ${at2} dir="auto" maxlength="${f.max}" value="${E(v)}">`}`}</div>`;
    }));
    return `<p class="kmo-soft">${E(T("Each picture shows where the field is on the page."))}</p>${h}<div class="kmo-row">${btn("pages", "Done", { main: true })}</div>`;
  }
  const cutHtml = () => `<p class="kmo-soft">${E(T("Drag the four corners to the corners of the paper."))}</p><div class="kpd-stage" data-cut><canvas data-bare></canvas><svg class="kpd-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon/></svg>${["Top left corner", "Top right corner", "Bottom right corner", "Bottom left corner"].map((t, i) => `<button type="button" class="kpd-dot" data-dot="${i}" aria-label="${E(T(t))}"></button>`).join("")}</div>
      <label class="kpd-keep"><input type="checkbox" id="kpdWhite"${pages[at].white || !pages[at].q ? " checked" : ""}><span>${E(T("Make the paper white"))}</span></label><div class="kmo-row">${btn("cutok", "Use it", { main: true })}${btn("pages", "Cancel")}</div>`;
  const TITLE = { sign: "Your signature", text: "Write on it", place: "Sign or write", fill: "Fill in the form", cut: "Straighten" };
  let pad = null, quad = null;
  function show(keepPlace) {
    if (!sheet) make();
    const bd = sheet.querySelector(".bd"), was = bd.scrollTop;
    if (view === "pages" && !pages.length && !busy && !ask) view = "start";
    sheet.querySelector(".hd b").textContent = T(TITLE[view] || "PDF tools");
    sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    bd.innerHTML = busy ? `<p class="kmo-soft" role="status">${E(busy)}</p>` : ask ? keyHtml() : { start: startHtml, pages: pagesHtml, place: placeHtml, sign: signHtml, text: textHtml, fill: fillHtml, cut: cutHtml }[view]();
    sheet.classList.add("show");
    bd.scrollTop = keepPlace ? was : 0;
    if (busy) return;
    if (ask) return bd.querySelector("[name=key]").focus();
    if (view === "pages") watch();
    if (view === "fill") strips();
    if (view === "sign") startPad();
    if (view === "text") bd.querySelector("textarea").focus();
    if (view === "place") {
      const c = bd.querySelector(".kpd-stage canvas");
      paint(pages[at], c, Math.min(1400, 680 * (root.devicePixelRatio || 1))).catch(() => say(T("KC can't show this page.")));
    }
    if (view === "cut") startCut();
  }
  function make() {
    sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.id = "kcPdfSheet";
    sheet.setAttribute("data-size", "full");
    sheet.innerHTML = `<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button">${svg(ICON.x)}</button></div><div class="bd kmo kpd"></div><input type="file" data-in="files" accept="application/pdf,.pdf,image/*" multiple hidden><input type="file" data-in="snap" accept="image/*" capture="environment" hidden></div>`;
    document.body.appendChild(sheet);
    sheet.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) return close();
      const b = e.target.closest("[data-pd]");
      if (b) act(b.dataset.pd, b);
    });
    sheet.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = e.target.elements.key.value;
      if (ask && v) {
        ask.key = v;
        next();
      }
    });
    sheet.addEventListener("change", (e) => {
      const f = e.target.files;
      if (f) {
        const L = [...f];
        e.target.value = "";
        if (L.length) add(L);
        return;
      }
      if (e.target.id === "kpdKeep" && e.target.checked && !pro()) {
        e.target.checked = false;
        kcPlan.wall(T("{1} is part of KC Pro.", T("A saved signature")));
      }
      keepField(e.target);
    });
    sheet.addEventListener("input", (e) => {
      if (e.target.id === "kpdName") {
        name = e.target.value;
        return;
      }
      if (e.target.id === "kpdSize" && hold) {
        size(hold, e.target.value / 100);
        lay();
        return;
      }
      keepField(e.target);
    });
    sheet.addEventListener("pointerdown", grab);
    sheet.addEventListener("keydown", nudge);
  }
  function keepField(x) {
    const f = x.dataset && x.dataset.f;
    if (!f) return;
    const [n, j] = f.split(":");
    values[n][docs[n].fields[j].name] = x.type === "checkbox" ? x.checked : x.value;
    touched = true;
  }
  function strips() {
    const one = async (c) => {
      const [n, j] = c.dataset.strip.split(":"), f = docs[n].fields[j], page = await docs[n].js.getPage(f.i + 1), v = page.getViewport({ scale: 1 }), k = Math.min(3, 1.5 * 600 / v.width * (v.width > 700 ? 1.4 : 1)), big = page.getViewport({ scale: k }), r = big.convertToViewportRectangle(f.rect), x0 = Math.min(r[0], r[2]), y0 = Math.min(r[1], r[3]), w = Math.abs(r[2] - r[0]), h = Math.abs(r[3] - r[1]), dx = Math.max(0, Math.min(big.width - 600, x0 + Math.min(w, 300) / 2 - 330)), dy = Math.max(0, y0 + h / 2 - 62), b = canvas(600, 110);
      await page.render({ canvasContext: b.getContext("2d"), viewport: big, transform: [1, 0, 0, 1, -dx, -dy] }).promise;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 600, 110);
      g.drawImage(b, 0, 0);
      g.strokeStyle = "#cda650";
      g.lineWidth = 4;
      g.strokeRect(x0 - dx - 3, y0 - dy - 3, w + 6, h + 6);
    };
    const L = sheet.querySelectorAll("[data-strip]");
    if (!root.IntersectionObserver) return L.forEach((c) => one(c).catch(() => {
    }));
    if (eye) eye.disconnect();
    eye = new IntersectionObserver((R) => R.forEach((r) => {
      if (r.isIntersecting) {
        eye.unobserve(r.target);
        one(r.target).catch(() => {
          r.target.hidden = true;
        });
      }
    }), { root: sheet.querySelector(".bd"), rootMargin: "300px" });
    L.forEach((c) => eye.observe(c));
  }
  async function startPad() {
    try {
      await root.kcPenKit();
    } catch (_) {
      view = "place";
      say(T("The PDF tools need the internet the first time."));
      return show();
    }
    const c = sheet.querySelector(".kpd-pad");
    if (!c) return;
    const k = Math.max(2, root.devicePixelRatio || 1), r = c.getBoundingClientRect();
    c.width = r.width * k;
    c.height = r.height * k;
    c.getContext("2d").scale(k, k);
    pad = new root.SignaturePad(c, { penColor: "#10206b", minWidth: 0.9, maxWidth: 2.8 });
  }
  function trim(c) {
    const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data;
    let a = c.width, b = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) {
      if (x < a) a = x;
      if (x > x1) x1 = x;
      if (y < b) b = y;
      if (y > y1) y1 = y;
    }
    if (x1 < 0) return null;
    const o = canvas(x1 - a + 9, y1 - b + 9);
    o.getContext("2d").drawImage(c, 4 - a, 4 - b);
    return o;
  }
  const shape = () => {
    const c = sheet.querySelector(".kpd-stage canvas");
    return c && c.width > 1 ? c.height / c.width : pages[at].photo ? pages[at].turn % 180 ? pages[at].w / pages[at].h : pages[at].h / pages[at].w : ratio;
  };
  let ratio = 1.414;
  function put(png, url, r, w, label) {
    const h = w * r / ratio, m = { png, url, r, label, w, h, x: 0.5 - w / 2, y: Math.min(0.62, 1 - h) };
    pages[at].marks.push(m);
    hold = m;
    touched = true;
    view = "place";
    show();
  }
  async function measure() {
    const p = pages[at];
    if (p.photo) ratio = p.turn % 180 ? p.w / p.h : p.h / p.w;
    else {
      const page = await docs[p.d].js.getPage(p.i + 1), v = page.getViewport({ scale: 1, rotation: round(page.rotate + p.turn) });
      ratio = v.height / v.width;
    }
  }
  async function putCanvas(c, w, label) {
    await measure();
    const png = await bytesOf(c, "image/png");
    put(png, c.toDataURL("image/png"), c.height / c.width, w, label);
  }
  const putText = (t) => {
    const c = words(t, { size: 12, wide: 0 });
    return putCanvas(c, Math.min(0.9, c.width / 4 / 595), t.slice(0, 60));
  };
  const inside = (m) => {
    m.x = Math.max(0, Math.min(1 - m.w, m.x));
    m.y = Math.max(0, Math.min(1 - m.h, m.y));
  };
  function size(m, w) {
    const r = shape(), max = Math.min(0.98, 0.98 * r / m.r);
    w = Math.max(0.03, Math.min(max, w));
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    m.w = w;
    m.h = w * m.r / r;
    m.x = cx - m.w / 2;
    m.y = cy - m.h / 2;
    inside(m);
  }
  function lay() {
    pages[at].marks.forEach((m, i) => {
      const d = sheet.querySelector(`[data-m="${i}"]`);
      if (d) Object.assign(d.style, { left: m.x * 100 + "%", top: m.y * 100 + "%", width: m.w * 100 + "%", height: m.h * 100 + "%" });
    });
  }
  function grab(e) {
    const d = e.target.closest("[data-m]"), dot = e.target.closest("[data-dot]");
    if (!d && !dot) {
      if (view === "place" && hold && e.target.closest(".kpd-stage")) {
        hold = null;
        show(true);
      }
      return;
    }
    e.preventDefault();
    const box = (d || dot).closest(".kpd-stage").getBoundingClientRect(), m = d && pages[at].marks[+d.dataset.m], q = dot && quad[+dot.dataset.dot], from = m ? [m.x, m.y] : q.slice(), was = [e.clientX, e.clientY];
    const move = (v) => {
      const x = from[0] + (v.clientX - was[0]) / box.width, y = from[1] + (v.clientY - was[1]) / box.height;
      if (m) {
        m.x = x;
        m.y = y;
        inside(m);
        lay();
      } else {
        q[0] = Math.max(0, Math.min(1, x));
        q[1] = Math.max(0, Math.min(1, y));
        layCut();
      }
    };
    const end = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      if (m && hold !== m) {
        hold = m;
        show(true);
      }
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    (d || dot).focus({ preventScroll: true });
  }
  function nudge(e) {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], d = e.target.closest("[data-m]"), dot = e.target.closest("[data-dot]");
    if (!d && !dot) return;
    if (d && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      hold = pages[at].marks[+d.dataset.m];
      return show(true);
    }
    if (d && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      hold = pages[at].marks[+d.dataset.m];
      return act("unmark");
    }
    if (!k) return;
    e.preventDefault();
    if (d) {
      const m = pages[at].marks[+d.dataset.m];
      m.x += k[0] * 0.01;
      m.y += k[1] * 0.01;
      inside(m);
      return lay();
    }
    const q = quad[+dot.dataset.dot];
    q[0] = Math.max(0, Math.min(1, q[0] + k[0] * 0.01));
    q[1] = Math.max(0, Math.min(1, q[1] + k[1] * 0.01));
    layCut();
  }
  async function startCut() {
    const p = pages[at], c = sheet.querySelector(".kpd-stage canvas");
    quad = (p.q || [[0.05, 0.04], [0.95, 0.04], [0.95, 0.96], [0.05, 0.96]]).map((x) => x.slice());
    const url = URL.createObjectURL(new Blob([p.raw], { type: "image/jpeg" }));
    try {
      const i = await load(url);
      c.width = Math.min(1400, i.width);
      c.height = Math.round(c.width * i.height / i.width);
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
    } finally {
      URL.revokeObjectURL(url);
    }
    layCut();
  }
  function layCut() {
    quad.forEach((q, i) => {
      const d = sheet.querySelector(`[data-dot="${i}"]`);
      if (d) {
        d.style.left = q[0] * 100 + "%";
        d.style.top = q[1] * 100 + "%";
      }
    });
    const s = sheet.querySelector(".kpd-shape polygon");
    if (s) s.setAttribute("points", quad.map((q) => q[0] * 100 + "," + q[1] * 100).join(" "));
  }
  async function cutNow() {
    const p = pages[at], white = sheet.querySelector("#kpdWhite").checked, q = quad.map(([x, y]) => [x * (p.rw - 1), y * (p.rh - 1)]), len = (a, b) => Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1]);
    let w = Math.max(len(0, 1), len(3, 2)), h = Math.max(len(0, 3), len(1, 2));
    const turn = q.map((a, i) => {
      const b = q[(i + 1) % 4], c = q[(i + 2) % 4];
      return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    });
    if (turn.some((x) => x <= 0) || w < 40 || h < 40) return say(T("Put each point on its own corner of the paper."));
    busy = T("Straightening\u2026");
    show();
    await new Promise((r) => setTimeout(r, 30));
    try {
      const k = Math.min(1, 1900 / Math.max(w, h));
      w = Math.round(w * k);
      h = Math.round(h * k);
      const url = URL.createObjectURL(new Blob([p.raw], { type: "image/jpeg" })), i = await load(url), c = canvas(p.rw, p.rh), g = c.getContext("2d");
      URL.revokeObjectURL(url);
      g.drawImage(i, 0, 0, p.rw, p.rh);
      const px = flatten(g.getImageData(0, 0, p.rw, p.rh).data, p.rw, p.rh, q, w, h);
      if (white) whiten(px, w, h);
      c.width = w;
      c.height = h;
      c.getContext("2d").putImageData(new ImageData(px, w, h), 0, 0);
      const photo = await bytesOf(c, "image/jpeg", white ? 0.82 : 0.88);
      URL.revokeObjectURL(p.shown);
      Object.assign(p, { photo, w, h, q: quad, white, marks: [], shown: URL.createObjectURL(new Blob([photo], { type: "image/jpeg" })) });
      c.width = c.height = 0;
      touched = true;
    } catch (_) {
      say(T("That didn't work. Try again."));
    }
    busy = "";
    view = "pages";
    show();
  }
  function shift(by) {
    const S = [...picked].sort((a, b) => by < 0 ? a - b : b - a), end = by < 0 ? 0 : pages.length - 1;
    if (S[0] === end) return;
    const N = /* @__PURE__ */ new Set();
    for (const i of S) {
      const j = i + by;
      [pages[i], pages[j]] = [pages[j], pages[i]];
      N.add(j);
    }
    picked = N;
    touched = true;
  }
  async function save(L) {
    if (left() <= 0) return void kcPlan.useOrWall("pdf");
    const title = (name || "").trim().replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim() || "KC";
    busy = T("Making your PDF\u2026");
    show();
    let bytes = null;
    try {
      const used = [...new Set(L.filter((p) => !p.photo).map((p) => p.d))], P = root.PDFLib;
      bytes = await build(P, { docs: used.map((d) => docs[d].bytes), keys: used.map((d) => docs[d].key), values: used.map((d) => values[d]), title, pages: L.map((p) => p.photo ? { jpg: p.photo, w: p.w, h: p.h, turn: p.turn, marks: p.marks } : { d: used.indexOf(p.d), i: p.i, turn: p.turn, marks: p.marks }) }, picture);
      const look = await root.pdfjsLib.getDocument({ data: bytes.slice() }).promise;
      if (look.numPages !== L.length) throw new Error("pages");
      await look.getPage(1);
      look.destroy();
    } catch (_) {
      bytes = null;
    }
    busy = "";
    if (!bytes) {
      show(true);
      return say(T("KC couldn't write this file. Nothing was counted. Your original is unchanged."));
    }
    if (root.kcPlan && !kcPlan.useOrWall("pdf")) return show(true);
    touched = false;
    show(true);
    await root.saveBlob(bytes, title + ".pdf", "application/pdf");
    say(T("Your PDF is ready"));
  }
  async function act(a, b) {
    if (a === "files" || a === "snap") return sheet.querySelector(`[data-in="${a}"]`).click();
    if (a === "skip") {
      ask = null;
      waiting.shift();
      return waiting.length ? next() : show();
    }
    if (a === "pick") {
      const i = +b.dataset.i;
      if (picked.has(i)) picked.delete(i);
      else picked.add(i);
      const g = sheet.querySelector(".bd").scrollTop;
      show(true);
      sheet.querySelector(".bd").scrollTop = g;
      const f = sheet.querySelector(`[data-i="${i}"]`);
      return f && f.focus({ preventScroll: true });
    }
    if (a === "turn") {
      if ([...picked].some((i) => pages[i].marks.length)) return say(T("Turn the page first, then sign or write on it."));
      for (const i of picked) pages[i].turn = round(pages[i].turn + 90);
      touched = true;
      return show(true);
    }
    if (a === "up" || a === "down") {
      shift(a === "up" ? -1 : 1);
      return show(true);
    }
    if (a === "bin") {
      const was = pages.slice(), sel = new Set(picked);
      pages = pages.filter((p, i) => !sel.has(i));
      picked = /* @__PURE__ */ new Set();
      touched = true;
      show(true);
      if (root.kcUndoToast) root.kcUndoToast(T("Removed"), () => {
        pages = was;
        view = "pages";
        show(true);
      });
      return;
    }
    if (a === "cut") {
      at = [...picked][0];
      if (pages[at].marks.length) return say(T("Straighten the page first, then sign or write on it."));
      view = "cut";
      return show();
    }
    if (a === "cutok") return cutNow();
    if (a === "sign" || a === "write") {
      at = picked.size ? Math.min(...picked) : a === "sign" ? pages.length - 1 : 0;
      hold = null;
      view = a === "sign" ? "sign" : "text";
      return show();
    }
    if (a === "newsign") {
      view = "sign";
      return show();
    }
    if (a === "newtext") {
      view = "text";
      return show();
    }
    if (a === "newdate") return putText((/* @__PURE__ */ new Date()).toLocaleDateString(document.documentElement.lang || void 0));
    if (a === "place") {
      view = pages[at].marks.length ? "place" : "pages";
      return show();
    }
    if (a === "textok") {
      const t = sheet.querySelector("#kpdText").value.trim();
      if (!t) return sheet.querySelector("#kpdText").focus();
      return putText(t);
    }
    if (a === "prev" || a === "next") {
      at = Math.max(0, Math.min(pages.length - 1, at + (a === "prev" ? -1 : 1)));
      hold = null;
      return show(true);
    }
    if (a === "unmark") {
      pages[at].marks = pages[at].marks.filter((m) => m !== hold);
      hold = null;
      return show(true);
    }
    if (a === "wipe") return pad && pad.clear();
    if (a === "forget") {
      localStorage.removeItem(KEPT);
      return show();
    }
    if (a === "usekept") {
      const k = kept(), i = await load(k.url), c = canvas(i.width, i.height);
      c.getContext("2d").drawImage(i, 0, 0);
      return putCanvas(c, 0.3, T("Your signature"));
    }
    if (a === "used") {
      if (!pad || pad.isEmpty()) return say(T("Sign in the box first."));
      const c = trim(sheet.querySelector(".kpd-pad"));
      if (!c) return say(T("Sign in the box first."));
      if (sheet.querySelector("#kpdKeep").checked && pro()) try {
        localStorage.setItem(KEPT, JSON.stringify({ url: c.toDataURL("image/png") }));
      } catch (_) {
        say(T("There is no room on this device to keep it."));
      }
      return putCanvas(c, 0.3, T("Your signature"));
    }
    if (a === "fill") {
      view = "fill";
      return show();
    }
    if (a === "pages") {
      hold = null;
      view = "pages";
      return show();
    }
    if (a === "save") return save(pages);
    if (a === "part") return save(pages.filter((p, i) => picked.has(i)));
  }
  function close() {
    run++;
    busy = "";
    ask = null;
    waiting = [];
    if (["sign", "text", "cut"].includes(view)) view = "pages";
    sheet.classList.remove("show");
    if (!touched) empty();
  }
  function open(files) {
    if (files && files.length) {
      if (!touched) empty();
      return add(files);
    }
    if (touched && pages.length) view = "pages";
    show();
  }
  root.kcPdf = { open, _: { build, spot, warp, flatten, whiten, paper, nameOf, state: () => ({ docs, pages, values, picked, view, touched }), kept: KEPT } };
})(typeof window === "undefined" ? globalThis : window);
