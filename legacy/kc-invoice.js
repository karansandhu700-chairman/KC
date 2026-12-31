(function(root) {
  "use strict";
  if (root.kcInvoice) return;
  const T = (s, ...a) => root.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const str = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 120), text = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").split("\n").map((x) => x.replace(/\s+/g, " ").trim()).join("\n").trim().slice(0, n || 400), two = (n) => String(n).padStart(2, "0"), M = () => root.kcMoney._;
  const near = (a, b) => {
    const neg = a < /* @__PURE__ */ BigInt("0") !== b < /* @__PURE__ */ BigInt("0") && a !== /* @__PURE__ */ BigInt("0"), x = a < /* @__PURE__ */ BigInt("0") ? -a : a, y = b < /* @__PURE__ */ BigInt("0") ? -b : b, r = (/* @__PURE__ */ BigInt("2") * x + y) / (/* @__PURE__ */ BigInt("2") * y);
    return Number(neg ? -r : r);
  };
  const part = (v) => {
    const m = /^(\d{1,7})(?:[.,](\d{1,3}))?$/.exec(M().latin(v).replace(/[\s\u066b]/g, ""));
    return m ? +m[1] * 1e3 + +((m[2] || "") + "000").slice(0, 3) : null;
  }, unpart = (n) => String(n / 1e3);
  const price = (v, c) => {
    const s = M().latin(v).replace(/[\s\u2212]/g, (x) => x === "\u2212" ? "-" : ""), neg = s[0] === "-", b = neg ? s.slice(1) : s;
    if (/^0+(?:[.,]0+)?$/.test(b)) return 0;
    const n = M().cents(b, c);
    return n == null ? null : neg ? -n : n;
  };
  const amount = (l) => near(BigInt(l.q) * BigInt(l.p), /* @__PURE__ */ BigInt("1000"));
  function sums(x) {
    const G = /* @__PURE__ */ new Map();
    for (const l of x.l) G.set(l.t || 0, (G.get(l.t || 0) || 0) + amount(l));
    let net = 0, all = 0;
    const tax = [];
    for (const [r, s] of [...G].sort((a, b) => a[0] - b[0])) {
      const t = r ? x.g ? near(BigInt(s) * BigInt(r), BigInt(1e5 + r)) : near(BigInt(s) * BigInt(r), /* @__PURE__ */ BigInt("100000")) : 0, n = x.g ? s - t : s;
      net += n;
      all += n + t;
      if (r) tax.push({ r, n, t });
    }
    return { net, tax, all };
  }
  const plus = (d, n) => {
    const [y, m, k] = d.split("-").map(Number);
    return M().dayStr(new Date(y, m - 1, k + n));
  };
  function next(L, day2) {
    const y = day2.slice(0, 4), last = L.length ? L.reduce((a, b) => (b.a || 0) >= (a.a || 0) ? b : a).no : "", m = /^(.*?)(\d+)$/.exec(last);
    if (!m) return last ? last + "-2" : y + "-001";
    const own = m[1].match(/(?:19|20)\d\d/);
    let n = own && own[0] !== y ? m[1].replace(own[0], y) + "1".padStart(m[2].length, "0") : m[1] + String(BigInt(m[2]) + /* @__PURE__ */ BigInt("1")).padStart(m[2].length, "0");
    for (let i = 0; i < 999 && L.some((x) => x.no === n); i++) {
      const k = /^(.*?)(\d+)$/.exec(n);
      n = k[1] + String(BigInt(k[2]) + /* @__PURE__ */ BigInt("1")).padStart(k[2].length, "0");
    }
    return n;
  }
  const INV = "invoices?|rechnung(?:en)?|facturas?|factures?|faturas?|fatura|faktur|tagihan|bill|\u0441\u0447[\u0435\u0451]\u0442(?:-\u0444\u0430\u043A\u0442\u0443\u0440\\p{L}*)?|\u091A\u093E\u0932\u093E\u0928|\u0907\u0928\u0935\u0949\u0907\u0938|\u092C\u093F\u0932|\u0A07\u0A28\u0A35\u0A4C\u0A07\u0A38|\u0A2C\u0A3F\u0A71\u0A32|\u0641\u0627\u062A\u0648\u0631\u0629|\u0627\u0646\u0648\u0627\u0626\u0633|\u0628\u0644|\u0987\u09A8\u09AD\u09AF\u09BC\u09C7\u09B8|\u09AC\u09BF\u09B2|\u53D1\u7968|\u767C\u7968|\u8D26\u5355|\u5E33\u55AE|\u8ACB\u6C42\u66F8";
  const LEAD = new RegExp("(?<![\\p{L}\\p{M}])(?:please|bitte|por favor|s'il te pla\xEEt|can you|could you|make|create|write|prepare|draft|send|new|me|erstelle?|schreibe?|mach|mir|neue|crea|haz|hazme|nueva|env\xEDa|cr[\xE9e]e[rz]?|fais|faire|nouvelle|crie|fa\xE7a|criar|nova|buat(?:kan)?|yaz|olu\u015Ftur|kes|\u0441\u043E\u0437\u0434\u0430\u0439|\u0441\u0434\u0435\u043B\u0430\u0439|\u0432\u044B\u0441\u0442\u0430\u0432\u044C|\u043D\u0430\u043F\u0438\u0448\u0438|\u092C\u0928\u093E\u0913|\u092C\u0928\u093E\u090F\u0901|\u092C\u0928\u093E\u090F\u0902|\u092C\u0928\u093E \u0926\u094B|\u0A2C\u0A23\u0A3E\u0A13|\u0A2C\u0A23\u0A3E \u0A26\u0A3F\u0A13|\u0623\u0646\u0634\u0626|\u0627\u0643\u062A\u0628|\u0628\u0646\u0627\u0626\u06CC\u06BA|\u0628\u0646\u0627 \u062F\u06CC\u06BA|\u09AC\u09BE\u09A8\u09BE\u0993|\u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09CB|\u4F5C\u6210|\u4F5C\u3063\u3066|\u521B\u5EFA|\u5EFA\u7ACB|\u5F00|\u958B|an?|the|eine?|una?|une|uma?|pdf|" + INV + ")(?![\\p{L}\\p{M}])", "giu");
  const FOR = "for|to|an|f\xFCr|para|a|pour|\xE0|untuk|kepada|i\xE7in|\u0434\u043B\u044F|\u0915\u094B|\u0915\u0947 \u0932\u093F\u090F|\u0A28\u0A42\u0A70|\u0A32\u0A08|\u0644\u0640|\u06A9\u0648|\u06A9\u06D2 \u0644\u06CC\u06D2|\u0995\u09C7|\u099C\u09A8\u09CD\u09AF|\u7ED9|\u7D66|\u69D8|\u3055\u3093", EDGE = new RegExp("^(?:(?:" + FOR + "|of|over|\xFCber|de|di|do|da|von|worth|:|-|=)(?![\\p{L}\\p{M}])\\s*)+|\\s*(?:(?<![\\p{L}\\p{M}])(?:at|\xE0|zu|je|a|por|per|for|f\xFCr|para|pour|x|of|\u0915\u0947 \u0939\u093F\u0938\u093E\u092C \u0938\u0947|\u0915\u093E|\u0A26\u0A3E|\u06A9\u0627|\u0915\u0940|\u0A26\u0A40|\u043F\u043E|\u0915\u094B|\u0915\u0947 \u0932\u093F\u090F|\u0A28\u0A42\u0A70|\u0A32\u0A08|\u06A9\u0648|\u06A9\u06D2 \u0644\u06CC\u06D2|\u0995\u09C7|\u099C\u09A8\u09CD\u09AF)|[@\xD7:=-])\\s*$", "giu");
  const SIGNS = /[€£₹₽₺৳₩₫₦₱₪₴$¥]|\br\$|(?<![\p{L}\p{M}])(?:euros?|pounds?|dollars?|rupees?|rs\.?|dólares|livres|reais|real|руб\p{L}*\.?|евро|доллар\p{L}*|रुपये|रुपए|यूरो|ਰੁਪਏ|ਯੂਰੋ|روپے|یورو|يورو|دولار|টাকা|ইউরো|欧元|歐元|元|円|ユーロ|liras?|rupiah)(?![\p{L}\p{M}])/giu, EACH = /\s*(?:per|an?|each|pro|je|die|por|la|cada|par|l'|por|per|başına|за|प्रति|ਪ੍ਰਤੀ|فی|প্রতি|\/)\s*(?:hour|hr|h|day|piece|unit|item|stunde|tag|stück|hora|día|dia|unidad|heure|jour|jam|hari|saat|gün|час|день|घंटा|दिन|ਘੰਟਾ|گھنٹہ|ঘণ্টা)\s*$/iu;
  const WORK = /(?<![\p{L}\p{M}])(?:design|work|repairs?|cleaning|lessons?|consulting|development|photography|translations?|website|painting|gardening|tutoring|services?|training|delivery|diseño|limpieza|clases|trabajos?|reparaci[oó]n|traducci[oó]n|nettoyage|travaux|cours|réparation|traduction|limpeza|aulas|trabalho|tradução|уборк\p{L}*|ремонт\p{L}*|дизайн\p{L}*|урок\p{L}*|перевод\p{L}*|डिज़ाइन|डिजाइन|सफाई|मरम्मत)(?![\p{L}\p{M}])/iu;
  function parse(raw, day2) {
    let s = M().latin(raw).replace(/\s+/g, " ").trim();
    const x = { to: "", l: [], c: "", t: null, w: null };
    s = s.replace(/[,.]?\s*(?:due|payable|zahlbar|fällig|vence|pagar|à payer|vencimento)\D{0,12}(\d{1,3})\s*(?:days?|tagen?|días|dias|jours|hari|gün|дн\p{L}*|दिन|ਦਿਨ|يوم\p{L}*|دن|দিন|天|日)/iu, (m, n) => {
      x.w = +n;
      return "";
    });
    s = s.replace(/[,.]?\s*(?:\+|plus|and|with|mit|zzgl\.?|más|con|avec|com|mais|и|और|ve|dan|ditambah)?\s*(\d{1,2}(?:[.,]\d{1,3})?)\s*%\s*(?:vat|gst|tax|sales tax|mwst\.?|ust\.?|steuer|iva|tva|imposto|kdv|ppn|pajak|ндс|टैक्स|जीएसटी|ਟੈਕਸ|ضريبة|ٹیکس|ভ্যাট|税|稅|消費税)?/iu, (m, n) => {
      x.t = part(n);
      return " ";
    });
    const c = x.c = M().signOf(s) || "";
    s = s.replace(new RegExp("\\b" + (c || "XXX") + "\\b", "g"), " ").replace(SIGNS, " ").replace(LEAD, " ").replace(/\s+/g, " ").trim();
    const N = "\\d+(?:[.,'\u2019]\\d{2,3})*(?:[.,]\\d+)?", clean = (v) => {
      let o = str(v), was;
      do {
        was = o;
        o = o.replace(EDGE, "").trim();
      } while (o !== was);
      return o;
    };
    s.split(/[;\n،、]|,(?!\d)|\.\s|\s(?:and|und|y|et|e|plus|और|ਅਤੇ|اور|و|এবং|и|ve|dan|和|と)\s/iu).forEach((p) => {
      p = p.trim();
      if (!p) return;
      const F = [...p.matchAll(new RegExp(N, "g"))], cur = c || M().cur();
      if (!F.length) {
        const w = clean(p);
        if (!w) return;
        if (!x.to) x.to = w;
        else if (!x.l.length) x.first = w;
        else x.l[x.l.length - 1].w = str(x.l[x.l.length - 1].w ? x.l[x.l.length - 1].w + ", " + w : w);
        return;
      }
      let head = p.slice(0, F[0].index), name = clean(head), what = "";
      if (!x.to && !x.l.length) {
        const m = /^(.*?\p{L}.*?)\s*(?:\s(?:for|für|por|para|pour|untuk|için|за|के लिए|ਲਈ|کے لیے|জন্য)\s|:\s*|\s[-–]\s)(.+)$/iu.exec(name);
        if (m) {
          x.to = clean(m[1]);
          what = clean(m[2]);
        } else x.to = name;
      } else what = name;
      const A = F[0], Z = F[F.length - 1];
      let q = 1e3, unit = "";
      if (F.length > 1) {
        const v = part(A[0]);
        if (v) {
          q = v;
          unit = clean(p.slice(A.index + A[0].length, Z.index));
        }
      }
      const tail = clean(p.slice(Z.index + Z[0].length).replace(EACH, "")), a = price(Z[0], cur);
      if (a == null) return;
      what = str([what || x.first || "", unit, tail].filter(Boolean).join(what || x.first ? ", " : " "));
      x.first = "";
      x.l.push({ w: what && what[0].toUpperCase() + what.slice(1), q: unpart(q), p: M().plain(a, cur) });
    });
    if (x.to && WORK.test(x.to) && x.to === x.to.toLowerCase()) {
      const w = x.to;
      x.to = "";
      if (x.l.length) {
        const l = x.l[0];
        l.w = str(w[0].toUpperCase() + w.slice(1) + (l.w ? ", " + l.w[0].toLowerCase() + l.w.slice(1) : ""));
      } else x.first = w;
    }
    if (!x.l.length && x.first) x.l.push({ w: x.first, q: "1", p: "" });
    delete x.first;
    x.to = str(x.to, 90);
    return x;
  }
  const st = () => (root.__keychat || {}).S || {}, keep = () => {
    try {
      save();
    } catch (_) {
    }
  }, say = (t) => {
    if (root.toast) toast(t);
  }, id = () => Math.random().toString(36).slice(2, 10), pro = () => !root.kcPlan || kcPlan.pro(), sells = () => !root.kcPlan || kcPlan.canBuy(), lang = () => document.documentElement.lang || "en", today = () => M().dayStr(/* @__PURE__ */ new Date());
  const key = (v) => /^[\w-]{1,24}$/.test(String(v || "")) ? String(v) : "", num = (v) => Number.isFinite(v) ? v : 0, day = (v) => M().isDay(v) ? v : "", LOGO = /^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/=]{20,400000}$/;
  const who = (o) => {
    o = o && typeof o === "object" ? o : {};
    return { n: str(o.n, 90), a: text(o.a, 300), v: str(o.v, 60), p: text(o.p, 400) };
  };
  const row = (l) => l && typeof l === "object" && Number.isSafeInteger(l.q) && l.q > 0 && l.q < 1e10 && Number.isSafeInteger(l.p) && Math.abs(l.p) < 1e12 ? { w: str(l.w, 200), q: l.q, p: l.p, t: Number.isInteger(l.t) && l.t > 0 && l.t <= 1e5 ? l.t : 0 } : null;
  function inv(x) {
    if (!x || typeof x !== "object" || !key(x.id) || !str(x.no, 40) || !day(x.d) || !M().isCur(x.c)) return null;
    const l = (Array.isArray(x.l) ? x.l : []).slice(0, 100).map(row).filter(Boolean);
    if (!l.length) return null;
    const to = who(x.to);
    return to.n ? { id: x.id, no: str(x.no, 40), d: x.d, e: day(x.e), c: x.c, l, g: x.g ? 1 : 0, to, me: who(x.me), n: text(x.n, 600), z: /^[a-z]{2,3}$/.test(x.z) ? x.z : "en", r: /^[wmy]$/.test(x.r) ? x.r : "", nx: day(x.nx), at: Math.min(31, Math.max(1, Math.floor(num(x.at)) || +x.d.slice(8))), m: num(x.m), lg: x.lg ? 1 : 0, paid: day(x.paid), a: num(x.a) || Date.now(), u: num(x.u), s: sums({ l, g: x.g }).all } : null;
  }
  let seen = null;
  const mine = (o) => ({ ...who(o), t: Number.isInteger(o && o.t) && o.t > 0 && o.t <= 1e5 ? o.t : 0, w: Number.isInteger(o && o.w) && o.w >= 0 && o.w < 366 ? o.w : 14, g: o && o.g ? 1 : 0 });
  function data() {
    const s = st(), m = s.invoices;
    if (m && m === seen) return m;
    const o = m && typeof m === "object" ? m : {};
    return s.invoices = seen = { me: mine(o.me), logo: LOGO.test(o.logo) ? o.logo : "", list: (Array.isArray(o.list) ? o.list : []).map(inv).filter(Boolean), gone: (Array.isArray(o.gone) ? o.gone : []).map(key).filter(Boolean).slice(-500) };
  }
  function take(d) {
    if (!d || typeof d !== "object") return;
    const m = data(), gone = new Set(m.gone);
    for (const y of (Array.isArray(d.list) ? d.list : []).slice(0, 5e3)) {
      const x = inv(y);
      if (!x || gone.has(x.id)) continue;
      const i = m.list.findIndex((z) => z.id === x.id);
      if (i < 0) m.list.push(x);
      else if (x.u > m.list[i].u) m.list[i] = x;
    }
    if (!m.me.n) m.me = mine(d.me);
    if (!m.logo && LOGO.test(d.logo)) m.logo = d.logo;
    keep();
  }
  const LANGS = { en: "English", de: "Deutsch", es: "Espa\xF1ol", fr: "Fran\xE7ais", pt: "Portugu\xEAs", id: "Indonesia", tr: "T\xFCrk\xE7e", ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hi: "\u0939\u093F\u0928\u094D\u0926\u0940", pa: "\u0A2A\u0A70\u0A1C\u0A3E\u0A2C\u0A40", ur: "\u0627\u0631\u062F\u0648", ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", bn: "\u09AC\u09BE\u0982\u09B2\u09BE", zh: "\u7B80\u4F53\u4E2D\u6587", zht: "\u7E41\u9AD4\u4E2D\u6587", ja: "\u65E5\u672C\u8A9E" };
  async function wordsIn(l) {
    if (l !== "en" && !(root.kcLang || {})[l] && /^[a-z]{2,3}$/.test(l) && LANGS[l]) await new Promise((ok) => {
      const s = document.createElement("script");
      s.src = "lang/" + l + ".js";
      s.onload = s.onerror = ok;
      document.head.appendChild(s);
    });
    const D2 = (root.kcLang || {})[l] || {};
    return (k, ...a) => (Object.hasOwn(D2, k) ? D2[k] : k).replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  }
  const loc = (l) => (l === "zht" ? "zh-Hant" : l) + "-u-nu-latn", dayIn = (d, l) => {
    try {
      return (/* @__PURE__ */ new Date(d + "T12:00:00")).toLocaleDateString(loc(l), { day: "numeric", month: "long", year: "numeric" });
    } catch (_) {
      return d;
    }
  }, cash = (n, c, l) => {
    try {
      return new Intl.NumberFormat(loc(l), { style: "currency", currency: c, currencyDisplay: "narrowSymbol" }).format(Number(M().plain(n, c))).replace(/\u202f/g, "\xA0").replace(/[\u200e\u200f\u061c]/g, "");
    } catch (_) {
      return M().plain(n, c) + " " + c;
    }
  }, count = (n, l) => {
    try {
      return new Intl.NumberFormat(loc(l), { maximumFractionDigits: 3 }).format(n / 1e3).replace(/\u202f/g, "\xA0");
    } catch (_) {
      return unpart(n);
    }
  };
  const LATIN = /^[\x20-\x7e\u00a0-\u00ff\u20ac\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178]*$/;
  const FONT = 'Inter, "Noto Sans", "Noto Sans Devanagari", "Noto Naskh Arabic", system-ui, sans-serif', INK = [0.09, 0.1, 0.13], SOFT = [0.38, 0.4, 0.45], ACC = [0.12, 0.25, 0.75];
  async function pdf(x, logo2) {
    await kcPdfKit();
    const L = PDFLib, W = await wordsIn(x.z), doc = await L.PDFDocument.create(), F = [await doc.embedFont(L.StandardFonts.Helvetica), await doc.embedFont(L.StandardFonts.HelveticaBold)], rtl = /^(?:ar|ur)$/.test(x.z), PW = 595.28, PH = 841.89, X0 = 50, X1 = PW - 50, S = 4, cv = document.createElement("canvas"), g0 = cv.getContext("2d"), pics = /* @__PURE__ */ new Map();
    const plainly = (t) => LATIN.test(t), width = (t, z, b2) => {
      if (!t) return 0;
      if (plainly(t, b2)) return F[b2].widthOfTextAtSize(t, z);
      g0.font = `${b2 ? 700 : 400} ${z * S}px ${FONT}`;
      return g0.measureText(t).width / S;
    };
    let page = null, y = 0;
    const add = () => {
      page = doc.addPage([PW, PH]);
      y = PH - 50;
    }, flip = (v) => rtl ? PW - v : v, col = (c) => L.rgb(...c);
    const picture = async (t, z, b2, c) => {
      const k = [t, z, b2, c].join("|");
      if (!pics.has(k)) {
        const w = width(t, z, b2), n = document.createElement("canvas");
        n.width = Math.ceil((w + 2) * S);
        n.height = Math.ceil(z * 1.7 * S);
        const g = n.getContext("2d");
        g.font = `${b2 ? 700 : 400} ${z * S}px ${FONT}`;
        g.fillStyle = `rgb(${c.map((v) => Math.round(v * 255)).join()})`;
        g.textBaseline = "alphabetic";
        g.direction = /[\u0590-\u08ff]/.test(t) ? "rtl" : "ltr";
        g.textAlign = "left";
        g.fillText(t, S, z * 1.2 * S);
        pics.set(k, { img: await doc.embedPng(n.toDataURL("image/png")), w: n.width / S, h: n.height / S });
      }
      return pics.get(k);
    };
    async function put(t, v, at2, z, b2, side, c) {
      if (!t) return;
      b2 = b2 ? 1 : 0;
      c = c || INK;
      const w = width(t, z, b2), left2 = side === "e" !== rtl ? flip(v) - w : flip(v);
      if (plainly(t, b2)) return page.drawText(t, { x: left2, y: at2, size: z, font: F[b2], color: col(c) });
      const p = await picture(t, z, b2, c);
      page.drawImage(p.img, { x: left2 - 1, y: at2 - z * 0.5, width: p.w, height: p.h });
    }
    const wrap = (t, z, b2, room2) => {
      const O = [];
      for (const para of String(t || "").split("\n")) {
        let line2 = "";
        for (let w of para.split(/(\s+)/)) {
          if (!w) continue;
          if (width(line2 + w, z, b2) <= room2) {
            line2 += w;
            continue;
          }
          if (line2.trim()) {
            O.push(line2.trim());
            line2 = "";
          }
          if (!w.trim()) continue;
          while (width(w, z, b2) > room2) {
            let n = 1;
            const C = [...w];
            while (n < C.length && width(C.slice(0, n + 1).join(""), z, b2) <= room2) n++;
            O.push(C.slice(0, n).join(""));
            w = C.slice(n).join("");
            if (!w) break;
          }
          line2 = w;
        }
        O.push(line2.trim());
      }
      return O;
    };
    const block = async (t, v, z, b2, room2, c, side) => {
      for (const l of wrap(t, z, b2, room2)) {
        await put(l, v, y -= z * 1.45, z, b2, side || "s", c);
      }
    }, rule = (at2, c, h) => page.drawLine({ start: { x: X0, y: at2 }, end: { x: X1, y: at2 }, thickness: h || 0.6, color: col(c || [0.86, 0.87, 0.89]) });
    doc.setTitle(W("Invoice") + " " + x.no);
    doc.setAuthor(x.me.n);
    doc.setProducer("KC");
    doc.setCreator("KC");
    doc.setLanguage(x.z === "zht" ? "zh-Hant" : x.z);
    add();
    const top = y;
    let low = y;
    if (logo2 && x.lg) try {
      const bytes = Uint8Array.from(atob(logo2.split(",")[1]), (c) => c.charCodeAt(0)), im = /png/.test(logo2.slice(0, 22)) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes), k = Math.min(150 / im.width, 56 / im.height);
      page.drawImage(im, { x: rtl ? PW - X0 - im.width * k : X0, y: top - im.height * k, width: im.width * k, height: im.height * k });
      y = top - im.height * k - 14;
    } catch (_) {
    }
    page.drawRectangle({ x: rtl ? PW - X0 - 34 : X0, y: y - 5, width: 34, height: 5, color: col(ACC) });
    await put(W("Invoice"), X0, y -= 36, 26, 1, "s");
    low = y;
    y = top;
    for (const [k, v] of [["Invoice number", x.no], ["Date", dayIn(x.d, x.z)], ["Due on", x.e ? dayIn(x.e, x.z) : ""]]) if (v) {
      await put(W(k), X1, y -= 13, 9, 0, "e", SOFT);
      for (const l of wrap(v, 11, 1, 200)) await put(l, X1, y -= 14, 11, 1, "e");
      y -= 5;
    }
    y = Math.min(low, y) - 24;
    const mid = y, half = (X1 - X0) / 2;
    const party = async (h, p, v) => {
      y = mid;
      await put(W(h), v, y, 9, 0, "s", SOFT);
      await block(p.n, v, 11, 1, half - 20);
      await block(p.a, v, 10, 0, half - 20, SOFT);
      if (p.v) await block(W("Tax number") + ": " + p.v, v, 10, 0, half - 20, SOFT);
      return y;
    };
    const a = await party("From", x.me, X0), b = await party("Bill to", x.to, X0 + half);
    y = Math.min(a, b) - 30;
    const taxed = x.l.some((l) => l.t), R = taxed ? [X1, X1 - 92, X1 - 142, X1 - 232] : [X1, X1, X1 - 92, X1 - 182], room = R[3] - 55 - X0, head = async () => {
      for (const [t, v, e] of [["Description", X0, "s"], ["Quantity", R[3], "e"], ["Price", R[2], "e"], ...taxed ? [["Tax", R[1], "e"]] : [], ["Amount", X1, "e"]]) await put(W(t), v, y, 9, 1, e, SOFT);
      rule(y -= 8, ACC, 1.4);
    };
    await head();
    for (const l of x.l) {
      const O = wrap(l.w, 10.5, 0, room);
      if (y - O.length * 15 - 14 < 70) {
        add();
        await head();
      }
      const at2 = y - 17;
      await put(count(l.q, x.z), R[3], at2, 10.5, 0, "e");
      await put(cash(l.p, x.c, x.z), R[2], at2, 10.5, 0, "e");
      if (taxed) await put(l.t ? count(l.t, x.z) + "%" : "\u2013", R[1], at2, 10.5, 0, "e");
      await put(cash(amount(l), x.c, x.z), X1, at2, 10.5, 0, "e");
      y -= 2;
      for (const o of O) await put(o, X0, y -= 15, 10.5, 0, "s");
      rule(y -= 8);
    }
    const Q = sums(x), foot = Q.tax.length ? [[W(x.g ? "Without tax" : "Subtotal"), Q.net], ...Q.tax.map((t) => [W("Tax") + " " + count(t.r, x.z) + "%", t.t])] : [];
    if (y - foot.length * 18 - 60 < 60) add();
    y -= 8;
    for (const [t, v] of foot) {
      await put(t, X1 - 120, y -= 18, 10.5, 0, "e", SOFT);
      await put(cash(v, x.c, x.z), X1, y, 10.5, 0, "e");
    }
    y -= 28;
    const sum = cash(Q.all, x.c, x.z);
    await put(sum, X1, y, 17, 1, "e");
    await put(W("Total"), X1 - Math.max(120, width(sum, 17, 1) + 16), y, 12, 1, "e");
    y -= 30;
    for (const [h, t] of [["How to pay", x.me.p], ["", x.n]]) if (t) {
      const O = wrap(t, 10, 0, X1 - X0);
      if (y - Math.min(O.length, 6) * 15 - 24 < 50) add();
      if (h) await put(W(h), X0, y -= 12, 9, 0, "s", SOFT);
      for (const l of O) {
        if (y < 66) add();
        await put(l, X0, y -= 15, 10, 0, "s");
      }
      y -= 14;
    }
    const P = doc.getPages();
    if (P.length > 1) for (let i = 0; i < P.length; i++) {
      page = P[i];
      await put(x.no + "   " + (i + 1) + "/" + P.length, X1, 28, 9, 0, "e", SOFT);
    }
    return doc.save();
  }
  const pure = { part, price, amount, sums, next, parse, inv, plus };
  if (typeof document === "undefined") {
    root.kcInvoice = { _: pure };
    return;
  }
  let sheet = null, view = "list", at = "", D = null, busy = "", note = "", run = 0;
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, tag = () => pro() ? "" : "<i data-noi18n>Pro</i>", offer = () => pro() || sells(), btn = (a, t, main, more) => `<button type="button" class="btn${main ? "" : " ghost"}" data-iv="${a}">${E(T(t))}${more || ""}</button>`, nice = (d) => dayIn(d, lang() in LANGS ? lang() : "en"), show$ = (n, c) => cash(n, c, lang() in LANGS ? lang() : "en"), need = (t) => pro() || (kcPlan.wall(T("{1} is part of KC Pro.", T(t))), false);
  const used = () => root.kcPlan ? kcPlan.monthUsed("invoices") : 0, left = () => pro() ? Infinity : Math.max(0, kcPlan.FREE_LIMITS.invoices - used()), late = (x) => x.m && !x.paid && x.e && x.e < today(), find = (i) => data().list.find((x) => x.id === i);
  const state = (x) => x.paid ? T("Paid on {1}", nice(x.paid)) : !x.m ? T("Draft") : !x.e ? T("Not paid yet") : late(x) ? T("Was due on {1}", nice(x.e)) : T("Due on {1}", nice(x.e));
  function list() {
    const L = data().list.slice().sort((a, b) => !!a.paid - !!b.paid || (a.paid ? b.a - a.a : (a.e || "9") < (b.e || "9") ? -1 : 1)), O = {};
    for (const x of L) if (x.m && !x.paid) O[x.c] = (O[x.c] || 0) + x.s;
    const own = T("Write who, what and how much. KC does the sums, makes the PDF and shows who still has to pay.");
    return `<div class="kmo-add"><input id="kivText" autocomplete="off" dir="auto" placeholder="${E(T("Maria 3 hours at 40 euros"))}" aria-label="${E(T("Who, what and how much?"))}"><button type="button" class="btn" data-iv="new">${E(T("Make invoice"))}</button></div>` + (L.length ? `${Object.keys(O).length ? `<section class="kmo-sum"><p class="kmo-soft">${E(T("Still to come"))}</p>${Object.entries(O).map(([c, n]) => `<p class="kmo-all"><b data-noi18n>${E(show$(n, c))}</b></p>`).join("")}${Object.keys(O).length > 1 ? `<p class="kmo-soft">${E(T("Each currency has its own total. KC does not add them together."))}</p>` : ""}</section>` : ""}<div class="kmo-list">${L.slice(0, 300).map((x) => `<button type="button" data-iv="see" data-id="${E(x.id)}"><span><b dir="auto" data-noi18n>${E(x.to.n)}</b><small${late(x) ? ' class="over"' : ""}><bdi data-noi18n>${E(x.no)}</bdi> \xB7 ${E(state(x))}</small></span><b data-noi18n>${E(show$(x.s, x.c))}</b></button>`).join("")}</div>${offer() ? `<div class="kmo-row">${btn("excel", "Save as Excel", false, tag())}</div>` : ""}` : root.kcDesign ? kcDesign.scene("clipboard", "coral", own) : `<p class="kmo-soft">${E(own)}</p>`) + (pro() ? "" : `<p class="kmo-soft">${E(T("Free invoices left this month: {1}", left()))}</p>`);
  }
  const inp = (n, l, v, more) => `<label>${E(T(l))}<input name="${n}" dir="auto" autocomplete="off" value="${E(v)}" ${more || 'maxlength="90"'}></label>`, area = (n, l, v, hint, rows) => `<label>${E(T(l))}<textarea name="${n}" dir="auto" rows="${rows || 2}" maxlength="600" placeholder="${E(hint ? T(hint) : "")}">${E(v)}</textarea></label>`, sel = (n, l, O, v) => `<label>${E(T(l))}<select name="${n}">${O.map(([k, t]) => `<option value="${E(k)}"${k === v ? " selected" : ""}>${E(t)}</option>`).join("")}</select></label>`;
  const line = (l, i) => `<div class="kmo-card" data-l="${i}">${inp("w", "Description", l.w, 'maxlength="200"')}<div class="kiv-three">${inp("q", "Quantity", l.q, 'inputmode="decimal" maxlength="12" dir="ltr"')}${inp("p", "Price", l.p, 'inputmode="text" maxlength="16" dir="ltr"')}${inp("t", "Tax %", l.t, 'inputmode="decimal" maxlength="7" dir="ltr"')}</div><div class="kiv-end">${D.l.length > 1 ? `<button type="button" class="kmo-link" data-iv="less" data-i="${i}">${E(T("Remove"))}</button>` : "<span></span>"}<output data-o="${i}" data-noi18n></output></div></div>`;
  const known = () => [...new Map(data().list.map((x) => [x.to.n, x.to])).values()].slice(-60);
  function form() {
    return `<div class="kmo-card">${inp("tn", "Bill to", D.tn, 'maxlength="90" list="kivWho"')}<datalist id="kivWho">${known().map((p) => `<option value="${E(p.n)}"></option>`).join("")}</datalist>${area("ta", "Address", D.ta)}${inp("tv", "Tax number (if needed)", D.tv, 'maxlength="60"')}</div>${D.l.map(line).join("")}<div class="kmo-row">${btn("more", "Add a line")}</div>
      <details${D.open === "me" || !D.mn ? " open" : ""} data-d="me"><summary>${E(T("From you"))}</summary><div class="kmo-card">${inp("mn", "Your name or business", D.mn)}${area("ma", "Address", D.ma)}${inp("mv", "Tax number (if you have one)", D.mv, 'maxlength="60"')}${area("mp", "How to pay", D.mp, "Bank account, payment link\u2026")}${offer() ? `<div class="kmo-row">${data().logo ? `<img class="kiv-logo" src="${E(data().logo)}" alt="${E(T("Your logo"))}">${btn("nologo", "Remove logo")}` : btn("logo", "Add your logo", false, tag())}</div>` : ""}</div></details>
      <details${D.open === "more" ? " open" : ""} data-d="more"><summary>${E(T("Number, dates, currency, language"))}</summary><div class="kmo-card">${inp("no", "Invoice number", D.no, 'maxlength="40"')}<div class="kmo-two">${inp("d", "Date", D.d, 'type="date"')}${inp("e", "Due on", D.e, 'type="date"')}</div><div class="kmo-two"><label>${E(T("Currency"))}<select name="c" data-noi18n>${M().curs(D.c)}</select></label>${sel("z", "Language of the invoice", Object.entries(LANGS), D.z)}</div><label class="kiv-tick"><input type="checkbox" name="g"${D.g ? " checked" : ""}>${E(T("My prices already include tax"))}</label>${offer() ? sel("r", "Repeats", [["", T("Once")], ["w", T("Every week")], ["m", T("Every month")], ["y", T("Every year")]].map(([k, t], i) => [k, t + (i && !pro() ? " (Pro)" : "")]), D.r) : ""}${area("n", "Note", D.n, "Thank you for your order")}</div></details>
      <p class="kmo-all kiv-all"><span>${E(T("Total"))}</span><b data-sum data-noi18n></b></p><p class="kmo-soft" data-tax></p><div class="kmo-row">${btn("look", "See the invoice", true)}${btn("cancel", "Cancel")}</div><p class="kmo-soft">${E(T("KC does the sums. Which tax applies and what must be on an invoice depends on your country: check that."))}</p>`;
  }
  function read() {
    const c = D.c;
    let bad = "";
    const l = D.l.map((x, i) => {
      const q = part(x.q), p = price(x.p, c), t = str(x.t) ? part(String(x.t).replace("%", "")) : 0;
      if (!bad) bad = !str(x.w) ? i + ":w" : !q ? i + ":q" : p == null ? i + ":p" : t == null || t > 1e5 ? i + ":t" : "";
      return { w: str(x.w, 200), q, p, t: t || 0 };
    });
    return { l, bad };
  }
  function total() {
    const R = read(), ok = (l) => l.q && l.p != null;
    R.l.forEach((l, i) => {
      const o = sheet.querySelector(`[data-o="${i}"]`);
      if (o) o.textContent = ok(l) ? show$(amount(l), D.c) : "";
    });
    const S = sums({ l: R.l.filter(ok), g: D.g }), b = sheet.querySelector("[data-sum]");
    if (b) {
      b.textContent = show$(S.all, D.c);
      sheet.querySelector("[data-tax]").textContent = S.tax.map((t) => T(D.g ? "Includes {1} tax ({2}%)" : "With {1} tax ({2}%)", show$(t.t, D.c), unpart(t.r))).join(" \xB7 ");
    }
  }
  const fromMe = () => {
    const m = data().me, b = st().biz || {}, f = (k, ...x) => m[k] || x.filter((v) => typeof v === "string" && v.trim()).join("\n").trim();
    return { ...m, n: f("n", b.biz || b.me), a: m.n ? m.a : f("a", b.place, b.phone, b.mail), v: m.n ? m.v : f("v", b.taxno), p: m.n ? m.p : f("p", b.bank) };
  };
  const blank = (o) => {
    const m = fromMe(), d = today(), t = m.t ? unpart(m.t) : "", c = !data().list.length && M().isCur((st().biz || {}).cur) ? st().biz.cur : M().cur();
    return { id: "", tn: "", ta: "", tv: "", l: [{ w: "", q: "1", p: "", t }], mn: m.n, ma: m.a, mv: m.v, mp: m.p, no: next(data().list, d), d, e: plus(d, m.w), c, z: lang() in LANGS ? lang() : "en", g: m.g, r: "", n: "", open: "", ...o };
  };
  const draftOf = (x) => ({ id: x.id, tn: x.to.n, ta: x.to.a, tv: x.to.v, l: x.l.map((l) => ({ w: l.w, q: unpart(l.q), p: M().plain(l.p, x.c), t: l.t ? unpart(l.t) : "" })), mn: x.me.n, ma: x.me.a, mv: x.me.v, mp: x.me.p, no: x.no, d: x.d, e: x.e, c: x.c, z: x.z, g: x.g, r: x.r, n: x.n, open: "", m: x.m });
  function fill(name) {
    const w = str(name).toLowerCase(), x = w && data().list.slice().reverse().find((y) => y.to.n.toLowerCase() === w || w.length > 2 && y.to.n.toLowerCase().startsWith(w + " "));
    if (!x) return;
    D.tn = x.to.n;
    if (!D.ta) D.ta = x.to.a;
    if (!D.tv) D.tv = x.to.v;
    D.z = x.z;
    D.g = x.g;
    if (!D.said) D.c = x.c;
    const t = x.l.find((l) => l.t);
    if (t) D.l.forEach((l) => {
      if (!l.t) l.t = unpart(t.t);
    });
  }
  function start(raw) {
    const p = str(raw) ? parse(raw) : null;
    D = blank();
    if (p) {
      D.tn = p.to;
      if (p.c) {
        D.c = p.c;
        D.said = 1;
      }
      if (p.l.length) D.l = p.l.map((l) => ({ ...l, t: p.t == null ? D.l[0].t : unpart(p.t) }));
      if (p.w != null) D.e = plus(D.d, p.w);
      fill(p.to);
    }
    view = "form";
    show();
  }
  function copy(x, again2) {
    D = { ...draftOf(x), id: "", m: 0, no: next(data().list, today()), d: today(), e: x.e ? plus(today(), Math.round((new Date(x.e) - new Date(x.d)) / 864e5)) : "", r: again2 ? x.r : "", from: again2 ? x.id : "", mn: data().me.n || x.me.n, ma: data().me.a, mv: data().me.v, mp: data().me.p };
    view = "form";
    show();
  }
  function look() {
    const R = read(), m = data(), old = D.id && find(D.id), mark = (q, o) => {
      const d = o && sheet.querySelector(`[data-d="${o}"]`);
      if (d) d.open = true;
      const f = sheet.querySelector(q);
      f.classList.add("miss");
      f.focus();
      say(T("Fill in the marked field."));
    };
    if (!str(D.tn)) return mark('[name="tn"]');
    if (R.bad) {
      const [i, n] = R.bad.split(":");
      return mark(`[data-l="${i}"] [name="${n}"]`);
    }
    if (!str(D.mn)) return mark('[name="mn"]', "me");
    if (!str(D.no)) return mark('[name="no"]', "more");
    if (!M().isDay(D.d)) return mark('[name="d"]', "more");
    if (D.e && (!M().isDay(D.e) || D.e < D.d)) return mark('[name="e"]', "more");
    if (m.list.some((x2) => x2.no === str(D.no, 40) && x2.id !== D.id)) {
      mark('[name="no"]', "more");
      return say(T("You already have an invoice with this number."));
    }
    if (old && old.m && (old.no !== str(D.no, 40) || old.to.n !== str(D.tn, 90))) return say(T("This invoice is finished. For another customer or number, start a new one."));
    if (D.r && !(old && old.r) && !D.from && !need("Repeating invoices")) {
      D.r = "";
      return show();
    }
    const S = sums({ l: R.l, g: D.g });
    if (S.all <= 0) return say(T("The total must be more than zero."));
    if (!Number.isSafeInteger(S.all)) return say(T("This amount is too large."));
    const x = inv({ id: D.id || id(), no: D.no, d: D.d, e: D.e, c: D.c, l: R.l, g: D.g, to: { n: D.tn, a: D.ta, v: D.tv }, me: { n: D.mn, a: D.ma, v: D.mv, p: D.mp }, n: D.n, z: D.z, r: D.r, m: old ? old.m : 0, lg: old && old.m ? old.lg : pro() && m.logo ? 1 : 0, paid: old ? old.paid : "", a: old ? old.a : Date.now(), u: Date.now() });
    const src = D.from && find(D.from);
    x.at = src ? src.at : old && old.r === x.r && old.d === x.d ? old.at : +x.d.slice(8);
    x.nx = x.r ? old && old.nx && old.r === x.r && old.d === x.d ? old.nx : M().move({ d: x.d, e: x.r, at: x.at }) : "";
    if (old) m.list[m.list.indexOf(old)] = x;
    else m.list.push(x);
    if (src) {
      src.r = "";
      src.nx = "";
      src.u = Date.now();
    }
    const t = x.l.map((l) => l.t);
    m.me = mine({ ...x.me, t: t.every((v) => v === t[0]) ? t[0] : m.me.t, w: x.e ? Math.round((new Date(x.e) - new Date(x.d)) / 864e5) : m.me.w, g: x.g });
    keep();
    at = x.id;
    D = null;
    view = "one";
    show();
    again();
  }
  const again = () => {
    try {
      renderAll();
    } catch (_) {
    }
  };
  function one(x) {
    return `<div data-pic class="kiv-pic"><p class="kmo-soft" role="status">${E(T("Making the invoice\u2026"))}</p></div><h3 dir="auto" data-noi18n>${E(x.to.n)} \xB7 ${E(show$(x.s, x.c))}</h3><p class="kmo-soft${late(x) ? " over" : ""}">${E(state(x))}</p>
    <div class="kmo-row">${btn("file", x.m ? "Save or share again" : "Finish: save or share the PDF", !x.m || x.paid)}</div>${x.m ? `<div class="kmo-row">${x.paid ? btn("unpaid", "Not paid yet") : btn("paid", "It's paid", true)}${!x.paid && offer() ? btn("remind", "Write a reminder", false, tag()) : ""}</div>` : pro() ? "" : `<p class="kmo-soft">${E(T("Free invoices left this month: {1}", left()))}</p>`}<div class="kmo-row">${btn("edit", "Change")}${btn("copy", "Use again")}${btn("bin", "Delete")}</div>${x.m ? `<p class="kmo-soft">${E(T("Already sent it? In many countries a sent invoice may not simply be changed or deleted. Send a correction instead."))}</p>` : ""}<p class="kmo-soft">${E(T("This is an ordinary PDF invoice. Some countries require a special electronic invoice for some customers, which this is not."))}</p><div class="kmo-row">${btn("back", "Back")}</div>`;
  }
  const remind = () => `<div class="kmo-card"><label>${E(T("Reminder"))}<textarea name="note" rows="9" maxlength="2000" dir="auto">${E(note)}</textarea></label></div><p class="kmo-soft">${E(T("Read it, change it, and send it yourself. KC sends nothing."))}</p><div class="kmo-row">${btn("copytext", "Copy", true)}${navigator.share ? btn("sharetext", "Share") : ""}${btn("one", "Back")}</div>`;
  async function letter(x) {
    const W = await wordsIn(x.z), n = Math.round((new Date(today()) - new Date(x.e || today())) / 864e5);
    return [W("Hello {1},", x.to.n), "", W(n > 21 ? "We still have not received the payment for invoice {1} of {2}." : "This is a friendly reminder about invoice {1} of {2}.", x.no, dayIn(x.d, x.z)), W("Open amount: {1}", cash(x.s, x.c, x.z)) + (x.e ? "\n" + W("It was due on {1}.", dayIn(x.e, x.z)) : ""), x.me.p ? "\n" + W("How to pay") + ":\n" + x.me.p : "", "", W("If you have already paid, please ignore this message. Thank you!"), "", x.me.n].join("\n").replace(/\n{3,}/g, "\n\n");
  }
  async function preview(x) {
    const my = ++run, el = sheet.querySelector("[data-pic]");
    try {
      const b = await pdf(x, data().logo);
      await kcPdfJs();
      const d = await pdfjsLib.getDocument({ data: b.slice() }).promise, out = [];
      for (let i = 1; i <= Math.min(3, d.numPages); i++) {
        const g = await d.getPage(i), v = g.getViewport({ scale: 2 }), c = document.createElement("canvas");
        c.width = v.width;
        c.height = v.height;
        await g.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
        out.push(c);
      }
      if (my !== run || !el.isConnected) return;
      el.textContent = "";
      for (const c of out) {
        c.setAttribute("role", "img");
        c.setAttribute("aria-label", T("Invoice") + " " + x.no);
        el.appendChild(c);
      }
      if (d.numPages > 3) el.insertAdjacentHTML("beforeend", `<p class="kmo-soft">${E(T("{1} pages", d.numPages))}</p>`);
    } catch (_) {
      if (my === run && el.isConnected) el.innerHTML = `<p class="kmo-warn">${E(T("KC couldn't make the PDF. Connect to the internet once and try again."))}</p>`;
    }
  }
  async function finish(x) {
    if (busy) return;
    if (!x.m && !left()) return kcPlan.wall(T("You've made this month's {1} free invoices. Pro has no monthly limit.", kcPlan.FREE_LIMITS.invoices), T("You've made this month's {1} free invoices. Your drafts stay here.", kcPlan.FREE_LIMITS.invoices));
    busy = 1;
    try {
      const b = await pdf(x, data().logo);
      await saveBlob(b, (x.no + " " + x.to.n).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").slice(0, 80) + ".pdf", "application/pdf");
      if (!x.m) {
        x.m = Date.now();
        x.u = Date.now();
        if (root.kcPlan && !pro()) kcPlan.monthUse("invoices");
        keep();
        show();
        again();
      }
    } catch (_) {
      say(T("KC couldn't make the PDF. Connect to the internet once and try again."));
    }
    busy = "";
  }
  function pay(x, on) {
    x.paid = on ? today() : "";
    x.u = Date.now();
    keep();
    again();
  }
  function remove(x) {
    const m = data(), was = m.list.slice();
    m.list = was.filter((y) => y !== x);
    m.gone.push(x.id);
    keep();
    view = "list";
    show();
    again();
    if (root.kcUndoToast) kcUndoToast(T("Removed"), () => {
      m.list = was;
      m.gone = m.gone.filter((y) => y !== x.id);
      keep();
      if (sheet.classList.contains("show")) show();
      again();
    });
  }
  function excel() {
    const safe = (s) => /^[=+\-@\t]/.test(s) ? "'" + s : s, L = data().list.filter((x) => x.m).sort((a, b) => a.d < b.d ? -1 : 1), H = ["Invoice number", "Date", "Due on", "Bill to", "Without tax", "Tax", "Total", "Currency", "Paid on"].map((x) => T(x));
    return saveBlob(KCTools.xlsx({ sheets: [{ name: T("My invoices"), rows: [H].concat(L.map((x) => {
      const s = sums(x), n = (v) => Number(M().plain(v, x.c));
      return [safe(x.no), x.d, x.e, safe(x.to.n), n(s.net), n(s.all - s.net), n(s.all), x.c, x.paid];
    })) }] }), "kc-invoices.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  async function logo(f) {
    try {
      const b = await createImageBitmap(f), k = Math.min(1, 600 / Math.max(b.width, b.height)), c = document.createElement("canvas");
      c.width = Math.round(b.width * k);
      c.height = Math.round(b.height * k);
      c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
      let u = c.toDataURL("image/png");
      if (u.length > 3e5) {
        const g = c.getContext("2d");
        g.globalCompositeOperation = "destination-over";
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        u = c.toDataURL("image/jpeg", 0.85);
      }
      if (!LOGO.test(u)) throw new Error("size");
      data().logo = u;
      keep();
      D.open = "me";
      show();
    } catch (_) {
      say(T("Couldn't read {1}", f.name));
    }
  }
  function show() {
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.className = "sheet";
      sheet.id = "kcInvoiceSheet";
      sheet.setAttribute("data-size", "full");
      sheet.innerHTML = `<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div><div class="bd kmo kiv"></div><input type="file" accept="image/png,image/jpeg,image/webp" hidden></div>`;
      document.body.appendChild(sheet);
      sheet.addEventListener("click", click);
      sheet.addEventListener("input", (e) => {
        const n = e.target.name, l = e.target.closest("[data-l]");
        e.target.classList.remove("miss");
        if (n === "note") {
          note = e.target.value;
          return;
        }
        if (!D || !n) return;
        const v = e.target.type === "checkbox" ? +e.target.checked : e.target.value;
        if (l) D.l[+l.dataset.l][n] = v;
        else D[n] = v;
        if (n === "c") D.said = 1;
        total();
      });
      sheet.addEventListener("toggle", (e) => {
        if (D && e.target.dataset.d && e.target.open) D.open = e.target.dataset.d;
      }, true);
      sheet.addEventListener("change", (e) => {
        if (e.target.type === "file") {
          const f = e.target.files[0];
          e.target.value = "";
          if (f) logo(f);
        } else if (D && !D.id && e.target.name === "tn") {
          const was = JSON.stringify(D);
          fill(D.tn);
          if (JSON.stringify(D) !== was) show();
        }
      });
      sheet.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing && e.target.id === "kivText") act("new");
      });
    }
    const x = find(at);
    if ((view === "one" || view === "remind") && !x) view = "list";
    run++;
    sheet.querySelector(".hd b").textContent = T(view === "form" ? D.id ? "Change" : "New invoice" : view === "remind" ? "Reminder" : "My invoices");
    sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    sheet.querySelector(".bd").innerHTML = view === "form" ? form() : view === "one" ? one(x) : view === "remind" ? remind() : list();
    sheet.classList.add("show");
    if (view === "form") total();
    if (view === "one") preview(x);
  }
  async function act(a, b) {
    const x = find(at), top = () => sheet.querySelector(".bd").scrollTo(0, 0);
    if (a === "new") {
      start(document.getElementById("kivText").value);
      return top();
    }
    if (a === "see") {
      at = b.dataset.id;
      view = "one";
      show();
      return top();
    }
    if (a === "back") {
      view = "list";
      show();
      return top();
    }
    if (a === "one") {
      view = "one";
      return show();
    }
    if (a === "excel") return need("Save as Excel") && excel();
    if (a === "more") {
      D.l.push({ w: "", q: "1", p: "", t: D.l[D.l.length - 1].t });
      show();
      return sheet.querySelector(`[data-l="${D.l.length - 1}"] [name="w"]`).focus();
    }
    if (a === "less") {
      D.l.splice(+b.dataset.i, 1);
      return show();
    }
    if (a === "cancel") {
      view = D.id ? "one" : "list";
      D = null;
      return show();
    }
    if (a === "look") return look();
    if (a === "logo") return need("Your logo") && sheet.querySelector("[type=file]").click();
    if (a === "nologo") {
      data().logo = "";
      keep();
      D.open = "me";
      return show();
    }
    if (!x) return;
    if (a === "file") return finish(x);
    if (a === "paid" || a === "unpaid") {
      pay(x, a === "paid");
      return show();
    }
    if (a === "edit") {
      D = draftOf(x);
      view = "form";
      show();
      return top();
    }
    if (a === "copy") {
      copy(x);
      return top();
    }
    if (a === "bin") return remove(x);
    if (a === "remind") {
      if (!need("Payment reminders")) return;
      note = await letter(x);
      view = "remind";
      return show();
    }
    if (a === "copytext") try {
      await navigator.clipboard.writeText(note);
      return say(T("Copied"));
    } catch (_) {
      const t = sheet.querySelector("[name=note]");
      t.focus();
      return t.select();
    }
    if (a === "sharetext") try {
      await navigator.share({ text: note });
    } catch (_) {
    }
  }
  function click(e) {
    if (e.target === sheet || e.target.closest("[data-close]")) {
      sheet.classList.remove("show");
      run++;
      return;
    }
    const b = e.target.closest("[data-iv]");
    if (b) act(b.dataset.iv, b);
  }
  function open(o) {
    o = o || {};
    const x = find(o.id || o.again);
    if (x && o.again) return copy(x, true);
    if (x) {
      at = x.id;
      view = "one";
      D = null;
    } else if (o.text && /\d/.test(o.text)) return start(o.text);
    else if (o.text) {
      view = "list";
      D = null;
    } else if (!D) view = "list";
    show();
  }
  root.kcInvoice = { open, take, _: { ...pure, data, pdf, letter } };
})(typeof window === "undefined" ? globalThis : window);
