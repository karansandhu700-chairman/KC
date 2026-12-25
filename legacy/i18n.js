(function() {
  "use strict";
  if (window.kcI18n) return;
  const LANGS = { en: "English", ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", es: "Espa\xF1ol", hi: "\u0939\u093F\u0928\u094D\u0926\u0940", fr: "Fran\xE7ais", pt: "Portugu\xEAs", de: "Deutsch", id: "Bahasa Indonesia", tr: "T\xFCrk\xE7e", ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", ur: "\u0627\u0631\u062F\u0648", pa: "\u0A2A\u0A70\u0A1C\u0A3E\u0A2C\u0A40", bn: "\u09AC\u09BE\u0982\u09B2\u09BE", zh: "\u4E2D\u6587", ja: "\u65E5\u672C\u8A9E" };
  const RTL = { ar: true, ur: true };
  const SPEECH = { en: "en-US", ar: "ar-SA", es: "es-ES", hi: "hi-IN", fr: "fr-FR", pt: "pt-BR", de: "de-DE", id: "id-ID", tr: "tr-TR", ru: "ru-RU", ur: "ur-PK", pa: "pa-IN", bn: "bn-IN", zh: "zh-CN", ja: "ja-JP" };
  const D = window.kcLang = window.kcLang || {};
  const PAT = {};
  function patterns(l) {
    return PAT[l] || (PAT[l] = Object.keys(D[l]).filter((k) => k.includes("{1}")).sort((x, y) => y.length - x.length).map((k) => {
      const [a, b] = k.split("{1}");
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const f = a + b, short = f.replace(/[^A-Za-z]/g, "").length < 20 && !/[:.?!…]/.test(f);
      return { re: new RegExp("^" + esc(a) + (short ? "([^\\d.]{0,6}[\\d.].*?)" : "(.+?)") + esc(b) + "$"), to: D[l][k] };
    }));
  }
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function pick() {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q && own(LANGS, q)) {
        localStorage.setItem("kc-lang", q);
        return q;
      }
    } catch (e) {
    }
    try {
      const s = localStorage.getItem("kc-lang");
      if (s && own(LANGS, s)) return s;
    } catch (e) {
    }
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (const l of langs) {
      const c = String(l).slice(0, 2).toLowerCase();
      if (own(LANGS, c)) return c;
    }
    return "en";
  }
  let lang = pick(), want = "";
  const VER = (document.currentScript && document.currentScript.src || "").split("?")[1] || "";
  function fetchWords(l) {
    const src = "lang/" + l + ".js" + (VER ? "?" + VER : "");
    if (document.readyState === "loading" && document.currentScript) {
      document.write('<script src="' + src + '"><\/script>');
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.onerror = () => {
      s.remove();
      if (want === l) {
        want = "";
        renderRow();
        chips(true);
        if (typeof window.toast === "function") toast(t("You're offline. Connect to the internet and try again."));
      }
    };
    document.head.appendChild(s);
  }
  function ready(l) {
    if (want === l) set(l);
    else if (lang === l && document.readyState !== "loading") apply();
  }
  if (lang !== "en" && !D[lang]) fetchWords(lang);
  if (lang !== "en") try {
    navigator.serviceWorker.ready.then(() => setTimeout(() => fetch("lang/" + lang + ".js" + (VER ? "?" + VER : "")).catch(() => {
    }), 2e3));
  } catch (_) {
  }
  function look(en) {
    if (lang === "en" || !en || !D[lang]) return null;
    const d = D[lang];
    const k = en.trim();
    if (d[k] != null) return en.replace(k, d[k]);
    for (const p of patterns(lang)) {
      const m = p.re.exec(k);
      if (m) return en.replace(k, p.to.replace("{1}", m[1]));
    }
    return null;
  }
  function t(key, ...args) {
    const d = lang !== "en" && D[lang] && D[lang][key];
    let s = d || key;
    args.forEach((a, i) => {
      s = s.replace("{" + (i + 1) + "}", a);
    });
    return s;
  }
  const SKIP = "#thread .b, .msg.user, pre, code, textarea, [contenteditable], [data-noi18n], .genimg, .art-body";
  const SKIP_ATTR = "#thread .b, .msg.user, pre, code, [data-noi18n], .genimg, .art-body";
  const ATTRS = ["placeholder", "aria-label", "title"];
  const orig = /* @__PURE__ */ new WeakMap(), hits = /* @__PURE__ */ new WeakMap();
  function tooMany(o) {
    var _a;
    const now = Date.now(), h = hits.get(o) || { n: 0, t: 0, l: null };
    if (now - h.t > 1e3 || h.l !== lang) h.n = 0;
    h.n++;
    h.t = now;
    h.l = lang;
    hits.set(o, h);
    if (h.n === 12 && window.kcI18nDebug) console.log("kc-i18n gave up on", o.nodeValue || ((_a = o.outerHTML) == null ? void 0 : _a.slice(0, 80)));
    return h.n > 12;
  }
  function doText(n) {
    const el = n.parentElement;
    if (!el || el.closest(SKIP) || /^(SCRIPT|STYLE)$/.test(el.tagName)) return;
    let en = orig.get(n);
    if (en == null || n.nodeValue !== en && n.nodeValue !== n.__kcTo) {
      en = n.nodeValue;
      orig.set(n, en);
    }
    const to = look(en) || en;
    if (n.nodeValue !== to) {
      if (tooMany(n)) return;
      n.__kcTo = to;
      n.nodeValue = to;
    }
  }
  function doAttrs(el) {
    if (el.closest && el.closest(SKIP_ATTR)) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const key = "__kcEn_" + a, cur = el.getAttribute(a);
      if (el[key] == null || cur !== el[key] && cur !== el["__kcTo_" + a]) el[key] = cur;
      const to = look(el[key]) || el[key];
      if (cur !== to) {
        if (tooMany(el)) return;
        el["__kcTo_" + a] = to;
        el.setAttribute(a, to);
      }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      doText(root);
      return;
    }
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while (n = w.nextNode()) {
      if (n.nodeType === 3) {
        if (n.nodeValue.trim()) doText(n);
      } else doAttrs(n);
    }
  }
  let busy = false;
  const mo = new MutationObserver((list) => {
    if (busy) return;
    busy = true;
    try {
      for (const m of list) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
      chips(false);
    } finally {
      busy = false;
    }
  });
  function setDir() {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL[lang] ? "rtl" : "ltr";
  }
  function apply() {
    setDir();
    walk(document.body);
  }
  function set(l) {
    if (!own(LANGS, l)) return;
    if (l !== "en" && !D[l]) {
      if (want !== l) {
        want = l;
        fetchWords(l);
      }
      return;
    }
    want = "";
    lang = l;
    try {
      localStorage.setItem("kc-lang", l);
    } catch (e) {
    }
    apply();
    renderRow();
    chips(true);
  }
  const GLOBE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
  function chipHtml() {
    return `<p class="kc-anylang">${t("Type or speak in any language. KC answers in yours.")}</p><label class="kc-langbtn" data-noi18n>${GLOBE}<span>${LANGS[lang]}</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select aria-label="Language">${Object.keys(LANGS).map((k) => `<option value="${k}"${k === lang ? " selected" : ""}>${LANGS[k]}</option>`).join("")}</select></label>`;
  }
  function chips(redraw) {
    for (const [sel, after] of [["#thread .empty", ":scope > :last-child"], ["#welcome .wcard", ":scope > p:last-of-type"]]) {
      const host = document.querySelector(sel);
      if (!host) continue;
      let bar = host.querySelector(":scope > .kc-langbar");
      if (bar && !redraw) continue;
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "kc-langbar";
        const ref = host.querySelector(after);
        ref ? ref.after(bar) : host.appendChild(bar);
      }
      bar.innerHTML = chipHtml();
      bar.querySelector("select").addEventListener("change", (e) => set(e.target.value));
    }
  }
  function speechLang() {
    const phone = navigator.language || "en-US";
    let chosen = null;
    try {
      chosen = localStorage.getItem("kc-lang");
    } catch (e) {
    }
    if (!chosen || phone.slice(0, 2).toLowerCase() === lang) return phone;
    return SPEECH[lang] || phone;
  }
  function textLang(text) {
    const t2 = String(text || "");
    if (/[\u0600-\u06FF]/.test(t2)) return /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t2) ? "ur-PK" : "ar-SA";
    if (/[\u0900-\u097F]/.test(t2)) return "hi-IN";
    if (/[\u0980-\u09FF]/.test(t2)) return "bn-IN";
    if (/[\u0A00-\u0A7F]/.test(t2)) return "pa-IN";
    if (/[\u3040-\u30FF]/.test(t2)) return "ja-JP";
    if (/[\uAC00-\uD7AF]/.test(t2)) return "ko-KR";
    if (/[\u4E00-\u9FFF]/.test(t2)) return "zh-CN";
    if (/[\u0400-\u04FF]/.test(t2)) return "ru-RU";
    if (/[\u0590-\u05FF]/.test(t2)) return "he-IL";
    if (/[\u0E00-\u0E7F]/.test(t2)) return "th-TH";
    if (/[\u0370-\u03FF]/.test(t2)) return "el-GR";
    if (/[\u0B80-\u0BFF]/.test(t2)) return "ta-IN";
    return SPEECH[lang] || navigator.language || "en-US";
  }
  function renderRow() {
    const page = document.querySelector('.spage[data-page="general"] .sgrp');
    if (!page) return;
    let row = document.getElementById("kcLangRow");
    if (!row) {
      row = document.createElement("label");
      row.className = "srow";
      row.id = "kcLangRow";
      row.innerHTML = `<i class="sic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg></i><span>Language</span><select id="kcLangSel" data-noi18n aria-label="Language" style="margin-inline-start:auto;font:inherit;color:inherit;background:none;border:0;max-width:50%"></select>`;
      page.insertBefore(row, page.firstChild);
      row.querySelector("select").addEventListener("change", (e) => set(e.target.value));
    }
    const sel = row.querySelector("select");
    sel.innerHTML = Object.keys(LANGS).map((k) => `<option value="${k}"${k === lang ? " selected" : ""}>${LANGS[k]}</option>`).join("");
  }
  const css = document.createElement("style");
  css.textContent = `html[dir=rtl] .srow>svg:last-child,html[dir=rtl] .srow>svg:last-of-type{transform:scaleX(-1)}
html[dir=rtl] #thread .msg .b{unicode-bidi:plaintext;text-align:start}
.kc-langbar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:6px auto 14px}
.kc-anylang{margin:0;font-size:14px;color:var(--muted,#777);text-align:center;line-height:1.4}
.kc-langbtn{position:relative;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--line,#ddd);border-radius:999px;font-size:14px;cursor:pointer;color:inherit;background:var(--bg,transparent)}
.kc-langbtn select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}
.kc-langbtn:focus-within{outline:2px solid var(--accent,#2563eb);outline-offset:2px}`;
  document.head.appendChild(css);
  function start() {
    apply();
    renderRow();
    chips(false);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.kcI18n = { t, set, ready, get lang() {
    return lang;
  }, langs: LANGS, look, speechLang, textLang };
})();
