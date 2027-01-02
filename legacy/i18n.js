(function() {
  "use strict";
  if (window.kcI18n) return;
  const LANGS = {
    en: "English",
    ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    es: "Espa\xF1ol",
    hi: "\u0939\u093F\u0928\u094D\u0926\u0940",
    fr: "Fran\xE7ais",
    pt: "Portugu\xEAs",
    de: "Deutsch",
    id: "Bahasa Indonesia",
    tr: "T\xFCrk\xE7e",
    ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    ur: "\u0627\u0631\u062F\u0648",
    pa: "\u0A2A\u0A70\u0A1C\u0A3E\u0A2C\u0A40",
    bn: "\u09AC\u09BE\u0982\u09B2\u09BE",
    zh: "\u7B80\u4F53\u4E2D\u6587",
    ja: "\u65E5\u672C\u8A9E",
    zht: "\u7E41\u9AD4\u4E2D\u6587",
    ko: "\uD55C\uAD6D\uC5B4",
    it: "Italiano",
    vi: "Ti\u1EBFng Vi\u1EC7t",
    th: "\u0E44\u0E17\u0E22",
    fa: "\u0641\u0627\u0631\u0633\u06CC",
    pl: "Polski",
    nl: "Nederlands",
    uk: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    sw: "Kiswahili",
    fil: "Filipino",
    ta: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD",
    te: "\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41",
    mr: "\u092E\u0930\u093E\u0920\u0940",
    gu: "\u0A97\u0AC1\u0A9C\u0AB0\u0ABE\u0AA4\u0AC0",
    kn: "\u0C95\u0CA8\u0CCD\u0CA8\u0CA1",
    ml: "\u0D2E\u0D32\u0D2F\u0D3E\u0D33\u0D02",
    ro: "Rom\xE2n\u0103",
    hu: "Magyar",
    el: "\u0395\u03BB\u03BB\u03B7\u03BD\u03B9\u03BA\u03AC",
    cs: "\u010Ce\u0161tina",
    he: "\u05E2\u05D1\u05E8\u05D9\u05EA",
    sv: "Svenska",
    da: "Dansk",
    no: "Norsk",
    fi: "Suomi",
    bg: "\u0411\u044A\u043B\u0433\u0430\u0440\u0441\u043A\u0438",
    sr: "Srpski",
    hr: "Hrvatski",
    sk: "Sloven\u010Dina",
    sl: "Sloven\u0161\u010Dina",
    lt: "Lietuvi\u0173",
    lv: "Latvie\u0161u",
    et: "Eesti",
    ca: "Catal\xE0",
    is: "\xCDslenska",
    zu: "isiZulu",
    ms: "Bahasa Melayu",
    ne: "\u0928\u0947\u092A\u093E\u0932\u0940",
    az: "Az\u0259rbaycanca",
    kk: "\u049A\u0430\u0437\u0430\u049B\u0448\u0430",
    uz: "O\u2018zbekcha",
    af: "Afrikaans",
    sq: "Shqip",
    am: "\u12A0\u121B\u122D\u129B",
    ha: "Hausa",
    so: "Soomaali",
    my: "\u1019\u103C\u1014\u103A\u1019\u102C",
    km: "\u1781\u17D2\u1798\u17C2\u179A",
    si: "\u0DC3\u0DD2\u0D82\u0DC4\u0DBD",
    yo: "Yor\xF9b\xE1",
    ka: "\u10E5\u10D0\u10E0\u10D7\u10E3\u10DA\u10D8",
    hy: "\u0540\u0561\u0575\u0565\u0580\u0565\u0576",
    mn: "\u041C\u043E\u043D\u0433\u043E\u043B",
    lo: "\u0EA5\u0EB2\u0EA7",
    ig: "Igbo",
    xh: "isiXhosa",
    be: "\u0411\u0435\u043B\u0430\u0440\u0443\u0441\u043A\u0430\u044F",
    mk: "\u041C\u0430\u043A\u0435\u0434\u043E\u043D\u0441\u043A\u0438",
    bs: "Bosanski",
    gl: "Galego"
  };
  const OWN = 15;
  const RTL = { ar: true, ur: true, fa: true, he: true };
  const SPEECH = {
    en: "en-US",
    ar: "ar-SA",
    es: "es-ES",
    hi: "hi-IN",
    fr: "fr-FR",
    pt: "pt-BR",
    de: "de-DE",
    id: "id-ID",
    tr: "tr-TR",
    ru: "ru-RU",
    ur: "ur-PK",
    pa: "pa-IN",
    bn: "bn-IN",
    zh: "zh-CN",
    ja: "ja-JP",
    zht: "zh-TW",
    ko: "ko-KR",
    it: "it-IT",
    vi: "vi-VN",
    th: "th-TH",
    fa: "fa-IR",
    pl: "pl-PL",
    nl: "nl-NL",
    uk: "uk-UA",
    sw: "sw-KE",
    fil: "fil-PH",
    ta: "ta-IN",
    te: "te-IN",
    mr: "mr-IN",
    gu: "gu-IN",
    kn: "kn-IN",
    ml: "ml-IN",
    ro: "ro-RO",
    hu: "hu-HU",
    el: "el-GR",
    cs: "cs-CZ",
    he: "he-IL",
    sv: "sv-SE",
    da: "da-DK",
    no: "nb-NO",
    fi: "fi-FI",
    bg: "bg-BG",
    sr: "sr-RS",
    hr: "hr-HR",
    sk: "sk-SK",
    sl: "sl-SI",
    lt: "lt-LT",
    lv: "lv-LV",
    et: "et-EE",
    ca: "ca-ES",
    is: "is-IS",
    zu: "zu-ZA",
    ms: "ms-MY",
    ne: "ne-NP",
    az: "az-AZ",
    kk: "kk-KZ",
    uz: "uz-UZ",
    af: "af-ZA",
    sq: "sq-AL",
    am: "am-ET",
    ha: "ha-NG",
    so: "so-SO",
    my: "my-MM",
    km: "km-KH",
    si: "si-LK",
    yo: "yo-NG",
    ka: "ka-GE",
    hy: "hy-AM",
    mn: "mn-MN",
    lo: "lo-LA",
    ig: "ig-NG",
    xh: "xh-ZA",
    be: "be-BY",
    mk: "mk-MK",
    bs: "bs-BA",
    gl: "gl-ES"
  };
  const SAME = { nb: "no", nn: "no", tl: "fil", iw: "he", "in": "id", yue: "zht", cnr: "sr", sh: "hr" };
  const TAG = { zht: "zh-Hant" };
  const tag = (l) => TAG[l] || l;
  function known(code) {
    const c = String(code || "").toLowerCase().replace(/_/g, "-"), b = c.split("-")[0];
    if (b === "zh" && /-(hant|tw|hk|mo)\b/.test(c)) return "zht";
    const l = own(SAME, b) ? SAME[b] : b;
    return own(LANGS, l) ? l : null;
  }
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
      const q = known(new URLSearchParams(location.search).get("lang"));
      if (q) {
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
      const c = known(l);
      if (c) return c;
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
  let was = "";
  const REV = {};
  function rev(l) {
    return REV[l] || (REV[l] = (() => {
      const m = /* @__PURE__ */ new Map(), p = [];
      for (const k in D[l]) {
        const v = D[l][k];
        if (typeof v !== "string") continue;
        if (!/\{\d\}/.test(v)) {
          if (!m.has(v)) m.set(v, k);
          continue;
        }
        if (v.replace(/\{\d\}/g, "").replace(/[\s.,:;!?()-]/g, "").length < 3) continue;
        const ns = [];
        const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        p.push([new RegExp("^" + v.split(/(\{\d\})/).map((x) => /^\{\d\}$/.test(x) ? (ns.push(x), "(.+?)") : esc(x)).join("") + "$"), ns, k, v.length]);
      }
      return { m, p: p.sort((x, y) => y[3] - x[3]) };
    })());
  }
  function enKey(s) {
    const k = String(s || "").trim();
    return lang === "en" || !D[lang] || !k ? null : rev(lang).m.get(k) || null;
  }
  function english(s) {
    if (!was || was === "en" || !D[was]) return null;
    const r = rev(was);
    const k = s.trim();
    if (!k) return null;
    if (r.m.has(k)) return s.replace(k, () => r.m.get(k));
    for (const [re, ns, key] of r.p) {
      const m = re.exec(k);
      if (m) {
        let e = key;
        ns.forEach((n, i) => {
          e = e.replace(n, () => m[i + 1]);
        });
        return s.replace(k, () => e);
      }
    }
    return null;
  }
  function look(en) {
    if (lang === "en" || !en || !D[lang]) return null;
    const d = D[lang];
    const k = en.trim();
    if (d[k] != null) return en.replace(k, d[k]);
    for (const p of patterns(lang)) {
      const m = p.re.exec(k);
      if (m) return en.replace(k, p.to.replace("{1}", () => m[1]));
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
    if (was) {
      const e = english(en);
      if (e != null) {
        en = e;
        orig.set(n, en);
      }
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
      if (was) {
        const e = english(el[key]);
        if (e != null) el[key] = e;
      }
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
    document.documentElement.lang = tag(lang);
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
    was = lang === l ? "" : lang;
    lang = l;
    try {
      localStorage.setItem("kc-lang", l);
    } catch (e) {
    }
    apply();
    was = "";
    renderRow();
    chips(true);
  }
  const GLOBE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
  const DOWN = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function button() {
    return `<button type="button" class="kc-langbtn" data-noi18n data-kclang aria-haspopup="dialog" aria-label="${t("Language")}: ${LANGS[lang]}">${GLOBE}<span lang="${tag(lang)}">${LANGS[lang]}</span>${DOWN}</button>`;
  }
  function chipHtml() {
    return `<p class="kc-anylang">${t("Type or speak in any language. KC answers in yours.")}</p>` + button();
  }
  function chips(redraw) {
    const a = document.activeElement, slot = redraw && a && a.hasAttribute && a.hasAttribute("data-kclang") ? a.parentElement : null;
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
    }
    if (redraw) document.querySelectorAll("[data-kclangslot]").forEach((x) => {
      x.innerHTML = button();
    });
    if (slot && !slot.contains(document.activeElement)) {
      const b = slot.querySelector("[data-kclang]");
      if (b) b.focus({ preventScroll: true });
    }
  }
  let box = null, back = null;
  const plain = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f‘’'`]/g, "");
  function names(l) {
    const r = [];
    for (const w of ["en", tag(lang)]) try {
      const n = new Intl.DisplayNames([w], { type: "language" }).of(l === "fil" ? "fil" : tag(l));
      if (n && n !== tag(l)) r.push(n);
    } catch (e) {
    }
    return r;
  }
  function rows(q) {
    const w = plain(q).trim(), all = Object.keys(LANGS), phone = (navigator.languages || [navigator.language]).map(known).filter(Boolean);
    const top = w ? [] : [lang].concat(phone).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
    const rest = all.filter((l) => !top.includes(l)).sort((x, y) => LANGS[x].localeCompare(LANGS[y]));
    const hit = (l) => {
      const n = names(l);
      if (w && !plain(l + " " + LANGS[l] + " " + n.join(" ")).includes(w)) return "";
      const say = n[1] || n[0] || "";
      return `<button type="button" role="option" aria-selected="${l === lang}" data-l="${l}"><b lang="${tag(l)}" dir="auto">${LANGS[l]}</b>${say && plain(say) !== plain(LANGS[l]) ? `<span dir="auto">${say}</span>` : "<span></span>"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>`;
    };
    return (top.length ? `<div class="kl-top">${top.map(hit).join("")}</div>` : "") + rest.map(hit).join("");
  }
  function fill() {
    const l = box.querySelector(".kl-list"), h = rows(box.querySelector("input").value);
    l.innerHTML = h;
    l.hidden = !h;
    box.querySelector(".kl-none").classList.toggle("on", !h);
  }
  function draw() {
    const auto = lang !== "en", tell = auto && typeof window.kcReportWord === "function";
    box.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${t("Choose your language")}"><div class="hd"><b>${t("Choose your language")}</b><button type="button" class="iconbtn" data-x aria-label="${t("Close")}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="kl-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t("Search languages")}" aria-label="${t("Search languages")}"></div><div class="kl-bd">${auto ? `<p class="kl-auto">${t("A computer translated most of these texts. If a word is wrong, please tell us.")}${tell ? ` <button type="button" data-word>${t("Report a wrong word")}</button>` : ""}</p>` : ""}<div class="kl-list" role="listbox" aria-label="${t("Language")}"></div><p class="kl-none">${t("Your language isn't in the list? Write to KC in it anyway: it answers in any language, and your browser can translate the buttons.")}</p></div></div>`;
    fill();
  }
  function open() {
    if (!box) {
      box = document.createElement("div");
      box.id = "kcLangs";
      box.className = "sheet";
      box.setAttribute("data-noi18n", "");
      box.addEventListener("click", (e) => {
        if (e.target === box || e.target.closest("[data-x]")) return close();
        if (e.target.closest("[data-word]")) {
          close();
          window.kcReportWord(LANGS[lang], lang);
          return;
        }
        const b = e.target.closest("[data-l]");
        if (b) {
          set(b.dataset.l);
          close();
        }
      });
      box.addEventListener("input", fill);
      box.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          return close();
        }
        const all = [...box.querySelectorAll("[data-l]")], i = all.indexOf(document.activeElement);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const n = all[i + (e.key === "ArrowDown" ? 1 : -1)];
          e.preventDefault();
          if (n) n.focus();
          else if (e.key === "ArrowUp") box.querySelector("input").focus();
        } else if (e.key === "Enter" && e.target.tagName === "INPUT" && all.length && e.target.value.trim()) {
          e.preventDefault();
          all[0].click();
        } else if (e.key === "Tab") {
          const f = [...box.querySelectorAll("button,input")], a = document.activeElement;
          if (!e.shiftKey && a === f[f.length - 1]) {
            e.preventDefault();
            f[0].focus();
          } else if (e.shiftKey && a === f[0]) {
            e.preventDefault();
            f[f.length - 1].focus();
          }
        }
      });
    }
    document.body.appendChild(box);
    back = document.activeElement;
    draw();
    box.classList.add("show");
    if (matchMedia("(hover:hover) and (min-width:821px)").matches) box.querySelector("input").focus();
    else box.querySelector("[data-x]").focus({ preventScroll: true });
  }
  function close() {
    if (!box) return;
    box.classList.remove("show");
    box.remove();
    try {
      const b = back && back.isConnected ? back : document.querySelector("[data-kclang]");
      if (b) b.focus({ preventScroll: true });
    } catch (e) {
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-kclang]");
    if (b) {
      e.preventDefault();
      open();
    }
  });
  function speechLang() {
    const phone = navigator.language || "en-US";
    let chosen = null;
    try {
      chosen = localStorage.getItem("kc-lang");
    } catch (e) {
    }
    if (!chosen || known(phone) === lang) return phone;
    return SPEECH[lang] || phone;
  }
  function textLang(text) {
    const t2 = String(text || ""), mine = (...l) => l.indexOf(lang) >= 0 ? SPEECH[lang] : "";
    if (/[\u0600-\u06FF]/.test(t2)) return /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t2) ? "ur-PK" : mine("fa") || (/[\u067E\u0686\u0698\u06AF]/.test(t2) ? "fa-IR" : "ar-SA");
    if (/[\u0900-\u097F]/.test(t2)) return mine("mr", "ne") || "hi-IN";
    if (/[\u3040-\u30FF]/.test(t2)) return "ja-JP";
    if (/[\u4E00-\u9FFF]/.test(t2)) return mine("zht") || "zh-CN";
    if (/[\u0400-\u04FF]/.test(t2)) return mine("uk", "bg", "sr", "mk", "be", "kk", "mn") || (/[\u0404\u0407\u0454\u0457\u0490\u0491]/.test(t2) ? "uk-UA" : "ru-RU");
    for (const [re, l] of SCRIPTS) if (re.test(t2)) return SPEECH[l] || l;
    return SPEECH[lang] || navigator.language || "en-US";
  }
  const SCRIPTS = [[/[\u0980-\u09FF]/, "bn"], [/[\u0A00-\u0A7F]/, "pa"], [/[\uAC00-\uD7AF]/, "ko"], [/[\u0590-\u05FF]/, "he"], [/[\u0E00-\u0E7F]/, "th"], [/[\u0370-\u03FF]/, "el"], [/[\u0B80-\u0BFF]/, "ta"], [/[\u0C00-\u0C7F]/, "te"], [/[\u0C80-\u0CFF]/, "kn"], [/[\u0D00-\u0D7F]/, "ml"], [/[\u0A80-\u0AFF]/, "gu"], [/[\u1200-\u139F]/, "am"], [/[\u1000-\u109F]/, "my"], [/[\u1780-\u17FF]/, "km"], [/[\u0D80-\u0DFF]/, "si"], [/[\u10A0-\u10FF]/, "ka"], [/[\u0530-\u058F]/, "hy"], [/[\u0E80-\u0EFF]/, "lo"]];
  function renderRow() {
    const page = document.querySelector('.spage[data-page="general"] .sgrp');
    if (!page) return;
    let row = document.getElementById("kcLangRow");
    if (!row) {
      row = document.createElement("button");
      row.type = "button";
      row.className = "srow";
      row.id = "kcLangRow";
      row.setAttribute("data-kclang", "");
      row.innerHTML = `<i class="sic">${GLOBE}</i><span>Language</span><em data-noi18n></em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
      page.insertBefore(row, page.firstChild);
    }
    row.querySelector("em").textContent = LANGS[lang];
  }
  const css = document.createElement("style");
  css.textContent = `html[dir=rtl] .srow>svg:last-child,html[dir=rtl] .srow>svg:last-of-type{transform:scaleX(-1)}
html[dir=rtl] #thread .msg .b{unicode-bidi:plaintext;text-align:start}
.kc-langbar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:6px auto 14px}
.kc-anylang{margin:0;font-size:14px;color:var(--muted,#777);text-align:center;line-height:1.4}
.kc-langbtn{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 12px;border:1px solid var(--line,#ddd);border-radius:999px;font-family:inherit;font-size:14px;cursor:pointer;color:inherit;background:var(--bg,transparent)}
.kc-langbtn:focus-visible{outline:2px solid var(--accent,#cda650);outline-offset:2px}
#kcLangRow{width:100%;text-align:start;font:inherit;cursor:pointer}#kcLangRow em{margin-inline-start:auto;font-style:normal;color:var(--kd-soft,var(--muted));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46%}#kcLangRow em+svg{margin-inline-start:0}
#kcLangs{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000}
#kcLangs .card{height:min(680px,calc(100vh - 48px));max-width:min(520px,100vw)}@supports (height:1dvh){#kcLangs .card{height:min(680px,calc(100dvh - 48px))}}
#kcLangs .kl-find{position:relative;margin:4px 20px 12px;flex:none}#kcLangs .kl-find svg{position:absolute;top:14px;inset-inline-start:14px;width:20px;height:20px;fill:none;stroke:var(--kd-soft,var(--muted));stroke-width:2;stroke-linecap:round}
#kcLangs input{display:block;box-sizing:border-box;width:100%;min-height:48px;padding:12px 14px;padding-inline-start:44px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;outline:0;-webkit-appearance:none;appearance:none}#kcLangs input:focus{border-color:var(--kd-gold,#cda650)}
#kcLangs .kl-bd{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 8px 20px}
#kcLangs [data-l]{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:6px 12px;border:0;border-radius:12px;background:none;color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;line-height:1.3;text-align:start;cursor:pointer}
#kcLangs [data-l] b{font-weight:600}#kcLangs [data-l] span{flex:1;min-width:0;font-size:14px;color:var(--kd-soft,var(--muted));text-align:end}#kcLangs [data-l] svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--kd-gold,#cda650);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}
#kcLangs [data-l][aria-selected=true] svg{visibility:visible}#kcLangs [data-l]:focus-visible{outline:2px solid var(--kd-gold,#cda650);outline-offset:-2px}@media(hover:hover){#kcLangs [data-l]:hover{background:var(--kd-hover,rgba(128,128,128,.12))}}
#kcLangs .kl-top{margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--kd-line,var(--line))}
#kcLangs p{margin:12px;font-size:14px;line-height:1.5;color:var(--kd-soft,var(--muted))}#kcLangs .kl-auto{margin-top:0}#kcLangs .kl-auto button{min-height:44px;margin:-12px 0;padding:0;border:0;background:none;color:var(--kd-text,var(--text));font:inherit;text-decoration:underline;cursor:pointer}
#kcLangs .kl-none.on{font-size:16px;color:var(--kd-text,var(--text))}`;
  document.head.appendChild(css);
  function start() {
    apply();
    renderRow();
    chips(false);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.kcI18n = { t, back: enKey, set, ready, open, button, known, tag, own: (l) => Object.keys(LANGS).indexOf(l) < OWN, get lang() {
    return lang;
  }, langs: LANGS, look, speechLang, textLang, voice: (l) => SPEECH[l] || "", rtl: (l) => !!RTL[l] };
})();
