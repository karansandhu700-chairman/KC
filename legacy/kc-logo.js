(function() {
  "use strict";
  if (window.kcLogo) return;
  const V = "?v=1", NS = "http://www.w3.org/2000/svg";
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const r1 = (n) => Math.round(n * 10) / 10;
  const TYPES = ["warm", "elegant", "modern", "bold", "classic", "friendly", "script", "heritage", "tech", "tall"];
  const TYPE_NAME = { warm: "Warm", elegant: "Elegant", modern: "Modern", bold: "Bold", classic: "Classic", friendly: "Friendly", script: "Handwritten", heritage: "Heritage", tech: "Technical", tall: "Tall" };
  const DEVICE = {
    warm: "700 {} Georgia,'Noto Serif','Noto Serif Gurmukhi','Noto Serif Devanagari',serif",
    elegant: "400 {} Georgia,'Noto Serif',serif",
    classic: "700 {} 'Times New Roman','Noto Serif',serif",
    heritage: "600 {} 'Times New Roman','Noto Serif',serif",
    script: "italic 700 {} Georgia,'Noto Serif',serif",
    modern: "600 {} system-ui,-apple-system,Roboto,'Noto Sans',sans-serif",
    bold: "900 {} system-ui,-apple-system,Roboto,'Noto Sans',sans-serif",
    friendly: "700 {} system-ui,-apple-system,Roboto,'Noto Sans',sans-serif",
    tech: "500 {} system-ui,-apple-system,Roboto,'Noto Sans',sans-serif",
    tall: "800 {} system-ui,-apple-system,Roboto,'Noto Sans',sans-serif"
  };
  const CAPS = { heritage: 1, tall: 1 }, NOCAPS = { script: 1 };
  const type = {};
  let sym = null, ready = null;
  function load() {
    return ready || (ready = Promise.all([fetch("logo/symbols.json" + V).then((r) => r.json()), ...TYPES.map((k) => fetch("logo/type-" + k + ".json" + V).then((r) => r.json()))]).then((a) => {
      sym = a[0];
      TYPES.forEach((k, i) => {
        const f = a[i + 1];
        f.kern = {};
        Object.keys(f.k).forEach((v) => {
          const s = [...f.k[v]];
          for (let j = 0; j < s.length; j += 2) f.kern[s[j] + s[j + 1]] = +v;
        });
        f.id = k;
        type[k] = f;
      });
    }).catch((e) => {
      ready = null;
      throw e;
    }));
  }
  function bake(d, fn, box) {
    let out = "", x = 0, y = 0;
    const re = /([MLHVQCZ])([^MLHVQCZ]*)/g;
    let m;
    const pt = (a, b) => {
      x = a;
      y = b;
      const p = fn(a, b);
      if (box) {
        if (p[0] < box.x0) box.x0 = p[0];
        if (p[0] > box.x1) box.x1 = p[0];
        if (p[1] < box.y0) box.y0 = p[1];
        if (p[1] > box.y1) box.y1 = p[1];
      }
      return r1(p[0]) + " " + r1(p[1]);
    };
    while (m = re.exec(d)) {
      const n = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number), c = m[1];
      if (c === "Z") {
        out += "Z";
        continue;
      }
      if (c === "H") {
        for (const v of n) out += "L" + pt(v, y);
        continue;
      }
      if (c === "V") {
        for (const v of n) out += "L" + pt(x, v);
        continue;
      }
      out += c;
      for (let i = 0; i < n.length; i += 2) out += (i ? " " : "") + pt(n[i], n[i + 1]);
    }
    return out;
  }
  const newBox = () => ({ x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
  const has = (k, s) => [...s].every((c) => c === " " || type[k].g[c]);
  const lines = /* @__PURE__ */ new Map();
  function line(k, s, size, track) {
    const key = k + "|" + s + "|" + (track || 0);
    let u = lines.get(key);
    if (!u) {
      u = has(k, s) ? typed(k, s, track || 0) : traced(k, s);
      lines.set(key, u);
      if (lines.size > 400) lines.delete(lines.keys().next().value);
    }
    const q = size / 100, b = newBox(), d = bake(u.d, (x, y) => [(x - u.box.x0) * q, y * q], b);
    return { d, w: b.x1, box: b, top: b.y0, low: b.y1, cap: u.cap * q };
  }
  function typed(k, s, track) {
    const f = type[k], q = 0.1, b = newBox();
    let x = 0, d = "", was = "";
    for (const c of s) {
      if (c === " ") {
        x += (k === "script" ? 220 : 260) * q + track * 100;
        was = "";
        continue;
      }
      const g = f.g[c];
      if (was) x += (f.kern[was + c] || 0) * q;
      const at = x;
      d += bake(g[1], (a, e) => [at + a * q, e * q], b);
      x += g[0] * q + track * 100;
      was = c;
    }
    return { d, box: b, cap: f.cap * q };
  }
  function traced(k, s) {
    const H = 220, cv = document.createElement("canvas"), css2 = (px2) => DEVICE[k].replace("{}", px2 + "px");
    let g = cv.getContext("2d", { willReadFrequently: true });
    g.font = css2(H);
    let px = H, m = g.measureText(s), wide = m.width + H;
    if (wide > 3600) {
      px = Math.floor(H * 3600 / wide);
      g.font = css2(px);
      m = g.measureText(s);
    }
    const L = Math.ceil(m.actualBoundingBoxLeft || 0) + 6, W = Math.ceil(L + Math.max(m.width, m.actualBoundingBoxRight || 0) + 6), up = Math.ceil((m.actualBoundingBoxAscent || px) + 6), HH = Math.ceil(up + (m.actualBoundingBoxDescent || px * 0.4) + 6);
    cv.width = W;
    cv.height = HH;
    g = cv.getContext("2d", { willReadFrequently: true });
    g.font = css2(px);
    g.direction = "ltr";
    g.fillText(s, L, up);
    const im = g.getImageData(0, 0, W, HH).data, A = (x, y) => x < 0 || y < 0 || x >= W || y >= HH ? 0 : im[(y * W + x) * 4 + 3], q = 100 / px, b = newBox(), next = /* @__PURE__ */ new Map();
    const cut = (a, c) => a === c ? 0.5 : (127.5 - a) / (c - a), key = (x, y, v) => (y * (W + 2) + x) * 2 + (v ? 1 : 0), at = {};
    for (let y = -1; y < HH; y++) for (let x = -1; x < W; x++) {
      const a = A(x, y), c = A(x + 1, y), e = A(x + 1, y + 1), f = A(x, y + 1), n = (a > 127 ? 8 : 0) | (c > 127 ? 4 : 0) | (e > 127 ? 2 : 0) | (f > 127 ? 1 : 0);
      if (!n || n === 15) continue;
      const X = x + 1, Y = y + 1, t = [key(X, Y, 0), x + cut(a, c), y], r = [key(X + 1, Y, 1), x + 1, y + cut(c, e)], o = [key(X, Y + 1, 0), x + cut(f, e), y + 1], l = [key(X, Y, 1), x, y + cut(a, f)], go = (p, z) => {
        next.set(p[0], z[0]);
        at[p[0]] = p;
        at[z[0]] = z;
      };
      switch (n) {
        case 1:
          go(l, o);
          break;
        case 2:
          go(o, r);
          break;
        case 3:
          go(l, r);
          break;
        case 4:
          go(r, t);
          break;
        case 5:
          go(l, t);
          go(r, o);
          break;
        case 6:
          go(o, t);
          break;
        case 7:
          go(l, t);
          break;
        case 8:
          go(t, l);
          break;
        case 9:
          go(t, o);
          break;
        case 10:
          go(t, r);
          go(o, l);
          break;
        case 11:
          go(t, r);
          break;
        case 12:
          go(r, l);
          break;
        case 13:
          go(r, o);
          break;
        case 14:
          go(o, l);
          break;
      }
    }
    let d = "";
    const seen = /* @__PURE__ */ new Set();
    next.forEach((_, from) => {
      if (seen.has(from)) return;
      const P = [];
      let k2 = from;
      while (k2 != null && !seen.has(k2)) {
        seen.add(k2);
        P.push([at[k2][1], at[k2][2]]);
        k2 = next.get(k2);
      }
      if (P.length > 5) d += smooth(thin(P, 0.45), (x, y) => [(x + 0.5 - L) * q, (y + 0.5 - up) * q], b);
    });
    return { d, box: b.x1 < 0 ? { x0: 0, y0: -70, x1: 50, y1: 0 } : b, cap: Math.max(20, Math.min(70, -b.y0)) };
  }
  function thin(P, eps) {
    const n = P.length;
    let far = 0, fd = 0;
    for (let i = 1; i < n; i++) {
      const v = Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]);
      if (v > fd) {
        fd = v;
        far = i;
      }
    }
    const keep = new Uint8Array(n + 1), Q = P.concat([P[0]]);
    keep[0] = keep[far] = keep[n] = 1;
    const st = [[0, far], [far, n]];
    while (st.length) {
      const s = st.pop(), a = Q[s[0]], b = Q[s[1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      let w = 0, at = -1;
      for (let i = s[0] + 1; i < s[1]; i++) {
        const v = Math.abs((Q[i][0] - a[0]) * dy - (Q[i][1] - a[1]) * dx) / len;
        if (v > w) {
          w = v;
          at = i;
        }
      }
      if (w > eps) {
        keep[at] = 1;
        st.push([s[0], at], [at, s[1]]);
      }
    }
    return Q.filter((_, i) => i < n && keep[i]);
  }
  function smooth(P, fn, b) {
    const n = P.length;
    if (n < 3) return "";
    const soft = (i) => {
      const a = P[(i + n - 1) % n], c = P[i], e = P[(i + 1) % n];
      let t = Math.abs(Math.atan2(e[1] - c[1], e[0] - c[0]) - Math.atan2(c[1] - a[1], c[0] - a[0]));
      if (t > Math.PI) t = 2 * Math.PI - t;
      return t < 0.75;
    }, f = (x, y) => {
      const p = fn(x, y);
      if (p[0] < b.x0) b.x0 = p[0];
      if (p[0] > b.x1) b.x1 = p[0];
      if (p[1] < b.y0) b.y0 = p[1];
      if (p[1] > b.y1) b.y1 = p[1];
      return r1(p[0]) + " " + r1(p[1]);
    };
    const mid = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    let d = "M" + f(...mid(P[n - 1], P[0]));
    for (let i = 0; i < n; i++) {
      const m = mid(P[i], P[(i + 1) % n]);
      d += soft(i) ? "Q" + f(P[i][0], P[i][1]) + " " + f(m[0], m[1]) : "L" + f(P[i][0], P[i][1]) + "L" + f(m[0], m[1]);
    }
    return d + "Z";
  }
  function around(k, s, size, track, R, low) {
    const f = type[k], q = size / 1e3, cs = [...s];
    let x = 0, was = "";
    const at = cs.map((c) => {
      const g = c === " " ? [k === "script" ? 220 : 260, ""] : f.g[c];
      if (was) x += (f.kern[was + c] || 0) * q;
      const p = x + g[0] * q / 2;
      x += g[0] * q + track * size;
      was = c === " " ? "" : c;
      return [p, g];
    });
    const W = x - track * size, rad = low ? R + f.cap * q : R;
    let d = "";
    at.forEach((a) => {
      const w = (a[0] - W / 2) / (low ? R + f.cap * q / 2 : R + f.cap * q / 2), c = Math.cos(w), n = Math.sin(w), g = a[1];
      if (!g[1]) return;
      const half = g[0] * q / 2;
      d += bake(g[1], (px, py) => {
        const u = px * q - half, v = py * q;
        return low ? [rad * n + u * c + v * n, rad * c - u * n + v * c] : [rad * n + u * c - v * n, -rad * c + u * n + v * c];
      });
    });
    return { d, turn: W / (R + f.cap * q / 2) };
  }
  const PAL = { wine: ["#7a1f2b", "#d9a441", "#fff6e6"], saffron: ["#a63c06", "#f2a81d", "#fff7e8"], emerald: ["#0f5b46", "#e0b04c", "#f3f8f1"], royal: ["#1d3a8a", "#f5a524", "#f4f6fd"], ink: ["#17181c", "#c8a04f", "#f8f5ee"], berry: ["#a3154f", "#ffb199", "#fff3f3"], forest: ["#23492f", "#9ccc65", "#f4f8ec"], ocean: ["#0b4f6c", "#35c0cd", "#eef8fa"], coral: ["#c43d22", "#ffb347", "#fff4ec"], plum: ["#4a2370", "#e58fc5", "#faf3fb"], coffee: ["#4b2e1e", "#d08c4a", "#fbf3ea"], slate: ["#22303c", "#ff7a59", "#f3f5f7"], sky: ["#1259c3", "#59c7f3", "#f0f7ff"], mint: ["#0d6b5f", "#7ddcb5", "#effaf5"], rose: ["#8f3a52", "#e8a7a1", "#fdf4f2"], night: ["#101b3b", "#8fa8ff", "#f3f5ff"], brick: ["#8a2f1c", "#e8b98a", "#fcf4ec"], charcoal: ["#2a2a2e", "#ffcf33", "#faf9f5"] };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => {
    const c = hex(h).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contrast = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const hsl = (h, s, l) => {
    const a = s * Math.min(l, 1 - l), f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
    };
    return "#" + f(0) + f(8) + f(4);
  };
  const toHsl = (h) => {
    const c = hex(h).map((v) => v / 255), M = Math.max(...c), m = Math.min(...c), d = M - m, l = (M + m) / 2;
    let x = 0;
    if (d) x = M === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    return [x * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
  };
  function fromColour(c, other) {
    const h = toHsl(c);
    let l = Math.min(h[2], 0.46), main = c;
    const paper = hsl(h[0], Math.min(h[1], 0.55), 0.97);
    if (h[1] < 0.12 && h[2] > 0.75) main = "#1b1c20";
    else while (contrast(main, paper) < 5 && l > 0.08) {
      main = hsl(h[0], h[1], l);
      l -= 0.02;
    }
    let acc = other || (h[1] < 0.12 ? "#c8a04f" : hsl((h[0] + (h[0] > 20 && h[0] < 70 ? 190 : 38)) % 360, 0.78, 0.6));
    if (contrast(acc, main) < 2.6) {
      const a = toHsl(acc), m = toHsl(main);
      let al = a[2], ml = m[2];
      for (let i = 0; i < 30 && contrast(acc, main) < 2.6; i++) {
        if (al < 0.62) acc = hsl(a[0], a[1], al += 0.02);
        if (ml > 0.17) main = hsl(m[0], m[1], ml -= 0.01);
      }
    }
    return [main, acc, paper];
  }
  const COLOURS = {
    red: "#c62828",
    maroon: "#7a1f2b",
    burgundy: "#6d1a36",
    orange: "#e06a10",
    saffron: "#e8820c",
    yellow: "#e6b800",
    gold: "#b8862b",
    golden: "#b8862b",
    green: "#1f7a43",
    emerald: "#0f6b50",
    olive: "#6b7a2b",
    mint: "#2ba884",
    teal: "#0c7b7f",
    turquoise: "#12a5ab",
    blue: "#1f55c4",
    navy: "#14275c",
    "sky blue": "#2c9be0",
    cyan: "#0fa3c4",
    purple: "#6a2fa8",
    violet: "#6a3fc0",
    lilac: "#9a78d0",
    pink: "#d6336c",
    magenta: "#c2187e",
    rose: "#c2506c",
    brown: "#6b4226",
    beige: "#b59a6a",
    cream: "#c8ad7f",
    black: "#17181c",
    grey: "#4b5563",
    gray: "#4b5563",
    silver: "#7b8794",
    white: "#17181c",
    rojo: "#c62828",
    azul: "#1f55c4",
    verde: "#1f7a43",
    negro: "#17181c",
    amarillo: "#e6b800",
    dorado: "#b8862b",
    rosa: "#d6336c",
    morado: "#6a2fa8",
    rouge: "#c62828",
    bleu: "#1f55c4",
    vert: "#1f7a43",
    noir: "#17181c",
    rot: "#c62828",
    blau: "#1f55c4",
    "gr\xFCn": "#1f7a43",
    schwarz: "#17181c",
    lal: "#c62828",
    neela: "#1f55c4",
    hara: "#1f7a43",
    peela: "#e6b800",
    kala: "#17181c",
    "\u0932\u093E\u0932": "#c62828",
    "\u0928\u0940\u0932\u093E": "#1f55c4",
    "\u0939\u0930\u093E": "#1f7a43",
    "\u092A\u0940\u0932\u093E": "#e6b800",
    "\u0915\u093E\u0932\u093E": "#17181c",
    "\u0938\u0941\u0928\u0939\u0930\u093E": "#b8862b",
    "\u0A32\u0A3E\u0A32": "#c62828",
    "\u0A28\u0A40\u0A32\u0A3E": "#1f55c4",
    "\u0A39\u0A30\u0A3E": "#1f7a43",
    "\u0A15\u0A3E\u0A32\u0A3E": "#17181c",
    "\u0623\u062D\u0645\u0631": "#c62828",
    "\u0623\u0632\u0631\u0642": "#1f55c4",
    "\u0623\u062E\u0636\u0631": "#1f7a43",
    "\u0623\u0633\u0648\u062F": "#17181c",
    "\u0630\u0647\u0628\u064A": "#b8862b"
  };
  const coloursIn = (s) => {
    const t = " " + String(s).toLowerCase() + " ", out = [];
    Object.keys(COLOURS).sort((a, b) => b.length - a.length).forEach((c) => {
      const i = t.search(new RegExp("(^|[^\\p{L}])" + c + "($|[^\\p{L}])", "u"));
      if (i >= 0 && !out.some((o) => o.hex === COLOURS[c] || o.word.includes(c))) out.push({ word: c, at: i, hex: COLOURS[c] });
    });
    (t.match(/#[0-9a-f]{6}\b/g) || []).forEach((h) => out.push({ word: h, at: t.indexOf(h), hex: h }));
    return out.sort((a, b) => a.at - b.at).map((o) => o.hex);
  };
  const KINDS = [
    ["sweets", /\b(sweets?|mithai|misht?h?a+n|halwai|lad+oo?s?|lad+us?|jalebi|barfi|burfi|namkeen|desserts?|confectioner\w*|cand(y|ies)|patisserie)\b|मिठाई|मिष्ठान|स्वीट|ਮਿਠਾਈ|ਸਵੀਟ|مٹھائی|حلويات|甘味|菓子/i, "ladoo diya flower-lotus crown-simple cupcake star-four sparkle", "wine saffron emerald royal berry ink", "warm classic script heritage friendly elegant"],
    ["bakery", /\b(baker\w*|bakes?|breads?|cakes?|cup ?cakes?|pastr\w*|donuts?|cookies?|panader[ií]a|boulangerie|b[äa]ckerei)\b|बेकरी|مخبز/i, "wheat cupcake bread cake cookie grains chef-hat", "coffee brick rose saffron forest ink", "warm script friendly classic elegant modern"],
    ["coffee", /\b(coffee|caf[eé]s?|espresso|roast\w*|barista|kaffee)\b|कॉफी|कैफ़?े|ਕੈਫ਼?ੇ|قهوة|مقهى|кофе|コーヒー|カフェ|咖啡|커피/i, "coffee coffee-bean leaf sun-horizon mountains star-four", "coffee ink forest brick slate rose", "warm bold tall modern classic script"],
    ["tea", /\b(tea|chai|chaye?|teahouse)\b|चाय|ਚਾਹ|چائے|شاي/i, "tea-bag coffee leaf plant sun-horizon", "forest coffee saffron emerald wine", "warm script classic friendly heritage"],
    ["pizza", /\b(pizz\w+|italian)\b/i, "pizza fire chef-hat cheese", "coral wine forest ink brick", "bold script tall friendly warm"],
    ["burger", /\b(burgers?|fast ?food|fries|grill\w*|bbq|barbe\w+|kebab\w*|shawarma|tandoor\w*|chicken)\b/i, "hamburger fire campfire chef-hat pepper crown-simple", "coral charcoal brick saffron ink", "bold tall friendly modern tech"],
    ["ice cream", /\b(ice ?creams?|gelato|kulfi|popsicles?|frozen)\b/i, "ice-cream popsicle snowflake cherries", "berry sky mint coral plum", "friendly script bold modern warm"],
    ["pottery", /\b(potter\w*|ceramic\w*|stoneware|porcelain|clay|kilns?|töpfer\w*|keramik\w*|cer[aá]mica\w*|poterie\w*)\b/i, "vase clay-bowl flower-lotus fire drop hand-heart coffee sun-horizon", "coffee brick ink forest slate rose", "warm elegant heritage modern classic script"],
    ["food", /\b(restaurants?|resto|food\w*|kitchens?|dhaba|diner|eatery|cater\w*|bistro|chefs?|cook\w*|tiffin|biryani|curry|sushi|ramen|noodles?|tacos?|restaurante|comida)\b|ढाबा|रेस्टोरेंट|ਢਾਬਾ|ਰੈਸਟੋਰੈਂਟ|مطعم|ресторан|食堂|餐厅|レストラン/i, "chef-hat fork-knife bowl-steam cooking-pot fire bowl-food pepper", "wine saffron forest ink coral emerald", "classic warm tall script modern heritage"],
    ["flowers", /\b(florists?|flowers?|floral|bouquets?|blumen\w*|fleur\w*|flor(?:es|er[ií]a|ist[ea]s?)?|fiori|bloemen)\b|फूल|ਫੁੱਲ|پھول|زهور|ورود|цвет\w*|花/iu, "flower-tulip flower flower-lotus leaf butterfly plant heart sun", "rose forest emerald plum mint wine", "elegant script warm modern classic heritage"],
    ["personal", /\b(personal (?:brand\w*|website|page|logo|use|name)|freelanc\w*|influencer|content creator|creator|blogg?(?:er)?|vlogg?(?:er)?|speaker|life coach|myself|my (?:own )?name|personnel(?:le)? marque|marque personnelle|marca personal|pers[öo]nliche marke)\b|व्यक्तिगत|ਨਿੱਜੀ|شخصية|شخصي|ذاتی|личный бренд|個人|个人/i, "star-four sparkle crown-simple feather pen-nib sun-horizon diamonds-four", "ink night wine emerald plum charcoal", "elegant modern script heritage classic bold"],
    ["grocery", /\b(grocer\w*|supermarket|mart|kirana|vegetables?|fruits?|organic|green ?grocer\w*)\b/i, "basket carrot leaf orange avocado cherries shopping-cart-simple", "forest saffron mint coral emerald", "friendly modern bold warm tech"],
    ["farm", /\b(farms?|dairy|milk|agro|agricultur\w*|poultry|eggs?|harvest|kisan|honey)\b/i, "wheat barn cow leaf tractor sun-horizon plant windmill egg", "forest brick saffron emerald coffee", "warm bold tall classic friendly"],
    ["fish", /\b(fish\w*|sea ?food|prawns?|shrimps?|marine)\b/i, "fish shrimp anchor-simple waves boat", "ocean royal slate coral night", "bold tall warm modern classic"],
    ["bar", /\b(bars?|pubs?|beers?|brew\w*|wines?|winery|vineyards?|liquor|cocktails?|spirits?|distiller\w*)\b/i, "beer-stein wine martini cheers grains champagne", "ink wine forest charcoal plum", "heritage tall elegant bold classic"],
    ["barber", /\b(barbers?|beard\w*|gents|men'?s (salon|parlou?r|grooming))\b/i, "scissors crown-simple needle star-four", "ink wine slate brick royal", "heritage tall bold classic tech"],
    ["hair and beauty", /\b(salons?|hair\w*|beauty|parlou?rs?|spas?|nails?|make ?up|cosmetics?|skin ?care|lash\w*|brows?|massage|wellness)\b|सैलून|ਪਾਰਲਰ/i, "flower-lotus scissors sparkle flower drop butterfly hair-dryer leaf", "rose plum ink mint berry coffee", "elegant script warm modern classic heritage"],
    ["fashion", /\b(fashions?|boutiques?|cloth\w*|garments?|(?:hand)?bags?|purses?|leather\w*|apparel|tailor\w*|dress\w*|sarees?|suits?|textiles?|fabrics?|embroider\w*|designer wear|collections?)\b/i, "dress coat-hanger needle scissors butterfly handbag yarn", "ink rose plum wine emerald", "elegant heritage script modern classic warm"],
    ["jewellery", /\b(jewel\w*|diamonds?|gold(smith)?|gems?|rings?|watches)\b/i, "gem crown crown-simple diamonds-four watch sparkle", "ink wine emerald royal plum", "elegant heritage classic script warm"],
    ["shoes", /\b(shoes?|sneakers?|footwear|boots?|sandals?)\b/i, "sneaker boot high-heel lightning", "charcoal coral ink royal slate", "bold tall tech modern friendly"],
    ["gym", /\b(gyms?|fitness|cross ?fit|workouts?|body ?build\w*|boxing|martial|karate|mma)\b/i, "barbell lightning boxing-glove fire mountains shield-star", "charcoal coral ink royal forest", "tall bold tech modern heritage"],
    ["yoga", /\b(yoga|meditat\w*|mindful\w*|pilates|ayurved\w*|healing|reiki)\b/i, "flower-lotus person-simple-tai-chi leaf sun-horizon yin-yang moon-stars", "mint plum forest rose saffron", "elegant warm modern script classic"],
    ["sport", /\b(sports?|cricket|football|soccer|basketball|tennis|badminton|club|league|racing|cycling|swim\w*|golf|athletics?)\b/i, "trophy soccer-ball medal basketball shield-star lightning flag-pennant person-simple-run", "royal coral forest charcoal night", "tall bold tech modern heritage"],
    ["dentist", /\b(dent\w+|teeth|tooth|orthodon\w*|smiles?)\b/i, "tooth smiley sparkle shield-check heart", "sky mint ocean royal slate", "modern friendly warm tech classic"],
    ["health", /\b(clinics?|doctors?|dr\.?|medical|medic\w*|hospitals?|health\w*|pharmac\w*|chemists?|physio\w*|nurs(?:e|es|ing)|care|ayush|eye|optic\w*)\b|अस्पताल|ਹਸਪਤਾਲ|عيادة/i, "heartbeat first-aid stethoscope heart hand-heart shield-check leaf pill", "ocean mint sky royal emerald", "modern warm friendly tech classic"],
    ["pets", /\b(pets?|dogs?|cats?|vets?|veterinar\w*|puppy|puppies|kennel|groom\w*)\b/i, "paw-print dog cat bone heart rabbit", "coral mint saffron sky slate", "friendly bold warm modern script"],
    ["cleaning", /\b(clean\w*|laundry|wash\w*|housekeep\w*|maids?|sanit\w*|dry ?clean\w*)\b/i, "sparkle broom spray-bottle drop washing-machine house-line", "sky mint ocean royal forest", "friendly modern bold tech warm"],
    ["plumbing", /\b(plumb\w*|pipes?|drain\w*|water\w*|heating|hvac|boilers?)\b/i, "drop wrench gear-six waves fire toolbox", "royal ocean coral slate charcoal", "bold tall tech modern friendly"],
    ["electric", /\b(electric\w*|power|volt\w*|wiring|solar|energy|batter(y|ies))\b/i, "lightning plug solar-panel sun lightbulb lightning-a", "charcoal royal coral forest slate", "tech bold tall modern friendly"],
    ["building", /\b(construct\w*|build\w*|contract\w*|civil|cement|bricks?|roof\w*|renovat\w*|carpent\w*|wood\w*|steel|hardware|tools?|handyman|repairs?|welding|paint\w*|tiles?|flooring)\b/i, "hammer hard-hat house-line crane-tower wrench wall paint-roller toolbox", "slate charcoal brick coral royal forest", "bold tall tech modern heritage"],
    ["homes", /\b(real ?estate|propert\w*|realt\w*|homes?|houses?|apartments?|developers?|architect\w*|interiors?|decor|furniture|housing|estates?)\b/i, "house-simple buildings key door armchair compass-tool lamp mountains", "ink slate emerald brick royal coffee", "elegant modern classic tall heritage warm"],
    ["garden", /\b(gardens?|landscap\w*|plants?|nurser(y|ies)|lawn|trees?|botanic\w*)\b/i, "plant flower-tulip leaf tree flower potted-plant sun", "forest rose emerald mint plum", "warm script elegant friendly classic"],
    ["taxi and transport", /\b(tax\w*i|cabs?|transport\w*|logistics?|couriers?|deliver\w*|cargo|truck\w*|moving|movers|packers|shipping|freight|limo\w*|chauffeur)\b/i, "truck taxi package paper-plane-tilt road-horizon steering-wheel lightning", "charcoal royal coral slate night", "bold tech tall modern friendly"],
    ["cars", /\b(cars?|auto\w*|motors?|garage|mechanics?|tyres?|tires?|bikes?|motorcycles?|detailing|vehicles?)\b/i, "car-profile steering-wheel gear-six wrench motorcycle tire shield-star", "charcoal coral slate royal ink", "tall bold tech modern heritage"],
    ["travel", /\b(travel\w*|tours?|tourism|trips?|holidays?|visas?|flights?|airlines?|adventures?|immigration|hotels?|resorts?|hostels?|stays?|villas?)\b/i, "airplane-tilt compass tree-palm mountains globe-hemisphere-west sun-horizon map-pin bed", "ocean saffron royal night coral emerald", "modern warm classic tall script elegant"],
    ["school", /\b(schools?|academ\w*|college|university|institute|tuitions?|coaching|classes|tutor\w*|educat\w*|learning|training|courses?)\b|विद्यालय|स्कूल|ਸਕੂਲ|مدرسة/i, "graduation-cap book-open student pen-nib shield-star lightbulb", "royal wine forest night saffron", "heritage classic modern warm friendly"],
    ["children", /\b(kids?|child\w*|bab(y|ies)|day ?care|playschool|toys?|kindergarten|play)\b/i, "balloon rainbow puzzle-piece smiley baby rocket-launch star", "sky coral plum mint saffron", "friendly bold script warm modern"],
    ["music", /\b(music\w*|bands?|djs?|(?:recording|music|sound) studios?|records?|sound|audio|podcasts?|radio|singers?|guitars?)\b/i, "music-notes microphone-stage headphones guitar disco-ball piano-keys radio", "night plum coral ink charcoal", "bold tall tech elegant script"],
    ["photography", /\b(photo\w*|films?|video\w*|cinema\w*|media|productions?|weddings? films?)\b/i, "camera film-slate eye video-camera sparkle sun-horizon", "ink slate rose coral night", "elegant modern tall script heritage"],
    ["events", /\b(events?|weddings?|part(y|ies)|decorat\w*|celebrat\w*|marriage|shaadi|banquets?)\b/i, "confetti champagne heart flower balloon sparkle crown-simple", "rose wine plum ink emerald", "script elegant classic warm heritage"],
    ["technology", /\b(tech\w*|software|apps?|ai|it|digital|web|cyber\w*|data|cloud|computers?|laptops?|mobiles?|phones?|electronics?|gadgets?|robot\w*|startups?|saas|code|coding|labs?)\b/i, "circuitry cpu cube lightning code hexagon rocket-launch circles-three-plus", "night royal ink plum ocean slate", "tech modern bold tall friendly"],
    ["money and law", /\b(financ\w*|account\w*|tax|insur\w*|banks?|loans?|invest\w*|capital|wealth|law\w*|legal|advocates?|attorneys?|notary|audit\w*|trad(ing|ers?)|exports?|imports?|enterprises?)\b/i, "scales bank chart-line-up shield-check handshake globe-hemisphere-west lighthouse", "night ink royal emerald wine slate", "heritage elegant classic modern tech"],
    ["marketing", /\b(marketing|advert\w*|agency|agencies|brand\w*|consult\w*|media|pr|creative|design\w*|print\w*|graphics?)\b/i, "megaphone lightbulb target pen-nib palette paper-plane-tilt star-four", "coral ink night plum slate", "modern bold tech elegant tall"],
    ["community", /\b(church|temple|mandir|gurdwara|mosque|charity|foundation|trust|ngo|society|community|volunteers?|ministry)\b/i, "hands-praying hand-heart sun-horizon heart peace leaf users-three", "royal saffron emerald wine plum", "warm heritage classic modern friendly"],
    ["games", /\b(gam(es?|ing|ers?)|esports?|toys?|play)\b/i, "game-controller lightning trophy crown-simple rocket-launch", "plum night coral charcoal royal", "tech bold tall friendly modern"],
    ["security", /\b(security|guards?|protect\w*|cctv|locks?|safety)\b/i, "shield-check lock-key eye shield-star fingerprint", "night slate charcoal royal ink", "bold tech tall heritage modern"],
    ["books", /\b(books?|library|publish\w*|authors?|stationer\w*|writers?)\b/i, "book-open books pen-nib feather scroll", "wine forest night coffee ink", "classic warm heritage elegant modern"],
    ["art", /\b(arts?|artists?|galler(?:y|ies)|tattoos?|illustrat\w*|sculpt\w*|studios?)\b/i, "palette paint-brush star-four flower eye sparkle pen-nib", "ink plum coral night rose slate", "elegant modern bold script tall classic"],
    ["shop", /\b(shops?|stores?|market|bazaar|retail|e-?commerce|wholesale|gifts?|handmade|crafts?)\b/i, "shopping-bag storefront star-four gift basket", "coral royal emerald ink saffron", "modern friendly bold warm classic"]
  ];
  const ANY = ["", "star-four diamonds-four sparkle hexagon circles-three-plus infinity crown-simple leaf sun-horizon mountains waves", "ink royal emerald coral night wine slate", "modern elegant bold warm heritage tech classic script"];
  const words = (s) => s.split(" ");
  function kindOf(s) {
    const k = KINDS.find((k2) => k2[1].test(s));
    return k ? { kind: k[0], syms: words(k[2]).filter((n) => sym[n]), pals: words(k[3]), types: words(k[4]) } : null;
  }
  const anyKind = () => ({ kind: "", syms: words(ANY[1]).filter((n) => sym[n]), pals: words(ANY[2]), types: words(ANY[3]) });
  function findSym(q) {
    const ws = String(q).toLowerCase().split(/[^\p{L}\d]+/u).filter((w) => w.length > 2).map((w) => w.replace(/(ies)$/, "y").replace(/([^s])s$/, "$1"));
    if (!ws.length) return [];
    const out = [];
    Object.keys(sym).forEach((n) => {
      let p = 0;
      const parts = n.split("-"), tags = sym[n][1].split(" ");
      ws.forEach((w) => {
        if (n === w) p += 9;
        else if (parts.includes(w)) p += 6;
        else if (tags.some((t) => t === w || t === w + "s")) p += 4;
        else if (w.length > 3 && (n.includes(w) || tags.some((t) => t.startsWith(w)))) p += 2;
      });
      if (p) out.push([p, n]);
    });
    return out.sort((a, b) => b[0] - a[0]).map((o) => o[1]);
  }
  const LOGO = /\blogos?\b|\blogo[- ]?(design|mark|type)\w*|\blogotip\w*|\bbrand ?mark\b|लोगो|ਲੋਗੋ|ਲੋਗੌ|لوگو|لوجو|شعار|логотип|标志|徽标|商标|ロゴ|লোগো/i;
  const SITE = /\b(web ?-?sites?|web ?pages?|landing ?pages?|home ?pages?|pagina web|sitio web|site web|webseite)\b|वेबसाइट|ਵੈੱਬਸਾਈਟ|موقع/i;
  function asks(text, hasSite) {
    const s = String(text || ""), t = s.toLowerCase();
    if (!LOGO.test(s) || s.length > 900) return false;
    if (/^\s*(how|what|why|where|who|when|which|explain|tell me|is|are|should|does|do i|write|summar\w+|translate)\b/i.test(t)) return false;
    if (/\b(change|edit|update|fix|redo)\b[^.!?\n]{0,20}\blogo/i.test(t) && !/\bfor\b|\bnew\b/i.test(t)) return false;
    if (/\b(code|css|html|component|function|script|api|prompt)\b/i.test(t) && !/\b(design|draw)\b/i.test(t)) return false;
    if (/\b(photo|picture|image|screenshot|pdf|video|slide\w*|poster|flyer|banner|business card|menu)\b.{0,30}\blogo|\blogo\b.{0,20}\b(from|in|on) (the|this|my) (photo|picture|image|screenshot|pdf|video)/i.test(t)) return false;
    if (/\b(add|put|place|insert|use|upload|show|move|resize|remove|delete|hide|centre|center|enlarge|shrink|swap|replace|attach\w*)\b[^.!?\n]{0,40}\blogo/i.test(t) && !/\b(design|create|draw|generate|new logo)\b/i.test(t)) return false;
    if (hasSite && /\b(bigger|smaller|larger|left|right|header|footer|top|page|site)\b/i.test(t) && !/\b(design|create|draw|generate|new)\b/i.test(t)) return false;
    if (SITE.test(s) && !/\blogo\b[^.!?\n]{0,14}\b(for|of|para|pour)\b/i.test(t) && !/\b(just|only)\b[^.!?\n]{0,24}\blogo/i.test(t) && !/\b(not|no|don'?t|without)\b[^.!?\n]{0,24}\b(web|site|page)/i.test(t)) return false;
    return true;
  }
  const TRADE = /^(sweets?|mithai|bakery|bakers|bakes|cakes?|coffee|caf[eé]|tea|chai|restaurant|kitchen|dhaba|diner|bistro|grill|pizza|pizzeria|foods?|catering|caterers|bar|pub|brewery|winery|salon|spa|parlou?r|barbers?|barbershop|beauty|hair|nails|studios?|boutique|fashions?|clothing|tailors?|textiles?|jewell?ers|jewell?ery|jewelry|shoes|footwear|gym|fitness|yoga|club|academy|school|college|institute|classes|coaching|clinic|dental|dentistry|hospital|pharmacy|medical|healthcare|pets?|vets?|cleaning|cleaners|laundry|plumbing|plumbers|heating|electric|electricals?|electrician|solar|energy|constructions?|builders|building|contractors|roofing|carpentry|hardware|interiors?|furniture|homes|properties|property|realty|estates?|architects?|architecture|gardens?|gardening|landscaping|florists?|flowers|transport|logistics|couriers?|taxi|cabs|movers|motors|autos?|garage|cars|tours|travels?|holidays|hotels?|resort|events?|weddings?|photography|photos|films|media|productions?|music|records|tech|technology|technologies|software|digital|labs?|systems|solutions|services|consulting|consultants|consultancy|advisors|associates|partners|law|legal|finance|financial|capital|insurance|accounting|traders?|trading|exports?|imports?|enterprises?|industries|group|marketing|agency|design|designs|printing|prints|security|books|bookshop|store|stores|shop|mart|market|supermarket|grocery|farms?|dairy|organics?|company|co|inc|ltd|llc|foundation|trust|society)$/i;
  const SMALL = /^(and|the|of|for|by|at|in|on|de|la|el|y|et|und|a|&)$/i;
  const title = (s) => {
    s = s.trim().replace(/\s+/g, " ");
    if (/[a-z][A-Z]/.test(s) || s === s.toUpperCase()) return s;
    return s.split(" ").map((w, i) => i && SMALL.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };
  const TAIL = /\s*(?:[.!?;\n]|,|\s[-–—]\s|\b(?:with|using|that|which|who|where|it|please|pls|plz|in (?:a |the )?(?:\w+ )?(?:colou?rs?|style|font|red|blue|green|gold|black|white|pink|purple|orange|yellow|brown)|and (?:the |its )?(?:colou?r|slogan|tagline|use|make|add|include)|i want|i need|we (?:are|sell|make|do)|thanks?|thank you|make it|should|but|because|only|just|not? an?|since|est\.?|established)\b).*$/is;
  function nameIn(text) {
    const row = /(?:^|\n)[^\n:：]{0,40}\bname\b[^\n:：]{0,30}[:：]\s*([^\n]{2,80})/i.exec(String(text));
    if (row) return { name: row[1].trim().replace(/^["“']+|["”'.,;]+$/g, ""), sure: true };
    const s = String(text).replace(/\s+/g, " ").trim(), tidy = (x) => {
      x = x.replace(TAIL, "").replace(/^(?:(?:my|our|the|an?|new|small|local|personal|family|business|company|shop|store|brand|website|web ?site|page|app|youtube|instagram|tiktok|channel|account|startup|called|named|name is|name|is)(?=[\s:–—-])|[:\s–—-])+/, "").replace(/\b(logos?|design|business logo)\b\s*$/i, "").replace(/^[\s"'“”«»:–—-]+|[\s"'“”«»:,–—-]+$/g, "").trim();
      return x;
    };
    let m = /["“«„]([^"”»“]{2,60})["”»“]/.exec(s);
    if (m) return { name: m[1].trim(), sure: true };
    m = /\b(?:called|named|name(?:d)? is|name\s*[:=]|(?:brand|business|company|shop|store) name(?: is)?\s*:?)\s+(.{2,80})/i.exec(s);
    if (m) {
      const n = tidy(m[1]);
      if (n) return { name: n, sure: true };
    }
    m = /\blogos?\b.*?\b(?:business|shop|company|brand|store|restaurant|caf[eé]|salon|startup|app|website)?\s*[-–—:]\s*(.{2,80})/i.exec(s);
    if (m) {
      const n = tidy(m[1]);
      if (n && !/^(it|make|use|i|we)\b/i.test(n)) return { name: n, sure: true };
    }
    m = /\blogos?\b(?:\s+design)?\s+(?:for|of)\s+(.{2,90})/i.exec(s);
    if (m) {
      const n = tidy(m[1]);
      if (n) {
        const w = n.split(" "), rest = w.filter((x) => !TRADE.test(x) && !SMALL.test(x) && !/^(business|shop|company|brand|store|startup|own|personal|new|family|website|app|place|firm|youtube|channel|online|team|project)$/i.test(x));
        return { name: n, sure: rest.length > 0 && (/[A-Z]/.test(n) || w.length <= 4), generic: !rest.length };
      }
    }
    m = /^(?:please\s+)?(?:(?:can|could|would) you\s+)?(?:design|make|create|draw|generate|do|give|get|build|i (?:want|need)|need|want)?\s*(?:me|us)?\s*(?:an?|the|my|our|some)?\s*(.{2,60}?)\s+logos?\b/i.exec(s);
    if (m) {
      const n = tidy(m[1]);
      if (n && !/^(i|we|it|this|that|you|he|she|they|just|only|please|ok|yes|no|so|and|but)\b|\b(ask\w*|want\w*|need\w*|said|told|wrong)\b/i.test(n) && !/^(nice|good|great|modern|simple|cool|professional|new|best|beautiful|minimal\w*|creative|unique|free|business|company|brand|different|another|better|more|real|custom|luxury|premium|some|few|\d+|an?)(\s+\S+)?$/i.test(n)) return { name: n, sure: /[A-Z]/.test(n) && n.split(" ").length < 6 };
    }
    return { name: "", sure: false };
  }
  function lineIn(text) {
    const m = /\b(?:slogan|tag ?line|motto|subtitle)\b(?:\s+is|\s*[:=-])?\s*["“']?([^"”'\n.!?]{3,60})/i.exec(String(text));
    if (m) return m[1].trim();
    const y = /\b(?:since|est\.?|established(?: in)?)\s*(\d{4})\b/i.exec(String(text));
    return y ? "Since " + y[1] : "";
  }
  const MOODS = [[/\b(modern|clean|minimal\w*|simple|simpler)\b/i, "modern tech elegant"], [/\b(luxur\w*|premium|elegant|classy|royal|high[- ]end)\b/i, "elegant heritage classic"], [/\b(classic|traditional|vintage|retro|old|heritage)\b/i, "heritage classic warm"], [/\b(bold|strong|powerful|thick)\b/i, "bold tall tech"], [/\b(fun|friendly|playful|cute|kids?|round\w*)\b/i, "friendly script bold"], [/\b(hand ?written|script|cursive|signature|handmade)\b/i, "script elegant warm"], [/\b(tech\w*|futuristic|digital)\b/i, "tech modern bold"]];
  const moodIn = (s) => {
    const m = MOODS.find((m2) => m2[0].test(s));
    return m ? words(m[1]) : null;
  };
  const plain = (s) => {
    let t = " " + s + " ";
    Object.keys(COLOURS).sort((a, b) => b.length - a.length).forEach((c) => {
      t = t.replace(new RegExp("(^|[^\\p{L}])" + c + "(?=$|[^\\p{L}])", "giu"), "$1 ");
    });
    return t;
  };
  function brief(text, ai) {
    const form = ai && ai.form;
    if (form) text = [form.kind, form.wish].filter(Boolean).join(". ");
    const n = form ? { name: form.biz } : ai && ai.name ? { name: ai.name } : nameIn(text), name = n.generic ? "" : title(n.name || ""), all = plain(text + " " + (ai && ai.kind || "")), told = (name ? all.split(n.name).join(" ") : all).replace(/\b(design(ed|ing)?|creat(e|ed|ive|ing)|make|draw|generate|business|company|professional|work|online)\b/gi, " "), k = (form && form.kind ? kindOf(plain(form.kind)) : null) || kindOf(told.replace(/(personal )?\bbrand(ing)?\b/gi, (m, p) => p ? m : " ")) || kindOf(name + " ") || kindOf(all) || anyKind(), known = !!k.kind;
    let syms = k.syms.slice();
    const wish = /\bwith (?:an? |the )?([^.,!?\n]{3,60})/i.exec(text);
    const asked = [].concat(ai && ai.symbols || []).concat(wish ? [wish[1]] : form && form.wish ? [form.wish] : []).map(plain).flatMap((w) => findSym(w).slice(0, 2));
    if (asked.length) syms = asked.concat(syms).filter((x, i, a) => a.indexOf(x) === i);
    const cs = coloursIn(text.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), " ") + " " + (ai && ai.colours || []).join(" ")), mood = moodIn(text.replace(name, " ") + " " + (ai && ai.style || ""));
    const L = { v: 1, name, line: lineIn(text) || ai && ai.line || "", kind: k.kind, known, syms: syms.slice(0, 14), pals: k.pals, types: mood ? mood.concat(k.types).filter((x, i, a) => a.indexOf(x) === i).slice(0, 5) : k.types, page: 0, seed: hash(name.toLowerCase()) };
    if (cs.length) L.own = fromColour(cs[0], cs[1]);
    return L;
  }
  const hash = (s) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return h >>> 0;
  };
  const rnd = (seed) => () => {
    seed = seed + 1831565813 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  function split(L) {
    const w = L.name.split(" ");
    let i = w.length;
    while (i > 1 && (TRADE.test(w[i - 1].replace(/[.,]/g, "")) || SMALL.test(w[i - 1])) && w.length - i < 2) i--;
    if (i < w.length && SMALL.test(w[i]) && i + 1 < w.length) {
    }
    while (i > 1 && SMALL.test(w[i - 1])) i--;
    const big = w.slice(0, i).join(" "), small2 = w.slice(i).join(" ");
    return { big, small: small2 };
  }
  const initials = (s) => {
    const w = s.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[ -]/).filter((x) => x && !SMALL.test(x));
    return (w.length > 1 ? w.slice(0, 3).map((x) => [...x][0]) : [...w[0] || "K"].slice(0, 1)).join("").toUpperCase();
  };
  const ORDER = ["seal", "stack", "side", "sign", "word", "mono"], LAYOUTS = ["seal", "stack", "side", "sign", "word", "mono", "tile"], LAYOUT_NAME = { seal: "Round seal", stack: "Symbol on top", side: "Symbol beside", sign: "Shop sign", word: "Words", mono: "Initials", tile: "App icon" };
  const FITS = { seal: "heritage modern bold tall classic friendly tech", sign: "classic heritage tall warm bold script friendly", word: "script elegant warm classic heritage modern bold", mono: "elegant heritage classic modern warm bold tech" };
  function page(L) {
    const R = rnd(L.seed + L.page * 7919), shuffle = (a) => {
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const own = L.kind === "personal", lay = own ? L.page % 2 ? ["word", "sign", "mono", "side", "tile", "seal"] : ["mono", "word", "side", "stack", "sign", "seal"] : L.page % 2 ? ["sign", "side", "word", "seal", "tile", "stack"] : ORDER, turn = L.page, pals = L.pals.slice(turn % L.pals.length).concat(L.pals.slice(0, turn % L.pals.length)), used = [], tones = L.page % 2 ? ["light", "dark", "white", "dark", "light", "white"] : ["light", "dark", "white", "light", "dark", "white"];
    const cands = turn ? shuffle(L.types.concat(TYPES.filter((t) => !L.types.includes(t)).slice(0, turn > 2 ? 6 : 2))) : L.types;
    return lay.map((l, i) => {
      const fit = FITS[l] ? words(FITS[l]) : TYPES;
      let f = cands.find((t) => fit.includes(t) && !used.includes(t)) || cands.find((t) => !used.includes(t)) || cands[i % cands.length];
      used.push(f);
      return { l, f, s: L.syms[(i + turn * 5) % L.syms.length], p: L.own ? i % 3 === 2 && !L.fixed ? "@" + L.pals[i % L.pals.length] : "own" : pals[i % pals.length], t: tones[i] };
    });
  }
  const palOf = (L, o) => o.c || (o.p === "own" ? L.own : PAL[String(o.p).replace("@", "")]) || PAL.ink;
  const put = (d, x, y, fill) => `<path transform="translate(${r1(x)} ${r1(y)})" fill="${fill}" d="${d}"/>`;
  const symbol = (n, cx, cy, size, fill) => sym[n] ? `<path transform="translate(${r1(cx - size / 2)} ${r1(cy - size / 2)}) scale(${(size / 256).toFixed(4)})" fill="${fill}" fill-rule="evenodd" d="${sym[n][0]}"/>` : "";
  const caps = (f, s) => NOCAPS[f] ? s : s.toUpperCase();
  function wrap(s, max) {
    const w = s.split(" ");
    if (s.length <= max || w.length < 2) return [s];
    let best = null;
    for (let n = 2; n <= Math.min(3, w.length); n++) {
      const go = (from, left, acc) => {
        if (left === 1) {
          const rows = acc.concat([w.slice(from).join(" ")]), long = Math.max(...rows.map((r) => r.length));
          if (!best || long < best.long - (rows.length > best.rows.length ? 2 : 0)) best = { rows, long };
          return;
        }
        for (let i = from + 1; i <= w.length - left + 1; i++) go(i, left - 1, acc.concat([w.slice(from, i).join(" ")]));
      };
      go(0, n, []);
      if (best.long <= max) break;
    }
    return best.rows;
  }
  function block(f, rows, size, max, cx, y, fill, left, track) {
    let ls = rows.map((r) => line(f, r, size, track));
    const w = Math.max(...ls.map((l) => l.w));
    if (w > max) {
      size *= max / w;
      ls = rows.map((r) => line(f, r, size, track));
    }
    let d = "", base = y;
    const cap = ls[0].cap, gap = size * (f === "script" ? 1 : cap / size < 0.65 ? 0.98 : 1.02);
    base += Math.max(cap, rows.length > 1 || !CAPS[f] ? Math.min(-ls[0].top, cap * 1.12) : cap);
    let x0 = 1e9, x1 = -1e9, low = base, foot = base;
    const other = rows.some((r) => !has(f, r));
    if (other) base = foot = y - ls[0].top;
    ls.forEach((l, i) => {
      if (i) foot = other ? Math.max(foot + gap * 0.8, foot + ls[i - 1].low - l.top + size * 0.14) : foot + gap;
      const x = left ? cx : cx - l.w / 2, yy = foot;
      d += put(l.d, x, yy, fill);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x + l.w);
      low = yy + (i === ls.length - 1 ? Math.max(0, l.low) : 0);
    });
    return { d, x0, x1, y0: y, y1: low, size, cap };
  }
  function small(f, s, size, cx, y, fill, rule, ruleFill, left, max) {
    if (!s) return { d: "", x0: cx, x1: cx, y1: y };
    const face = NOCAPS[f] ? "modern" : f, tr = has(face, s) ? 0.2 : 0;
    let l = line(face, has(face, s) ? s.toUpperCase() : s, size, tr);
    if (max && l.w > max) {
      size *= max / l.w;
      l = line(face, has(face, s) ? s.toUpperCase() : s, size, tr);
    }
    const h = Math.max(l.cap, -l.top), x = left ? cx : cx - l.w / 2;
    let d = put(l.d, x, y + h, fill), x0 = x, x1 = x + l.w;
    if (rule) {
      const m = y + h - l.cap / 2, g = size * 0.7;
      d += `<path d="M${r1(x - g - rule)} ${r1(m)}H${r1(x - g)}M${r1(x1 + g)} ${r1(m)}H${r1(x1 + g + rule)}" stroke="${ruleFill}" stroke-width="${r1(Math.max(1.6, size * 0.09))}" fill="none"/>`;
      x0 -= g + rule;
      x1 += g + rule;
    }
    return { d, x0, x1, y1: y + h + Math.max(0, l.low) };
  }
  const spark = (x, y, r, fill) => `<path fill="${fill}" d="M${r1(x)} ${r1(y - r)}Q${r1(x + r * 0.18)} ${r1(y - r * 0.18)} ${r1(x + r)} ${r1(y)}Q${r1(x + r * 0.18)} ${r1(y + r * 0.18)} ${r1(x)} ${r1(y + r)}Q${r1(x - r * 0.18)} ${r1(y + r * 0.18)} ${r1(x - r)} ${r1(y)}Q${r1(x - r * 0.18)} ${r1(y - r * 0.18)} ${r1(x)} ${r1(y - r)}Z"/>`;
  const squircle = (x, y, s, fill) => {
    const k = s * 0.03, r = s * 0.27;
    return `<path fill="${fill}" d="M${r1(x + r)} ${r1(y)}H${r1(x + s - r)}C${r1(x + s - k)} ${r1(y)} ${r1(x + s)} ${r1(y + k)} ${r1(x + s)} ${r1(y + r)}V${r1(y + s - r)}C${r1(x + s)} ${r1(y + s - k)} ${r1(x + s - k)} ${r1(y + s)} ${r1(x + s - r)} ${r1(y + s)}H${r1(x + r)}C${r1(x + k)} ${r1(y + s)} ${r1(x)} ${r1(y + s - k)} ${r1(x)} ${r1(y + s - r)}V${r1(y + r)}C${r1(x)} ${r1(y + k)} ${r1(x + k)} ${r1(y)} ${r1(x + r)} ${r1(y)}Z"/>`;
  };
  function roles(p, t) {
    return t === "dark" ? { bg: p[0], ink: p[2], shape: p[1], on: contrast(p[1], p[0]) >= 3 ? p[0] : "#111111", acc: p[1], in: p[0] } : { bg: t === "white" ? "#ffffff" : p[2], ink: p[0], shape: p[0], on: p[2], acc: contrast(p[1], t === "white" ? "#ffffff" : p[2]) >= 1.9 ? p[1] : p[0], in: p[1] };
  }
  const DRAW = {
    seal(f, w, o, c) {
      const up = (s) => s.toUpperCase(), top = up(w.small || w.line ? w.big : w.big), bot = up(w.small || w.line || ""), rows = has(f, top) && has(f, bot) && !NOCAPS[f];
      if (!rows) return DRAW.sign(f, w, o, c);
      let size = 52, tr = 0.07, a = around(f, top, size, tr, 147);
      const lim = bot ? 3.35 : 4.3;
      if (a.turn > lim) {
        size = Math.max(26, size * lim / a.turn);
        a = around(f, top, size, tr, 147 + (52 - size) * 0.3);
      }
      let bs = Math.min(size, 38), b = bot ? around(f, bot, bs, 0.12, 150, true) : null;
      const left = Math.min(5.7 - a.turn, 2.3);
      if (b && b.turn > left) {
        bs *= left / b.turn;
        b = around(f, bot, bs, 0.12, 152, true);
      }
      let d = `<circle r="208" fill="${c.shape}"/><circle r="197" fill="none" stroke="${c.in}" stroke-width="3"/><circle r="128" fill="none" stroke="${c.in}" stroke-width="3"/><path fill="${c.on}" d="${a.d}"/>`;
      const half = a.turn / 2, bh = b ? b.turn / 2 : 0;
      if (b) {
        d += `<path fill="${c.in}" d="${b.d}"/>`;
        const mid = (half + (Math.PI - bh)) / 2;
        if (Math.PI - bh - half > 0.34) for (const s of [-1, 1]) d += spark(s * 163 * Math.sin(mid), -163 * Math.cos(mid), 10, c.in);
      } else {
        const free = Math.PI - half, n = free > 0.7 ? 3 : free > 0.3 ? 1 : 0;
        for (let i = 0; i < n; i++) {
          const t = Math.PI + (i - (n - 1) / 2) * 0.24;
          d += spark(163 * Math.sin(t), -163 * Math.cos(t), i === (n - 1) / 2 ? 13 : 8, c.in);
        }
      }
      d += symbol(o.s, 0, 0, o.s ? 158 : 0, c.on);
      return { d, box: [-208, -208, 208, 208], round: true };
    },
    stack(f, w, o, c) {
      let d = "", y = 0;
      if (o.s) {
        d += symbol(o.s, 0, 62, 132, c.acc === c.ink ? c.ink : c.acc);
        y = 154;
      }
      const b = block(f, wrap(caps2(f, w.big), 15), 78, 430, 0, y, c.ink, false, CAPS[f] ? 0.04 : 0);
      d += b.d;
      let x0 = Math.min(-66, b.x0), x1 = Math.max(66, b.x1), y1 = b.y1;
      const s = w.small || w.line;
      if (s) {
        const m = small(f, s, 27, 0, y1 + 26, c.ink, Math.max(24, Math.min(64, (b.x1 - b.x0) * 0.16)), c.acc, false, Math.max(300, b.x1 - b.x0));
        d += m.d;
        y1 = m.y1;
        x0 = Math.min(x0, m.x0);
        x1 = Math.max(x1, m.x1);
      }
      if (w.small && w.line) {
        const m = small(f, w.line, 17, 0, y1 + 20, c.ink);
        d += m.d;
        y1 = m.y1;
        x0 = Math.min(x0, m.x0);
        x1 = Math.max(x1, m.x1);
      }
      return { d, box: [x0, o.s ? -4 : 0, x1, y1] };
    },
    side(f, w, o, c) {
      const S = o.s ? 168 : 0;
      let d = o.s ? squircle(0, 0, S, c.shape) + symbol(o.s, S / 2, S / 2, S * 0.66, c.on) : "";
      const x = S ? S + 34 : 0, rows = wrap(caps2(f, w.big), 7), s = w.small || w.line;
      let size = rows.length > 2 ? 56 : rows.length > 1 ? 70 : 92, t = block(f, rows, size, 460, x, 0, c.ink, true, CAPS[f] ? 0.03 : 0), m = s ? small(f, s, rows.length > 1 ? 23 : 27, x + 2, t.y1 + 18, c.acc !== c.ink && contrast(c.acc, c.bg) >= 3 ? c.acc : c.ink, 0, "", true, Math.max(260, t.x1 - t.x0)) : null;
      const h = m ? m.y1 : t.y1, dy = S ? (S - h) / 2 : 0;
      d += `<g transform="translate(0 ${r1(dy)})">${t.d}${m ? m.d : ""}</g>`;
      return { d, box: [0, Math.min(0, dy), Math.max(t.x1, m ? m.x1 : 0), Math.max(S, dy + h)] };
    },
    sign(f, w, o, c) {
      const W = 330, pad = 34;
      let y = o.s ? 172 : 92, d = "";
      const b = block(f, wrap(caps2(f, w.big), 10), 66, W - pad * 2 - 8, 0, y, c.on, false, CAPS[f] ? 0.03 : 0);
      let y1 = b.y1;
      const s = w.small || w.line;
      let m = null;
      if (s) {
        m = small(f, s, 22, 0, y1 + 22, c.in, 24, c.in, false, W - pad * 2 - 80);
        y1 = m.y1;
      }
      let z = null;
      if (w.small && w.line) {
        z = small(f, w.line, 14, 0, y1 + 16, c.on, 0, "", false, W - pad * 2 - 20);
        y1 = z.y1;
      }
      const H = y1 + 48, arch = (g, k) => `M${-W / 2 + g} ${H - g}V${W * 0.4}C${-W / 2 + g} ${W * 0.13} ${-W * 0.23} ${g} 0 ${g}C${W * 0.23} ${g} ${W / 2 - g} ${W * 0.13} ${W / 2 - g} ${W * 0.4}V${H - g}Q${W / 2 - g} ${H - g} ${W / 2 - g - k} ${H - g}H${-W / 2 + g + k}Z`;
      d = `<path fill="${c.shape}" d="${arch(0, 0)}"/><path fill="none" stroke="${c.in}" stroke-width="3" d="${arch(12, 0)}"/>` + symbol(o.s, 0, 100, 112, c.in) + b.d + (m ? m.d : "") + (z ? z.d : "");
      return { d, box: [-W / 2, 0, W / 2, H] };
    },
    word(f, w, o, c) {
      const b = block(f, wrap(caps2(f, w.big), 16), 104, 560, 0, 0, c.ink, false, CAPS[f] ? 0.05 : 0), W = b.x1 - b.x0, y = b.y1 + 20, s = w.small || w.line;
      let d = b.d, y1 = y, x0 = b.x0, x1 = b.x1;
      d += `<path fill="${c.acc}" d="M${r1(x0 + W * 0.04)} ${r1(y + 9)}C${r1(x0 + W * 0.3)} ${r1(y - 7)} ${r1(x0 + W * 0.7)} ${r1(y - 7)} ${r1(x1 - W * 0.02)} ${r1(y + 3)}C${r1(x0 + W * 0.7)} ${r1(y + 3)} ${r1(x0 + W * 0.34)} ${r1(y + 3)} ${r1(x0 + W * 0.04)} ${r1(y + 9)}Z"/>`;
      y1 = y + 10;
      if (s) {
        const m = small(f, s, 36, 0, y1 + 22, c.ink, 0, "", false, W * 0.92);
        d += m.d;
        y1 = m.y1;
        x0 = Math.min(x0, m.x0);
        x1 = Math.max(x1, m.x1);
      }
      return { d, box: [x0, 0, x1, y1] };
    },
    mono(f, w, o, c) {
      if (/[\u0590-\u08ff]/.test(w.big)) return DRAW.tile(f, w, o, c);
      const ini = initials(w.big), R = 112;
      let l = line(f, ini, ini.length > 2 ? 86 : ini.length > 1 ? 116 : 150, ini.length > 1 ? 0.02 : 0);
      const mw = R * 1.36;
      if (l.w > mw) l = line(f, ini, (ini.length > 2 ? 86 : 116) * mw / l.w, 0.02);
      const h = -l.top, g = o.s ? 0.44 : 0, a = [R * Math.sin(g), R * Math.cos(g)];
      let d = g ? `<path fill="none" stroke="${c.ink}" stroke-width="9" d="M${r1(-a[0])} ${r1(a[1])}A${R} ${R} 0 1 1 ${r1(a[0])} ${r1(a[1])}"/>` + symbol(o.s, 0, R - 2, 66, c.acc) : `<circle r="${R}" fill="none" stroke="${c.ink}" stroke-width="9"/>`;
      d += put(l.d, -l.w / 2, h / 2 - (o.s ? 12 : 0), c.ink);
      const y = R + (o.s ? 52 : 34), two = w.small && (w.big + w.small).length > 13, name = w.small && !two ? w.big + " " + w.small : w.big, face = NOCAPS[f] ? "modern" : f, ok = has(face, name);
      const b = ok ? small(face, name, two ? 36 : 32, 0, y, c.ink, 0, "", false, 520) : block(f, [name], 44, 460, 0, y, c.ink);
      d += b.d;
      if (two) {
        const q = small(f, w.small, 21, 0, b.y1 + 15, c.ink, 22, c.acc, false, 420);
        d += q.d;
        b.y1 = q.y1;
        b.x0 = Math.min(b.x0, q.x0);
        b.x1 = Math.max(b.x1, q.x1);
      }
      let y1 = b.y1, x0 = Math.min(-R - 5, b.x0), x1 = Math.max(R + 5, b.x1);
      if (w.line) {
        const m = small(f, w.line, 17, 0, y1 + 18, c.ink, 26, c.acc, false, 420);
        d += m.d;
        y1 = m.y1;
        x0 = Math.min(x0, m.x0);
        x1 = Math.max(x1, m.x1);
      }
      return { d, box: [x0, -R - 5, x1, y1] };
    },
    tile(f, w, o, c) {
      const S = 236;
      let d = squircle(-S / 2, 0, S, c.shape);
      if (o.s) d += symbol(o.s, 0, S / 2, S * 0.64, c.on);
      else {
        const ini = initials(w.big).slice(0, 2), l = line(f, ini, 130, 0);
        d += put(l.d, -l.w / 2, S / 2 - l.top / 2, c.on);
      }
      const b = block(f, wrap(caps2(f, w.big), 17), 58, 430, 0, S + 34, c.ink, false, CAPS[f] ? 0.04 : 0);
      d += b.d;
      let y1 = b.y1, x0 = Math.min(-S / 2, b.x0), x1 = Math.max(S / 2, b.x1);
      const s = w.small || w.line;
      if (s) {
        const m = small(f, s, 21, 0, y1 + 17, c.ink, 0, "", false, Math.max(260, b.x1 - b.x0));
        d += m.d;
        y1 = m.y1;
        x0 = Math.min(x0, m.x0);
        x1 = Math.max(x1, m.x1);
      }
      return { d, box: [x0, 0, x1, y1] };
    }
  };
  const caps2 = (f, s) => CAPS[f] ? s.toUpperCase() : s;
  function svg(L, o, how) {
    how = how || {};
    const c = roles(palOf(L, o), how.tone || o.t), w = split(L);
    w.line = L.line && L.line !== w.small ? L.line : "";
    const r = DRAW[o.l](o.f, w, o, c), b = r.box, W = b[2] - b[0], H = b[3] - b[1];
    let vb;
    if (how.square) {
      const S = Math.max(W / (how.fill || 0.76), H / (how.fill || 0.74));
      vb = [b[0] - (S - W) / 2, b[1] - (S - H) / 2, S, S];
    } else {
      const p = Math.max(W, H) * (how.pad == null ? 0.04 : how.pad);
      vb = [b[0] - p, b[1] - p, W + 2 * p, H + 2 * p];
    }
    const v = vb.map(r1), bg = how.bg === true ? c.bg : how.bg;
    return `<svg xmlns="${NS}" viewBox="${v.join(" ")}"${how.w ? ` width="${how.w}" height="${Math.round(how.w * v[3] / v[2])}"` : ""} role="img" aria-label="${E(L.name)}">${how.title ? `<title>${E(L.name)}</title>` : ""}${bg ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="${bg}"/>` : ""}${r.d}</svg>`;
  }
  function icon(L, o, size) {
    const c = roles(palOf(L, o), "light"), l = o.s ? null : line(o.f, initials(split(L).big).slice(0, 2), 130, 0);
    return `<svg xmlns="${NS}" viewBox="0 0 256 256"${size ? ` width="${size}" height="${size}"` : ""}>${squircle(0, 0, 256, c.shape)}${o.s ? symbol(o.s, 128, 128, 168, c.on) : put(l.d, 128 - l.w / 2, 128 - l.top / 2, c.on)}</svg>`;
  }
  const MORE = /\b(more|another|others?|different|again|next|else|new (ones?|ideas?|options?|logos?)|don'?t like|do not like|not good|try again|redo|bad|ugly)\b|और|ਹੋਰ|más|mas|autres?|andere|المزيد|ещё|更多|もっと/i;
  const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, last: 6 };
  function revise(L0, text) {
    const s = String(text || "").trim(), t = s.toLowerCase();
    if (!s || s.length > 200 || SITE.test(s) || /\?\s*$/.test(s) && !/\b(can|could|would) (you|u)\b/i.test(t)) return null;
    const L = JSON.parse(JSON.stringify(L0));
    delete L.mine;
    let did = false, rest = t;
    const say = [];
    let m = /\b(?:name\s*(?:to|is|should be|must be|=|:)|call it|rename (?:it )?to|spell(?:ed|ing)?(?: is| as|:)?)\s+(.{2,60})/i.exec(s);
    if (m) {
      L.name = title(m[1].replace(/^["“']|["”'.!]+$/g, ""));
      rest = rest.replace(m[0].toLowerCase(), " ");
      did = true;
    }
    if (/\b(no|without|remove|delete|drop)\b[^.]{0,12}\b(tag ?line|slogan|small line|motto|line)\b/.test(t)) {
      L.line = "";
      did = true;
    } else {
      const ln = lineIn(s);
      if (ln) {
        L.line = ln;
        rest = rest.replace(ln.toLowerCase(), " ");
        did = true;
      }
    }
    if (/\b(no|without|remove|drop)\b[^.]{0,14}\b(symbols?|icons?|pictures?|images?|drawings?)\b|\b(only|just)\b[^.]{0,10}\b(text|words|letters|name)\b|\btext only\b/.test(t)) {
      L.bare = true;
      did = true;
    } else {
      const w = /\b(?:with|use|add|put|show|have|include|want|need|try)\s+(?:an?|the|some|my|one)?\s*([^.,!?\n]{3,50})/i.exec(rest) || /\b([\p{L}-]{3,}(?: [\p{L}-]{3,})?)\s+(?:symbol|icon|instead)\b/iu.exec(rest);
      const f = w ? findSym(w[1].replace(/\b(symbols?|icons?|logos?|colou?rs?|letters?|fonts?|style|instead|star rating|please)\b/gi, " ").replace(new RegExp("\\b(" + Object.keys(COLOURS).filter((c) => /^[a-z ]+$/.test(c)).join("|") + ")\\b", "gi"), " ")) : [];
      if (f.length) {
        L.syms = f.slice(0, 3).concat(L.syms.filter((x) => !f.slice(0, 3).includes(x)));
        L.wish = Math.min(3, f.length);
        L.bare = false;
        did = true;
      }
    }
    const cs = coloursIn(rest);
    if (cs.length) {
      L.own = fromColour(cs[0], cs[1]);
      L.fixed = true;
      did = true;
    }
    const mood = moodIn(rest);
    if (mood) {
      L.types = mood.concat(L.types.filter((x) => !mood.includes(x))).slice(0, 6);
      did = true;
    }
    const lay = /\b(round|circle|circular|badge|seal|stamp)\b/.test(rest) ? "seal" : /\b(initials?|monogram)\b/.test(rest) ? "mono" : /\b(app icon|square)\b/.test(rest) ? "tile" : /\b(sign|board)\b/.test(rest) ? "sign" : "";
    if (lay) {
      L.only = lay;
      did = true;
    }
    m = /\b(?:number|no\.?|option|logo|#)\s*([1-6])\b|\b([1-6])(?:st|nd|rd|th)\b|\b(first|second|third|fourth|fifth|sixth|last)\b/.exec(t);
    if (m) {
      const n = +(m[1] || m[2]) || NTH[m[3]];
      L.base = Object.assign({}, page(L0)[n - 1]);
      if (L.fixed) L.base.p = "own";
      if (L.wish) L.base.s = L.syms[0];
      if (mood) L.base.f = mood[0];
      if (L.bare) L.base.s = "";
      did = true;
      return { logo: L, pick: n };
    }
    if (!did && MORE.test(t) && (s.length < 70 || LOGO.test(s))) {
      L.page++;
      delete L.base;
      delete L.only;
      did = true;
      return { logo: L, more: true };
    }
    if (did) delete L.base;
    return did ? { logo: L } : null;
  }
  function six(L) {
    if (L.base) {
      const b = L.base, own = L.own ? ["own"] : [], ps = own.concat(L.pals).filter((p) => p !== b.p), ts = L.types.concat(TYPES).filter((x, i, a) => x !== b.f && a.indexOf(x) === i), v = (x) => Object.assign({}, b, x);
      return [b, v({ p: ps[0] || "ink" }), v({ p: ps[1] || "royal" }), v({ f: ts[0] }), v({ f: ts[1], t: b.t === "dark" ? "light" : "dark" }), v({ f: ts[2], p: ps[2] || "emerald" })];
    }
    const P = page(L);
    if (L.wish) P.forEach((o, i) => {
      o.s = L.syms[i % L.wish];
    });
    if (L.only) P.forEach((o, i) => {
      o.l = L.only;
    });
    if (L.bare) P.forEach((o, i) => {
      o.s = "";
      if (o.l === "side") o.l = "word";
      if (o.l === "stack" && i % 2) o.l = "sign";
    });
    return P;
  }
  const css = `
.klg{margin:12px 0 4px;max-width:760px}
.klg-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:720px){.klg-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
.klg-t{position:relative;display:block;width:100%;padding:0;border:1px solid var(--line,#2b3040);border-radius:14px;overflow:hidden;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.klg-t svg{display:block;width:100%;height:auto;aspect-ratio:1}
.klg-t:focus-visible{outline:3px solid #c8a15a;outline-offset:2px}
@media(hover:hover){.klg-t:hover{border-color:#c8a15a}}
.klg-t i{position:absolute;left:8px;top:8px;font:600 11px/1 system-ui,sans-serif;padding:5px 7px;border-radius:8px;background:#0e1014;color:#ece8df}
.klg-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.klg-b button{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid var(--line,#2b3040);background:none;color:inherit;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}
.klg-wait{color:var(--muted,#8d94a1);padding:16px 0}
#kcL{--ink:#0e1014;--bar:#15181e;--well:#1d2128;--ln:#2a2f39;--tx:#ece8df;--mute:#9aa1ad;--gold:#c8a15a;position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;display:flex;flex-direction:column;background:var(--ink);color:var(--tx);font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#kcL *{box-sizing:border-box}
#kcL svg,.klg svg{stroke:none;max-width:none}
#kcL .kl-left,#kcL .kl-set{min-width:0;width:100%}
#kcL button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#kcL button:focus-visible,#kcL input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#kcL .kl-top{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:var(--bar);border-bottom:1px solid var(--ln)}
#kcL .kl-top b{flex:1;font-size:16px;font-weight:600;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kcL .kl-x{width:44px;height:44px;border:0;background:none;border-radius:12px;font-size:24px;line-height:1}
#kcL .kl-go{height:44px;padding:0 20px;border:0;border-radius:12px;background:#e6cd96;color:#17140d;font-weight:650}
#kcL .kl-main{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 28px)}
#kcL .kl-show{display:grid;place-items:center;height:min(44vh,380px);padding:22px}
#kcL .kl-show svg{width:100%;height:100%;max-width:560px}
#kcL .kl-tones{display:flex;justify-content:center;gap:8px;padding:12px 12px 0}
#kcL .kl-tones button,#kcL .chip{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid var(--ln);background:none}
#kcL .kl-tones .on{background:var(--well);border-color:var(--gold)}
#kcL .klus{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px 14px 4px;max-width:640px;margin:0 auto}
#kcL .klu{margin:0;text-align:center;font-size:12px;color:var(--mute);min-width:0}
#kcL .klu>div{height:92px;border-radius:12px;display:grid;place-items:center;overflow:hidden;margin-bottom:6px;background:#c9ccd1}
#kcL .klu-sign>div{background:linear-gradient(#8f7f6d 0 74%,#5d5145 74%)}
#kcL .klu-sign span{width:88%;height:52px;display:grid;place-items:center;border-radius:3px;box-shadow:0 5px 0 rgba(0,0,0,.28);padding:6px 10px}
#kcL .klu-card span{width:104px;height:62px;background:#fff;display:grid;place-items:center;border-radius:3px;box-shadow:0 6px 14px rgba(0,0,0,.24);padding:9px}
#kcL .klu svg{max-width:100%;max-height:100%;display:block}
#kcL .klu-app svg{width:56px;height:56px}
#kcL .klu-sign svg,#kcL .klu-card svg{width:100%;height:100%}
#kcL .kl-set{max-width:900px;margin:0 auto;padding:0 14px}
#kcL h3{font-size:14px;font-weight:600;margin:22px 0 8px}
#kcL .kl-two{display:grid;gap:10px;margin-top:18px}
@media(min-width:620px){#kcL .kl-two{grid-template-columns:1fr 1fr}}
#kcL label{display:block;font-size:13px;color:var(--mute)}
#kcL input[type=text],#kcL input[type=search]{display:block;width:100%;height:46px;margin-top:5px;padding:0 13px;border-radius:12px;border:1px solid var(--ln);background:var(--well);color:var(--tx);font:16px/1 inherit;font-family:inherit}
#kcL .kl-row{display:flex;gap:10px;overflow-x:auto;padding:3px 3px 8px;margin:0 -3px;-webkit-overflow-scrolling:touch}
#kcL .kl-row button{flex:none;width:112px;padding:0;border:2px solid transparent;border-radius:14px;overflow:hidden;background:none;text-align:center;font-size:12px;color:var(--mute)}
#kcL .kl-row button svg{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:11px}
#kcL .kl-row button em{display:block;font-style:normal;padding:5px 2px 6px}
#kcL .kl-row .on{border-color:var(--gold);color:var(--tx)}
#kcL .kl-syms{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:8px;margin-top:10px;max-height:252px;overflow:auto;padding:3px}
#kcL .kl-syms button{height:54px;border:1px solid var(--ln);border-radius:12px;background:var(--well);display:grid;place-items:center;padding:0;font-size:12px}
#kcL .kl-syms svg{width:30px;height:30px}
#kcL .kl-syms .on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)}
#kcL .kl-cols{display:flex;flex-wrap:wrap;gap:10px}
#kcL .kl-cols button,#kcL .kl-cols label{width:48px;height:48px;border-radius:50%;border:2px solid var(--ln);padding:0;overflow:hidden;position:relative}
#kcL .kl-cols .on{border-color:var(--gold);box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--gold)}
#kcL .kl-cols input{position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;cursor:pointer}
#kcL .kl-cols label{background:conic-gradient(#e33,#ec3,#3b5,#3bd,#35e,#c3c,#e33)}
#kcL .kl-note{color:var(--mute);font-size:13px;margin:24px 0 0;max-width:62ch}
#kcL .kl-pop{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:2;width:min(330px,calc(100vw - 24px));background:var(--bar);border:1px solid var(--ln);border-radius:16px;padding:8px;box-shadow:0 18px 50px rgba(0,0,0,.5)}
#kcL .kl-pop button{display:block;width:100%;text-align:left;border:0;background:none;padding:11px 12px;border-radius:10px;min-height:44px}
#kcL .kl-pop button:hover{background:var(--well)}
#kcL .kl-pop small{display:block;color:var(--mute);font-size:13px}
@media(min-width:960px){#kcL .kl-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,460px)}#kcL .kl-left{position:sticky;top:0;align-self:start}#kcL .kl-show{height:min(58vh,560px)}}
@media(prefers-reduced-motion:no-preference){#kcL .kl-pop{animation:klgp .16s ease-out}@keyframes klgp{from{opacity:0;transform:translateY(-6px)}}}`;
  function style() {
    if (document.getElementById("kcLcss")) return;
    const s = document.createElement("style");
    s.id = "kcLcss";
    s.textContent = css;
    document.head.appendChild(s);
  }
  const nameOf = (o) => T(LAYOUT_NAME[o.l]) + ", " + T(TYPE_NAME[o.f]);
  function card(m, host) {
    style();
    const el = document.createElement("div");
    el.className = "klg";
    const draw = () => {
      const L = m.logo, P = six(L);
      el.innerHTML = `<div class="klg-g">${L.mine ? `<button type="button" class="klg-t" data-o="mine" aria-label="${E(T("Your logo") + ": " + nameOf(L.mine))}">${svg(L, L.mine, { square: true, bg: true })}<i>${E(T("Yours"))}</i></button>` : ""}${P.slice(0, L.mine ? 5 : 6).map((o, i) => `<button type="button" class="klg-t" data-o="${i}" aria-label="${E(T("Logo {1}", i + 1) + ": " + nameOf(o))}">${svg(L, o, { square: true, bg: true })}</button>`).join("")}</div><div class="klg-b"><button type="button" data-more>${E(T("More ideas"))}</button><button type="button" data-words>${E(T("Change the words"))}</button></div>`;
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      e.stopPropagation();
      if (b.hasAttribute("data-more")) {
        m.logo.page++;
        delete m.logo.base;
        delete m.logo.only;
        delete m.logo.wish;
        host.save();
        draw();
        return;
      }
      const L = m.logo, o = b.hasAttribute("data-words") ? L.mine || six(L)[0] : b.dataset.o === "mine" ? L.mine : six(L)[+b.dataset.o];
      open(L, Object.assign({}, o), host, (nl, no) => {
        L.name = nl.name;
        L.line = nl.line;
        L.own = nl.own;
        L.mine = no;
        host.save();
        draw();
      }, b.hasAttribute("data-words"));
    });
    draw();
    el.redraw = draw;
    return el;
  }
  function open(L0, o, host, done, words1) {
    style();
    const old = document.getElementById("kcL");
    if (old) old.remove();
    const L = JSON.parse(JSON.stringify(L0)), back = document.activeElement;
    let tone = o.t === "dark" ? "dark" : "light", q = "", timer = 0, changed = false;
    const el = document.createElement("div");
    el.id = "kcL";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", T("Your logo"));
    el.innerHTML = `<div class="kl-top"><button type="button" class="kl-x" data-x aria-label="${E(T("Close"))}">&times;</button><b>${E(T("Your logo"))}</b><button type="button" class="kl-go" data-save aria-haspopup="true">${E(T("Save"))}</button></div>
  <div class="kl-main"><div class="kl-left"><div class="kl-show"></div><div class="kl-tones" role="group" aria-label="${E(T("Background"))}"><button type="button" data-tone="light">${E(T("On light"))}</button><button type="button" data-tone="dark">${E(T("On dark"))}</button></div>
   <div class="klus"><figure class="klu klu-sign"><div><span></span></div><figcaption>${E(T("Shop sign"))}</figcaption></figure><figure class="klu klu-card"><div><span></span></div><figcaption>${E(T("Business card"))}</figcaption></figure><figure class="klu klu-app"><div></div><figcaption>${E(T("App icon"))}</figcaption></figure></div></div>
  <div class="kl-set"><div class="kl-two"><label>${E(T("Name"))}<input type="text" data-name maxlength="60" autocomplete="off" spellcheck="false"></label><label>${E(T("Small line under it"))}<input type="text" data-line maxlength="60" autocomplete="off" placeholder="${E(T("For example: Since 1998"))}"></label></div>
   <h3>${E(T("Shape"))}</h3><div class="kl-row" data-r="l"></div><h3>${E(T("Letters"))}</h3><div class="kl-row" data-r="f"></div>
   <h3>${E(T("Symbol"))}</h3><input type="search" data-q aria-label="${E(T("Find a symbol"))}" placeholder="${E(T("Find a symbol, for example crown, leaf or coffee"))}"><div class="kl-syms"></div>
   <h3>${E(T("Colours"))}</h3><div class="kl-cols"></div>
   <p class="kl-note">${E(T("The symbols are from an open set, so other businesses may use the same one. Before you register this logo as a trademark, check that nobody has a similar one."))}</p></div></div>`;
    const $ = (s) => el.querySelector(s), $$ = (s) => [].slice.call(el.querySelectorAll(s));
    const show = () => {
      const c = roles(palOf(L, o), tone);
      $(".kl-show").style.background = c.bg;
      $(".kl-show").innerHTML = svg(L, o, { tone });
      $(".klu-sign span").style.background = palOf(L, o)[0];
      $(".klu-sign span").innerHTML = svg(L, wide(o), { tone: "dark" });
      $(".klu-card span").innerHTML = svg(L, o, { tone: "white" });
      $(".klu-app>div").innerHTML = icon(L, o, 54);
      $$("[data-tone]").forEach((b) => {
        const on = b.dataset.tone === tone;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
      });
    };
    const wide = (x) => Object.assign({}, x, { l: x.s ? "side" : "word" });
    const thumbs = (k, list, name) => {
      $(`[data-r=${k}]`).innerHTML = list.map((v) => {
        const x = Object.assign({}, o);
        x[k] = v;
        return `<button type="button" data-set="${k}" data-v="${v}" class="${o[k] === v ? "on" : ""}" aria-pressed="${o[k] === v}">${svg(L, x, { square: true, bg: true, tone, fill: 0.84 })}<em>${E(T(name[v]))}</em></button>`;
      }).join("");
    };
    const rows = () => {
      thumbs("l", LAYOUTS, LAYOUT_NAME);
      thumbs("f", TYPES, TYPE_NAME);
    };
    const syms = () => {
      const f = q ? findSym(q) : L.syms.concat(Object.keys(sym).filter((n) => !L.syms.includes(n)));
      $(".kl-syms").innerHTML = (q ? "" : `<button type="button" data-set="s" data-v="" class="${o.s ? "" : "on"}">${E(T("None"))}</button>`) + (f.length ? f.slice(0, q ? 60 : 320).map((n) => `<button type="button" data-set="s" data-v="${n}" class="${o.s === n ? "on" : ""}" aria-label="${E(n.replace(/-/g, " "))}" title="${E(n.replace(/-/g, " "))}"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${sym[n][0]}"/></svg></button>`).join("") : `<p style="grid-column:1/-1;color:var(--mute);margin:4px">${E(T("No symbol for that word. Try another one, in English."))}</p>`);
    };
    const cols = () => {
      const ps = (L.own ? ["own"] : []).concat(L.pals, Object.keys(PAL)).filter((x, i, a) => a.indexOf(x) === i), cur = String(o.p).replace("@", "");
      $(".kl-cols").innerHTML = ps.map((p) => {
        const c = palOf(L, { p });
        return `<button type="button" data-set="p" data-v="${p}" class="${cur === p ? "on" : ""}" aria-label="${E(T("Colours") + " " + p)}" style="background:linear-gradient(135deg,${c[0]} 0 50%,${c[1]} 50% 100%)"></button>`;
      }).join("") + `<label title="${E(T("Your own colour"))}"><input type="color" aria-label="${E(T("Your own colour"))}" value="${palOf(L, o)[0]}"></label>`;
    };
    const all = () => {
      show();
      rows();
      syms();
      cols();
    };
    const shut = () => {
      document.removeEventListener("keydown", keys, true);
      el.remove();
      if (changed) done(L, o);
      if (back && back.focus) try {
        back.focus({ preventScroll: true });
      } catch (e) {
      }
    };
    const keys = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if ($(".kl-pop")) $(".kl-pop").remove();
        else shut();
      } else if (e.key === "Tab") {
        const f = $$("button,input").filter((x) => x.offsetParent), a = document.activeElement;
        if (!el.contains(a) || e.shiftKey && a === f[0] || !e.shiftKey && a === f[f.length - 1]) {
          e.preventDefault();
          (e.shiftKey ? f[f.length - 1] : f[0]).focus();
        }
      }
    };
    const menu = () => {
      if ($(".kl-pop")) {
        $(".kl-pop").remove();
        return;
      }
      const p = document.createElement("div");
      p.className = "kl-pop";
      const b = (k, a, c) => `<button type="button" data-get="${k}">${E(T(a))}<small>${E(T(c))}</small></button>`;
      p.innerHTML = b("png", "Picture, clear background", "PNG, for websites, WhatsApp and documents") + b("jpg", "Picture with its background", "PNG, for profile photos") + b("svg", "File for printers", "SVG, stays sharp at any size") + b("icon", "Square icon", "PNG, for apps and profile pictures") + (host.use ? b("use", host.useText || "Use it on my website", host.useNote || "KC puts it at the top of your page") : "");
      el.appendChild(p);
      p.querySelector("button").focus();
    };
    const get = async (k) => {
      const file = (L.name || "logo").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "logo";
      changed = true;
      if (typeof kcBizLogo === "function") try {
        kcBizLogo(L.name, svg(L, o, { tone: "light", title: true, w: 600 }));
      } catch (_) {
      }
      if (k === "svg") return host.file(new TextEncoder().encode(svg(L, o, { tone, title: true, w: 1200 })), file + "-logo.svg", "image/svg+xml");
      if (k === "use") {
        const png = await raster(svg(L, o, { tone, w: 900 }), 900);
        const r = host.use(png, svg(L, o, { tone, title: true }), L);
        shut();
        return r;
      }
      const w = k === "icon" ? 1024 : 2400, src = k === "icon" ? icon(L, o, 1024) : k === "jpg" ? svg(L, o, { tone, square: true, bg: true, w: 2e3 }) : svg(L, o, { tone, w });
      const data = await raster(src, k === "jpg" ? 2e3 : w), bin = atob(data.split(",")[1]), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return host.file(u, file + (k === "icon" ? "-icon" : "-logo") + ".png", "image/png");
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) {
        if ($(".kl-pop") && !e.target.closest(".kl-pop")) $(".kl-pop").remove();
        return;
      }
      if (b.hasAttribute("data-x")) return shut();
      if (b.hasAttribute("data-save")) return menu();
      if (b.dataset.get) {
        const p = $(".kl-pop");
        p.remove();
        get(b.dataset.get).catch((err) => host.toast(T("Couldn't save: {1}", err.message)));
        return;
      }
      if ($(".kl-pop")) $(".kl-pop").remove();
      if (b.dataset.tone) {
        tone = b.dataset.tone;
        o.t = tone;
        changed = true;
        show();
        rows();
        return;
      }
      if (b.dataset.set) {
        const k = b.dataset.set, keep = b.parentNode.scrollLeft, r = b.parentNode.dataset.r;
        o[k] = b.dataset.v;
        if (k === "p") delete o.c;
        changed = true;
        if (k === "l" && o.l === "word") {
        }
        show();
        if (k === "p" || k === "s") rows();
        if (r) {
          rows();
          $(`[data-r=${r}]`).scrollLeft = keep;
        }
        if (k === "s") {
          const y = $(".kl-syms").scrollTop;
          syms();
          $(".kl-syms").scrollTop = y;
        }
        if (k === "p") cols();
        const again = $(`[data-set="${k}"][data-v="${b.dataset.v}"]`);
        if (again) again.focus({ preventScroll: true });
      }
    });
    el.addEventListener("input", (e) => {
      const t = e.target;
      if (t.hasAttribute("data-q")) {
        q = t.value.trim();
        clearTimeout(timer);
        timer = setTimeout(syms, 120);
        return;
      }
      if (t.type === "color") {
        L.own = fromColour(t.value);
        o.p = "own";
      } else if (t.hasAttribute("data-name")) {
        if (!t.value.trim()) return;
        L.name = t.value.replace(/\s+/g, " ").trim();
      } else L.line = t.value.trim();
      changed = true;
      show();
      clearTimeout(timer);
      timer = setTimeout(() => {
        rows();
        if (t.type === "color") {
          const v = t.value;
          $$(".kl-cols button").forEach((b) => b.classList.remove("on"));
          t.value = v;
        }
      }, 180);
    });
    document.addEventListener("keydown", keys, true);
    document.body.appendChild(el);
    $("[data-name]").value = L.name;
    $("[data-line]").value = L.line || "";
    all();
    if (words1) {
      $("[data-name]").focus();
    } else $("[data-x]").focus({ preventScroll: true });
    return el;
  }
  function raster(src, w) {
    return new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = Math.max(1, Math.round(w * i.naturalHeight / i.naturalWidth));
        c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
        try {
          ok(c.toDataURL("image/png"));
        } catch (e) {
          no(e);
        }
      };
      i.onerror = () => no(new Error("picture"));
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
  }
  async function handle(text, msgs, opt) {
    opt = opt || {};
    const before = msgs.filter((m) => m && !m.tool), last = before.slice(-6).filter((m) => m.logo).pop(), waiting = before.length && before[before.length - 1].logoWait, want = asks(text, opt.site);
    if (!want && last) {
      await load();
      const r = revise(last.logo, text);
      if (!r) return null;
      return { logo: r.logo, say: r.more ? T("Six more for {1}. Tap one to change it or save it.", "**" + r.logo.name + "**") : r.pick ? T("Number {1} in other colours and letters. Tap one to change it or save it.", r.pick) : T("Changed. Tap one to adjust it or save it.") };
    }
    if (!want && !(waiting && String(text).trim().length < 70 && !/\?\s*$/.test(text))) return null;
    await load();
    if (want && last && !nameIn(text).name) {
      const r = revise(last.logo, text) || { logo: Object.assign(JSON.parse(JSON.stringify(last.logo)), { page: last.logo.page + 1 }) };
      delete r.logo.mine;
      return { logo: r.logo, say: T("Six more for {1}. Tap one to change it or save it.", "**" + r.logo.name + "**") };
    }
    if (opt.form && opt.form.biz && want) {
      const f = opt.form;
      let L2 = brief("", { form: f });
      if (opt.ask && (f.kind || f.wish) && (!L2.known || f.wish)) {
        try {
          const a = await opt.ask('A person wants a logo. Answer with only JSON: {"kind":"what they do, 1 to 3 English words","symbols":["up to 5 English nouns for a simple symbol that fits what they do and what they wish"],"colours":["English colour names, only if they ask for colours"],"style":"one of modern, classic, elegant, bold, friendly, handwritten, technical, only if they ask for it","line":"slogan, only if they give one, exactly as written"}\nWhat they do: ' + String(f.kind || "").slice(0, 300) + "\nTheir wishes: " + String(f.wish || "").slice(0, 400));
          const j = JSON.parse((/\{[\s\S]*\}/.exec(a) || ["{}"])[0]), arr = (v) => Array.isArray(v) ? v.map(String).slice(0, 5) : [], line2 = String(j.line || "").trim();
          L2 = brief("", { form: f, kind: L2.known ? "" : String(j.kind || ""), symbols: arr(j.symbols), colours: arr(j.colours), style: String(j.style || ""), line: line2 && String(f.wish || "").toLowerCase().includes(line2.toLowerCase()) ? line2.slice(0, 60) : "" });
        } catch (e) {
        }
      }
      return { logo: L2, say: T("Six logos for {1}. Tap one to change the words, letters, symbol or colours, and to save it.", "**" + L2.name + "**") };
    }
    let full = want ? text : waiting + ' "' + String(text).trim().replace(/^(it'?s|its|the name is|name is|called|my business is|we are)\s+/i, "").replace(/["“”]/g, "") + '"', L = brief(full);
    if (!L.name) for (const m of before.filter((m2) => m2.role === "user").slice(-6).reverse()) {
      const t = String(m.content || "");
      if (!LOGO.test(t) && !nameIn(t).sure && !opt.site) continue;
      const n = LOGO.test(t) ? brief(t) : brief("logo " + t);
      if (n.name) {
        L = brief('logo "' + n.name + '" ' + text + " " + t.split(n.name).join(" "));
        break;
      }
    }
    const odd = !nameIn(full).sure || /[^\u0000-\u024f]/.test(full.replace(L.name, ""));
    if (opt.ask && (!L.name || !L.known && full.replace(L.name, "").replace(LOGO, "").trim().split(/\s+/).length > 3 || odd && !/["“]/.test(full))) {
      try {
        const a = await opt.ask('Read this request for a logo and answer with only JSON: {"name":"the name of the business or person exactly as written, or empty if none is given","line":"slogan, only if one is given","kind":"what they do, 1 to 3 English words, or empty","symbols":["up to 5 English nouns for a simple symbol that fits"],"colours":["English colour names, only if asked for"],"style":"one of modern, classic, elegant, bold, friendly, handwritten, technical, only if asked for"}\nRequest: ' + full.slice(0, 700));
        const j = JSON.parse((/\{[\s\S]*\}/.exec(a) || ["{}"])[0]);
        if (j && typeof j === "object") {
          const arr = (v) => Array.isArray(v) ? v.map(String).slice(0, 5) : [];
          const n = String(j.name || "").trim();
          L = brief(full, { name: n && full.toLowerCase().includes(n.toLowerCase()) && !TRADE.test(n) ? n : L.name, line: String(j.line || "").slice(0, 60), kind: String(j.kind || ""), symbols: arr(j.symbols), colours: arr(j.colours), style: String(j.style || "") });
        }
      } catch (e) {
      }
    }
    if (!L.name) return { wait: full.slice(0, 300), say: T("Happy to. What name should be on the logo? If you like, also say what you do and which colours you want.") };
    return { logo: L, say: T("Six logos for {1}. Tap one to change the words, letters, symbol or colours, and to save it.", "**" + L.name + "**") };
  }
  window.kcLogo = { load, asks, brief, nameIn, page, six, revise, handle, card, open, svg, icon, raster, split, findSym, kindOf, coloursIn, fromColour, PAL, TYPES, TYPE_NAME, LAYOUTS, LAYOUT_NAME, palOf, roles, lineIn, moodIn, title, T, E, get sym() {
    return sym;
  } };
})();
