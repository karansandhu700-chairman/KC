(function() {
  "use strict";
  if (window.kcFreeSearch) return;
  const NEEDS = /\b(today|tonight|yesterday|tomorrow|this (week|month|year)|latest|recent(ly)?|breaking|news|headlines?|currently|current (news|events|price|rate|situation|status|president|prime minister|chief minister|ceo|champion|weather)|right now|at the moment|live (score|scores|updates?|match)|scores?|result of|results of|weather|forecast|temperature (in|at|of|today)|rain(ing)? (in|today|tomorrow)|price of|prices of|price today|gold rate|petrol price|stock price|share price|exchange rate|dollar rate|election|trending|who won|who is the (current|new)|what happened|aaj|khabar|mausam)\b/i;
  const rx = (s, f) => {
    try {
      return new RegExp(s, f);
    } catch (_) {
      return /$^/;
    }
  };
  const W = (words, flags = "iu") => rx("(?:^|[^\\p{L}\\p{M}])(?:" + words + ")(?![\\p{L}\\p{M}])", flags);
  const SKY = "weather|forecast|mausam|wetter(?:bericht|vorhersage)?|m[\xE9e]t[\xE9e]o|clima(?= (?:en|em|no|na|hoy|hoje|ma\xF1ana|amanh\xE3) )|clima(?= (?:hoy|hoje|ma\xF1ana|amanh\xE3))|pron[o\xF3]stico|previs[a\xE3]o do tempo|tiempo (?:en|hace|har\xE1)|cuaca|hava(?:\\s?durumu| nas\u0131l| ka\xE7)|\u043F\u043E\u0433\u043E\u0434[\u0430\u0435\u0443\u044B]|\u0627\u0644\u0637\u0642\u0633|\u0637\u0642\u0633|\u0645\u0648\u0633\u0645|\u092E\u094C\u0938\u092E|\u0A2E\u0A4C\u0A38\u0A2E|\u0986\u09AC\u09B9\u09BE\u0993\u09AF\u09BC\u09BE(?:\u09B0)?|weerbericht|het weer(?= (?:in|op|morgen|vandaag|bij|van) )|che tempo|pogod[a\u0119y]|id\u0151j\xE1r\xE1s|th\u1EDDi ti\u1EBFt|\u0647\u0648\u0627\u06CC|\u043F\u043E\u0433\u043E\u0434\u0456|v\xE4der(?:prognos(?:en)?)?|v\xE4dret|po\u010Das\xED|vremea|\u03BA\u03B1\u03B9\u03C1[\u03CC\u03BF]\u03C2?", SKY_CJK = "\u5929\u6C14|\u5929\u6C23|\uB0A0\uC528";
  const RATE = "exchange rates?|rate|price|worth|cost|convert|wechselkurs|kurs(?:u|a|y)?|preis|umrechnen|taux(?: de change)?|cours|prix|convertir|cotizaci[o\xF3]n|tipo de cambio|precio|cota[c\xE7][a\xE3]o|c[a\xE2]mbio|pre[c\xE7]o|converter|harga|nilai tukar|d[o\xF6]viz|fiyat[\u0131i]?(?:lar[\u0131i])?|ka\xE7|\u043A\u0443\u0440\u0441(?:\u0430|\u044B)?|\u0446\u0435\u043D\u0430|\u0446\u0435\u043D\u044B|\u0441\u0442\u043E\u0438\u0442|\u0633\u0639\u0631|\u0635\u0631\u0641|\u0631\u06CC\u0679|\u0642\u06CC\u0645\u062A|\u0628\u06BE\u0627\u0624|\u0930\u0947\u091F|\u092D\u093E\u0935|\u0915\u0940\u092E\u0924|\u0926\u093E\u092E|\u0926\u0930|\u0A30\u0A47\u0A1F|\u0A2D\u0A3E\u0A05|\u0A15\u0A40\u0A2E\u0A24|\u09A6\u09BE\u09AE|\u09A6\u09B0|\u09B9\u09BE\u09B0|cambio|prezzo|\xE1rfolyam|\xE1ra|cena|koers|prijs|t\u1EF7 gi\xE1|gi\xE1|\u0646\u0631\u062E", RATE_CJK = "\u6C47\u7387|\u532F\u7387|\u4EF7\u683C|\u50F9\u683C|\u91D1\u4EF7|\u91D1\u50F9|\u591A\u5C11|\u70BA\u66FF|\u30EC\u30FC\u30C8|\u4FA1\u683C|\u3044\u304F\u3089|\uD658\uC728|\uAC00\uACA9|\uC2DC\uC138";
  const PAPER = "studies (?:on|about|show|say|prove|that|find|found|link|into|of)|(?:do|any|are there|recent|new|real|scientific|show me|find|find me|what|which|published|cite|give me) studies|(?:a|any|the|new|recent) study (?:on|about|show[ns]?|that|found|proves?)|research papers?|papers (?:on|about)|scientific(?:ally)? (?:proven|evidence|paper|papers|articles?)|peer.reviewed|clinical trials?|meta.?analys[ei]s|systematic reviews?|doi|studien|wissenschaftliche[nr]?|estudios(?: cient[i\xED]ficos)?|art[i\xED]culos cient[i\xED]ficos|[\xE9e]tudes scientifiques|estudos(?: cient[i\xED]ficos)?|artigos cient[i\xED]ficos|jurnal|penelitian|bilimsel|\u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438[\u044F\u0435\u0439]|\u043D\u0430\u0443\u0447\u043D\u044B[\u0435\u0445]|\u062F\u0631\u0627\u0633\u0627\u062A|\u0623\u0628\u062D\u0627\u062B|\u062A\u062D\u0642\u06CC\u0642\u06CC \u0645\u0642\u0627\u0644\u06D2|\u0936\u094B\u0927 \u092A\u0924\u094D\u0930|\u0905\u0927\u094D\u092F\u092F\u0928|\u0A16\u0A4B\u0A1C \u0A2A\u0A71\u0A24\u0A30|\u0997\u09AC\u09C7\u09B7\u09A3\u09BE(?:\u09AA\u09A4\u09CD\u09B0)?", PAPER_CJK = "\u8BBA\u6587|\u8AD6\u6587|\u7814\u7A76\u8868\u660E|\uB17C\uBB38";
  const FRESH = "nachrichten|schlagzeilen|aktienkurs|goldpreis|noticias|titulares|elecciones|actualit[\xE9e]s?|[\xE9e]lections|not[i\xED]cias|manchetes|elei[c\xE7][o\xF5]es|berita|pemilu|haberler[i\u0131]?|son dakika|se[c\xE7]im sonu[c\xE7]lar[\u0131i]|\u043D\u043E\u0432\u043E\u0441\u0442[\u0438\u0435\u0439\u044F\u0445]+|\u0432\u044B\u0431\u043E\u0440\u044B|\u0623\u062E\u0628\u0627\u0631|\u0627\u062E\u0628\u0627\u0631|\u0627\u0644\u0623\u062E\u0628\u0627\u0631|\u0627\u0644\u0627\u0646\u062A\u062E\u0627\u0628\u0627\u062A|\u062E\u0628\u0631\u06CC\u06BA|\u062E\u0628\u0631|\u0938\u092E\u093E\u091A\u093E\u0930|\u0916\u093C?\u092C\u0930(?:\u0947\u0902)?|\u091A\u0941\u0928\u093E\u0935|\u0A16\u0A3C\u0A2C\u0A30(?:\u0A3E\u0A02)?|\u0A16\u0A2C\u0A30(?:\u0A3E\u0A02)?|\u0A1A\u0A4B\u0A23\u0A3E\u0A02|\u0996\u09AC\u09B0|\u09B8\u0982\u09AC\u09BE\u09A6|\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8|notizie|elezioni|nieuws|wiadomo[\u015Bs]ci|h[i\xED]rek|\u043D\u043E\u0432\u0438\u043D\u0438|tin t\u1EE9c|nyheter", FRESH_CJK = "\u65B0\u95FB|\u65B0\u805E|\u80A1\u4EF7|\u80A1\u50F9|\u9009\u4E3E|\u9078\u6319|\u30CB\u30E5\u30FC\u30B9|\u682A\u4FA1|\uB274\uC2A4|\uC8FC\uAC00|\uC120\uAC70";
  const isSky = W(SKY), skyCJK = new RegExp(SKY_CJK + "|\u5929\u6C17"), isRate = W(RATE), rateCJK = new RegExp(RATE_CJK), isPaper = W(PAPER), paperCJK = new RegExp(PAPER_CJK), isNews = W("news|headlines?|" + FRESH), newsCJK = new RegExp(FRESH_CJK), needMore = W(SKY + "|" + FRESH + "|" + PAPER), needCJK = new RegExp([SKY_CJK, "\u306E\u5929\u6C17|\u5929\u6C17", PAPER_CJK, FRESH_CJK].join("|"));
  const STOP = new Set("a an the of in on at to for from by with and or is are was were be been what whats what's who whom which when where why how do does did can could should would will please tell me give show find search latest recent current today news about any some this that these those i my we our you your it its there here now right live update updates happened happening".split(" "));
  const WIKI = { zht: "zh", fil: "tl" }, NEWS = { de: "german", es: "spanish", fr: "french", pt: "portuguese", id: "indonesian", tr: "turkish", ru: "russian", ar: "arabic", ur: "urdu", hi: "hindi", pa: "punjabi", bn: "bengali", zh: "chinese", ja: "japanese", ko: "korean", it: "italian", vi: "vietnamese", th: "thai", fa: "persian", pl: "polish", nl: "dutch", uk: "ukrainian", ro: "romanian", hu: "hungarian", el: "greek", cs: "czech", he: "hebrew", sv: "swedish", da: "danish", no: "norwegian", fi: "finnish", bg: "bulgarian", ta: "tamil", te: "telugu", mr: "marathi", gu: "gujarati", ml: "malayalam", kn: "kannada" };
  const ENGLISH = /\b(the|what|what's|whats|is|are|was|how|who|when|where|which|why|in|of|for|and|to|today|latest|news|weather|price)\b/i;
  function langOf(q) {
    let l = "en";
    try {
      const k = window.kcI18n;
      l = /^[\x00-\x7f\s’‘“”–—]*$/.test(q) && ENGLISH.test(q) && !/\b(das|ist|der|die|und|wie|el|la|los|que|como|est|les|des|una|qual|berapa|di|yang|bir|nedir)\b/i.test(q) ? "en" : String(k && k.textLang(q) || "en").split("-")[0].toLowerCase();
      if (k && k.lang === "fil" && l !== "en") l = "tl";
    } catch (_) {
    }
    return /^[a-z]{2,3}$/.test(WIKI[l] || l) ? WIKI[l] || l : "en";
  }
  const api = (l, q) => "https://" + l + ".wikipedia.org/w/api.php?format=json&origin=*&" + q;
  let gdeltNext = 0;
  async function gdeltSlot(signal) {
    const w = gdeltNext - Date.now();
    gdeltNext = Math.max(Date.now(), gdeltNext) + 5200;
    if (w <= 0) return !(signal == null ? void 0 : signal.aborted);
    return new Promise((ok) => {
      var _a;
      const end = () => {
        var _a2;
        clearTimeout(t);
        (_a2 = signal == null ? void 0 : signal.removeEventListener) == null ? void 0 : _a2.call(signal, "abort", end);
        if (signal == null ? void 0 : signal.aborted) gdeltNext -= 5200;
        ok(!(signal == null ? void 0 : signal.aborted));
      }, t = setTimeout(end, w);
      if (signal == null ? void 0 : signal.aborted) end();
      else (_a = signal == null ? void 0 : signal.addEventListener) == null ? void 0 : _a.call(signal, "abort", end);
    });
  }
  async function getJSON(url, signal, ms = 9e3) {
    var _a, _b;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    const stop = () => ac.abort();
    (_a = signal == null ? void 0 : signal.addEventListener) == null ? void 0 : _a.call(signal, "abort", stop);
    try {
      const r = await fetch(url, { signal: ac.signal });
      if (!r.ok) throw new Error(r.status);
      const tx = await r.text();
      try {
        return JSON.parse(tx);
      } catch (_) {
        return null;
      }
    } finally {
      clearTimeout(t);
      (_b = signal == null ? void 0 : signal.removeEventListener) == null ? void 0 : _b.call(signal, "abort", stop);
    }
  }
  function keywords(q) {
    const other = langOf(q) !== "en";
    return String(q).toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(CJK_FILL, " ").replace(/[^\p{L}\p{M}\p{N}\s-]/gu, " ").split(/\s+/).filter((w) => (w.length > 2 || /[^\x00-\x7f]{2}/.test(w)) && !STOP.has(w) && !(other && FILL.has(w))).slice(0, 8);
  }
  const gDate = (s) => {
    const m = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/.exec(s || "");
    return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
  };
  async function news(q, signal) {
    const kw = keywords(q), l = langOf(q);
    if (!kw.length) return [];
    const tries = [kw.slice(0, 4), kw.slice(0, 2)].filter((t, i, a) => t.length && (i === 0 || t.join() !== a[0].join()));
    for (const t of tries) {
      if (!await gdeltSlot(signal)) return [];
      const query = t.map((w) => w.includes("-") ? `"${w}"` : w).join(" ") + " sourcelang:" + (NEWS[l] || "english");
      let failed = false;
      const j = await getJSON("https://api.gdeltproject.org/api/v2/doc/doc?format=json&mode=artlist&maxrecords=8&sort=hybridrel&timespan=7d&query=" + encodeURIComponent(query), signal).catch(() => {
        failed = true;
        return null;
      });
      if (failed) return [];
      const arts = j && j.articles || [];
      const seen = /* @__PURE__ */ new Set(), out = [];
      for (const a of arts) {
        const k = (a.title || "").toLowerCase().slice(0, 60);
        if (!a.url || !a.title || seen.has(k)) continue;
        seen.add(k);
        out.push({ title: a.title.trim(), url: a.url, site: a.domain || "", date: gDate(a.seendate), kind: "news" });
      }
      if (out.length) return out.slice(0, 6);
    }
    return [];
  }
  async function wiki(q, signal) {
    const kw = keywords(q).slice(0, 5).join(" ");
    if (!kw) return [];
    const ask = async (l2) => {
      const j = await getJSON(api(l2, "action=query&generator=search&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&exlimit=3&exchars=900&inprop=url&gsrsearch=" + encodeURIComponent(kw)), signal).catch(() => null);
      return Object.values(j && j.query && j.query.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).filter((p) => p.extract).map((p) => ({ title: p.title + " (Wikipedia)", url: p.fullurl || "https://" + l2 + ".wikipedia.org/wiki/" + encodeURIComponent(p.title), site: l2 === "en" ? "wikipedia.org" : l2 + ".wikipedia.org", text: p.extract.replace(/\s+/g, " ").trim(), kind: "wiki" }));
    };
    const l = langOf(q), mine = await ask(l);
    return mine.length || l === "en" ? mine : ask("en");
  }
  async function world(q, signal) {
    if (!(isNews.test(q) || newsCJK.test(q)) || keywords(q).filter((w) => !isNews.test(w) && !newsCJK.test(w) && !/^(world|top|international|global|headline|important|main|big|biggest|major|wichtigsten|principales|internacional(?:es)?|dunia|dünya|мир[аеу]?|мировые|दुनिया|देश)$/.test(w)).length) return [];
    const day = async (back) => {
      const d = new Date(Date.now() - back * 864e5), iso = d.toISOString().slice(0, 10), page = "Portal:Current events/" + d.getUTCFullYear() + " " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getUTCMonth()] + " " + d.getUTCDate();
      const j = await getJSON(api("en", "action=parse&prop=wikitext&page=" + encodeURIComponent(page)), signal).catch(() => null), w = j && j.parse && j.parse.wikitext && j.parse.wikitext["*"] || "", out = [];
      for (const line of w.split("\n")) {
        const s = /\[(https?:\/\/[^\s\]]+)\s+\(+([^\]]*?)\)+\]/.exec(line);
        if (!/^\*/.test(line) || !s) continue;
        const text = line.replace(/\[https?:[^\]]*\]/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{[^}]*\}\}|'{2,}|<[^>]*>|^\*+/g, "").replace(/\s+/g, " ").trim();
        if (text.length > 30) out.push({ title: text.slice(0, 330), url: s[1], site: s[2].replace(/'{2,}/g, "").trim(), date: iso, kind: "news" });
      }
      return out;
    };
    const [a, b] = await Promise.all([day(0), day(1)]);
    return a.concat(b).slice(0, 8);
  }
  const FILL = new Set("wie ist das der die den dem wird es und f\xFCr von heute morgen jetzt quel quelle quels fait fera temps est sera aujourd hui demain les des dans pour que qu\xE9 cu\xE1l c\xF3mo como est\xE1 hace har\xE1 hoy ma\xF1ana ahora para por del las los una uno qual quais fazer est\xE1 hoje amanh\xE3 agora dos das bagaimana apa hari ini besok sekarang yang untuk nas\u0131l bug\xFCn yar\u0131n \u015Fimdi nedir ne bir i\xE7in \u043A\u0430\u043A\u0430\u044F \u043A\u0430\u043A\u043E\u0439 \u043A\u0430\u043A\u0438\u0435 \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0437\u0430\u0432\u0442\u0440\u0430 \u0441\u0435\u0439\u0447\u0430\u0441 \u0431\u0443\u0434\u0435\u0442 \u0447\u0442\u043E \u043A\u0430\u043A \u0645\u0627 \u0647\u0648 \u0647\u064A \u0643\u064A\u0641 \u0627\u0644\u064A\u0648\u0645 \u063A\u062F\u0627 \u0627\u0644\u0622\u0646 \u0641\u064A \u062D\u0627\u0644\u0629 \u06A9\u06CC\u0627 \u06C1\u06D2 \u06C1\u06CC\u06BA \u06A9\u0627 \u06A9\u06CC \u06A9\u06D2 \u0645\u06CC\u06BA \u0622\u062C \u06A9\u0644 \u06A9\u06CC\u0633\u0627 \u06A9\u06CC\u0633\u06CC \u0627\u0628\u06BE\u06CC \u0915\u094D\u092F\u093E \u0939\u0948 \u0939\u0948\u0902 \u0915\u093E \u0915\u0940 \u0915\u0947 \u092E\u0947\u0902 \u0906\u091C \u0915\u0932 \u0915\u0948\u0938\u093E \u0915\u0948\u0938\u0940 \u0915\u0948\u0938\u0947 \u0905\u092D\u0940 \u0915\u094B \u0938\u0947 \u0A15\u0A40 \u0A39\u0A48 \u0A26\u0A3E \u0A26\u0A40 \u0A26\u0A47 \u0A35\u0A3F\u0A71\u0A1A \u0A05\u0A71\u0A1C \u0A15\u0A71\u0A32\u0A4D\u0A39 \u0A15\u0A3F\u0A35\u0A47\u0A02 \u0A39\u0A41\u0A23 \u0986\u099C \u0986\u099C\u0995\u09C7\u09B0 \u0995\u09BE\u09B2 \u0995\u09C7\u09AE\u09A8 \u0995\u09C0 \u098F\u0996\u09A8 \u0986\u099B\u09C7 oggi domani com come sar\xE0 della nel vandaag morgen dzi\u015B jutro jest dzisiaj ma holnap milyen \u0441\u044C\u043E\u0433\u043E\u0434\u043D\u0456".split(" "));
  const CJK_FILL = /今天|明天|现在|現在|今日|明日|本周|本週|怎么样|怎麼樣|如何|是什么|是什麼|什么|多少|最新|的|の|は|を|が|どう|ですか|教えて|について|오늘|내일|지금|어때|알려줘|[？?。！，、]/g;
  const PLACE_FILL = /^(az|today|tonight|tomorrow|now|current|will|there|in|at|on|like|be|it|or|a|an|im|am|à|a|au|aux|en|de|du|da|do|di|le|la|l|el|il|o|os|as|no|na|em|e|i|w|и|в|во|на|بـ|ہو|से|ਤੋਂ|weather|week|weekend|hot|cold|rain|days?|hours?|next|hourly|degrees|celsius|fahrenheit)$/i;
  const sayTemp = (c) => Math.round(c) + "\xB0C (" + Math.round(c * 1.8 + 32) + "\xB0F)";
  const sayCode = (s) => {
    s = String(s || "").split("_")[0];
    const one = { clearsky: "clear sky", fair: "mostly clear", partlycloudy: "partly cloudy", cloudy: "cloudy", fog: "fog" }[s];
    if (one) return one;
    const m = /^(light|heavy)?s{0,2}(rain|sleet|snow)(showers)?(andthunder)?$/.exec(s);
    return m ? [m[1], m[2], m[3]].filter(Boolean).join(" ") + (m[4] ? " and thunder" : "") : s || "\u2014";
  };
  function placeIn(q) {
    const m = /\b(?:in|at|for|of)\s+([\p{L}][\p{L} .'-]{1,40}?)(?:\s+(?:today|tomorrow|now|this|right|next|weather|forecast|like|on)\b|[?.!,]|$)/iu.exec(q);
    if (m && langOf(q) === "en" && !/^(the|this|next|my|a) /i.test(m[1])) return m[1].trim();
    if (!isSky.test(q) && !skyCJK.test(q)) return "";
    const rest = q.replace(new RegExp(SKY_CJK + "|\u5929\u6C17", "g"), " ").replace(CJK_FILL, " ").replace(W(SKY, "giu"), " ").replace(/\d+/g, " ").split(/[^\p{L}\p{M}'’-]+/u).map((w) => w.replace(/['’]\p{L}{1,4}$/u, "").replace(/^[ld]['’]/i, "")).filter((w) => w.length > 1 && !STOP.has(w.toLowerCase()) && !FILL.has(w.toLowerCase()) && !PLACE_FILL.test(w));
    return rest.slice(0, 4).join(" ");
  }
  async function towns(place, l, signal) {
    const ask = async (l2) => {
      const j = await getJSON(api(l2, "action=query&generator=search&gsrlimit=5&prop=coordinates|description&gsrsearch=" + encodeURIComponent(place)), signal).catch(() => null);
      return Object.values(j && j.query && j.query.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).filter((p) => p.coordinates && p.coordinates[0] && (p.coordinates[0].globe || "earth") === "earth");
    };
    let L = await ask(l);
    if (!L.length && l !== "en") L = await ask("en");
    return L.map((p) => ({ town: p.title, about: p.description || "", lat: +p.coordinates[0].lat.toFixed(2), lon: +p.coordinates[0].lon.toFixed(2) }));
  }
  const where = async (place, l, signal) => {
    const p = (await towns(place, l, signal))[0];
    return p ? { name: p.town + (p.about ? " (" + p.about + ")" : ""), lat: p.lat, lon: p.lon } : null;
  };
  async function forecast(at, signal) {
    const w = await getJSON("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" + at.lat + "&lon=" + at.lon, signal).catch(() => null), list = w && w.properties && w.properties.timeseries || [];
    if (!list.length) return null;
    const shift = Math.round(at.lon / 15) * 36e5, days = {}, now = list.filter((x) => Date.parse(x.time) <= Date.now()).pop() || list[0], d = now.data.instant.details, soon = now.data.next_1_hours || now.data.next_6_hours || {};
    for (const x of list) {
      const t = new Date(Date.parse(x.time) + shift), key = t.toISOString().slice(0, 10), day = days[key] = days[key] || { min: 99, max: -99, rain: 0, code: "", near: 99 }, c = x.data.instant.details.air_temperature, next = x.data.next_1_hours || x.data.next_6_hours, six = x.data.next_6_hours || x.data.next_12_hours;
      day.min = Math.min(day.min, c);
      day.max = Math.max(day.max, c);
      if (next) day.rain += next.details && next.details.precipitation_amount || 0;
      if (six && Math.abs(t.getUTCHours() - 11) < day.near) {
        day.near = Math.abs(t.getUTCHours() - 11);
        day.code = six.summary.symbol_code;
      }
    }
    return { d, soon, days, updated: w.properties.meta.updated_at.slice(0, 10) };
  }
  async function weather(q, signal) {
    if (!isSky.test(q) && !skyCJK.test(q) && !/\b(temperature|rain(ing)?|snow(ing)?|hot|cold) (?:is it )?(in|at|today|tomorrow)\b/i.test(q)) return [];
    const place = placeIn(q);
    if (!place) return [];
    const at = await where(place, langOf(q), signal);
    if (!at) return [];
    const f = await forecast(at, signal);
    if (!f) return [];
    const { d, soon, days, updated } = f;
    const say = Object.entries(days).slice(0, 6).map(([k, v]) => `${k}: ${sayCode(v.code)}, ${sayTemp(v.min)} to ${sayTemp(v.max)}, rain or snow ${v.rain.toFixed(1)} mm`).join("; ");
    return [{
      title: "Weather for " + at.name + ", data from MET Norway",
      url: "https://www.yr.no/en/forecast/daily-table/" + at.lat + "," + at.lon,
      site: "yr.no",
      kind: "weather",
      date: updated,
      text: `Now: ${sayTemp(d.air_temperature)}, ${sayCode(soon.summary && soon.summary.symbol_code)}, humidity ${Math.round(d.relative_humidity)}%, wind ${Math.round(d.wind_speed * 3.6)} km/h. Forecast by day (the first day only counts the hours still to come): ${say}.`
    }];
  }
  const MONEY = [
    ["XAU", "gold(?:preis|price|en)?|oro|ouro|emas|alt[\u0131i]n|\u0437\u043E\u043B\u043E\u0442[\u043E\u0430\u043E\u0443]+|\u0627\u0644\u0630\u0647\u0628|\u0630\u0647\u0628|\u0633\u0648\u0646[\u0627\u06D2]|\u0938\u094B\u0928[\u093E\u0947]|\u0A38\u0A4B\u0A28[\u0A3E\u0A47]|\u09B8\u09CB\u09A8\u09BE(?:\u09B0)?|goud|z[\u0142l]ot[oa]|arany|\u0637\u0644\u0627|l'or", "\u9EC4\u91D1|\u9EC3\u91D1|\u91D1\u4EF7|\u91D1\u50F9|\u91D1\u4FA1\u683C|\uAE08\uAC12"],
    ["XAG", "silver|silber|plata|prata|perak|g[\xFCu]m[\xFCu][\u015Fs]|\u0441\u0435\u0440\u0435\u0431\u0440[\u043E\u0430]|\u0627\u0644\u0641\u0636\u0629|\u0641\u0636\u0629|\u0686\u0627\u0646\u062F\u06CC|\u091A\u093E[\u0901\u0902]\u0926\u0940|\u0A1A\u0A3E\u0A02\u0A26\u0A40|\u09B0\u09C1\u09AA\u09BE(?:\u09B0)?|argento", "\u767D\u94F6|\u767D\u9280|\u9280\u4FA1\u683C"],
    ["BTC", "bitcoins?|\u0431\u0438\u0442\u043A\u043E\u0438\u043D[\u0430\u0435\u044B]?|\u0628\u064A\u062A\u0643\u0648\u064A\u0646|\u092C\u093F\u091F\u0915\u0949\u0907\u0928|\u09AC\u09BF\u099F\u0995\u09AF\u09BC\u09C7\u09A8", "\u6BD4\u7279\u5E01|\u6BD4\u7279\u5E63|\u30D3\u30C3\u30C8\u30B3\u30A4\u30F3|\uBE44\uD2B8\uCF54\uC778"],
    ["ETH", "ethereum|ether", ""],
    ["USD", "us dollars?|dollars?|d[\xF3o]lar(?:es|\u0131)?|us-dollar|\u0434\u043E\u043B\u043B\u0430\u0440[\u0430\u044B\u0435\u043E\u0432]*|\u062F\u0648\u0644\u0627\u0631|\u0688\u0627\u0644\u0631|\u0921\u0949\u0932\u0930|\u0A21\u0A3E\u0A32\u0A30|\u09A1\u09B2\u09BE\u09B0(?:\u09C7\u09B0)?|dollaro|dollari|dol[a\xE1]r[a\xF3y]*|\\$", "\u7F8E\u5143|\u7F8E\u91D1|\u30C9\u30EB|\uB2EC\uB7EC"],
    ["EUR", "euros?|\u0435\u0432\u0440\u043E|\u064A\u0648\u0631\u0648|\u06CC\u0648\u0631\u0648|\u092F\u0942\u0930\u094B|\u0A2F\u0A42\u0A30\u0A4B|\u0987\u0989\u09B0\u09CB|\u20AC", "\u6B27\u5143|\u6B50\u5143|\u30E6\u30FC\u30ED|\uC720\uB85C"],
    ["GBP", "(?:british )?pounds?|pfund|livres? sterling|libras?|sterlin|\u0444\u0443\u043D\u0442[\u0430\u044B\u043E\u0432]*|\u067E\u0627\u0624\u0646\u0688|\u062C\u0646\u064A\u0647 \u0625\u0633\u062A\u0631\u0644\u064A\u0646\u064A|\u092A\u093E\u0909\u0902\u0921|\u0A2A\u0A4C\u0A02\u0A21|\u09AA\u09BE\u0989\u09A8\u09CD\u09A1|\xA3", "\u82F1\u9551|\u82F1\u938A|\u30DD\u30F3\u30C9|\uD30C\uC6B4\uB4DC"],
    ["INR", "(?:indian )?rupees?|rupien?|roupies?|rupias? indias?|\u0930\u0941\u092A\u092F[\u093E\u0947\u094B\u0902]+|\u0930\u0941\u092A\u090F|\u0A30\u0A41\u0A2A[\u0A08\u0A0F\u0A06]+|\u20B9", "\u5362\u6BD4|\u30EB\u30D4\u30FC"],
    ["PKR", "pakistani rupees?|\u067E\u0627\u06A9\u0633\u062A\u0627\u0646\u06CC \u0631\u0648\u067E[\u06D2\u06CC\u06C1]+|\u0631\u0648\u067E[\u06D2\u06CC\u06C1]+", ""],
    ["AED", "dirhams?|\u062F\u0631\u0647\u0645|\u062F\u0631\u06C1\u0645|\u0926\u093F\u0930\u0939\u092E|\u0A26\u0A3F\u0A30\u0A39\u0A2E", ""],
    ["SAR", "riyals?|\u0631\u064A\u0627\u0644|\u0631\u06CC\u0627\u0644", ""],
    ["JPY", "(?:japanese )?yen|\u0438\u0435\u043D[\u0430\u044B]?|\u092F\u0947\u0928|\xA5", "\u65E5\u5143|\u65E5\u5713|\u65E5\u672C\u5186|\uC5D4\uD654"],
    ["CNY", "yuan|renminbi|\u044E\u0430\u043D[\u044C\u044F\u0435\u0439]+|\u092F\u0941\u0906\u0928", "\u4EBA\u6C11\u5E01|\u4EBA\u6C11\u5E63|\u4EBA\u6C11\u5143|\uC704\uC548"],
    ["HUF", "forints?|forint(?:ban|ot)?", ""],
    ["TRY", "(?:turkish )?lira(?:s[\u0131i])?|\u20BA", ""],
    ["RUB", "rubles?|roubles?|\u0440\u0443\u0431\u043B[\u044C\u044F\u0435\u0439\u044E]+|\u20BD", "\u5362\u5E03"],
    ["BRL", "reais|real brasileiro|brazilian reals?", ""],
    ["IDR", "rupiah|rupiahs", ""],
    ["BDT", "taka|\u099F\u09BE\u0995\u09BE(?:\u09AF\u09BC)?", ""],
    ["CHF", "(?:swiss )?francs?|franken", ""],
    ["PLN", "z[\u0142l]ot(?:y|ych|ego)|\u0437\u043B\u043E\u0442[\u044B\u0439\u0445]+", ""],
    ["KRW", "(?:south )?korean won", "\uD55C\uAD6D \uB3C8"],
    ["THB", "baht", ""],
    ["VND", "dong|\u0111\u1ED3ng", ""],
    ["UAH", "hryvnias?|\u0433\u0440\u0438\u0432(?:\u043D\u0430|\u043D\u0438|\u0435\u043D\u044C)|\u20B4", ""],
    ["NGN", "naira|\u20A6", ""],
    ["ZAR", "rands?", ""],
    ["PHP", "philippine pesos?", ""],
    ["MXN", "mexican pesos?|pesos? mexicanos?", ""],
    ["CAD", "canadian dollars?", ""],
    ["AUD", "australian dollars?", ""],
    ["NZD", "new zealand dollars?", ""],
    ["SGD", "singapore dollars?", ""],
    ["MYR", "ringgit", ""],
    ["SEK", "swedish kron[ao]r?", ""],
    ["NOK", "norwegian kroner?", ""],
    ["DKK", "danish kroner?", ""],
    ["CZK", "korun[ay]?|koruna", ""],
    ["RON", "lei", ""],
    ["LKR", "sri lankan rupees?", ""],
    ["NPR", "nepal(?:i|ese) rupees?", ""],
    ["EGP", "egyptian pounds?|\u062C\u0646\u064A\u0647", ""],
    ["KES", "kenyan shillings?", ""],
    ["GHS", "cedis?", ""],
    ["ILS", "shekels?|\u20AA", ""]
  ].map(([c, w, x]) => [c, rx("(?:^|[^\\p{L}\\p{M}])(" + w + ")(?![\\p{L}\\p{M}])", "giu"), x && new RegExp(x, "g")]);
  const CODES = new Set("USD EUR GBP INR PKR AED SAR JPY CNY HUF TRY RUB BRL IDR BDT CHF PLN KRW THB VND UAH NGN ZAR PHP MXN CAD AUD NZD SGD MYR SEK NOK DKK CZK RON LKR NPR EGP KES GHS ILS HKD TWD ARS CLP COP PEN QAR KWD BHD OMR JOD MAD TND DZD XAU XAG BTC ETH BGN ISK RSD GEL AMD AZN KZT UZS TZS UGX ETB".split(" "));
  const NAMES = { XAU: "gold", XAG: "silver", BTC: "bitcoin", ETH: "ethereum" };
  function monies(q) {
    let left = " " + q + " ";
    const found = [];
    const many = MONEY.slice().sort((a, b) => (/ rupees| dollars| pounds| pesos| reals|kron/.test(b[1].source) && !/^(USD|INR|GBP)$/.test(b[0])) - (/ rupees| dollars| pounds| pesos| reals|kron/.test(a[1].source) && !/^(USD|INR|GBP)$/.test(a[0])));
    for (const m of left.matchAll(/(^|[^A-Za-z])([A-Za-z]{3})(?![A-Za-z])/g)) {
      const c = m[2].toUpperCase();
      if (CODES.has(c) && (m[2] === c || /\d\s*$/.test(left.slice(0, m.index + 1)) && !/^(try|pen|mad|cop|ron)$/i.test(m[2]) || /^(usd|eur|gbp|inr|pkr|aed|huf|btc|eth|jpy|cny|idr|bdt)$/.test(m[2]))) found.push([m.index, c]);
    }
    for (const [c, re, x] of many) for (const r of [re, x]) if (r) left = left.replace(r, (all, ...a) => {
      found.push([a[a.length - 2], c]);
      return " ".repeat(all.length);
    });
    return found.sort((a, b) => a[0] - b[0]).map((f) => f[1]).filter((c, i, a) => a.indexOf(c) === i);
  }
  const near = (n) => {
    const a = Math.abs(n);
    return a >= 1e3 ? Math.round(n).toLocaleString("en-US") : a >= 1 ? String(+n.toFixed(4)) : String(+n.toPrecision(4));
  };
  const JOIN = /(^|[^\p{L}\p{M}])(to|in|into|vs|versus|is|zu|en|em|ke|ile|kaç|v|в|إلى|في|یہ|में|कितन[ेाी]|ਵਿੱਚ|ਕਿੰਨੇ|কত|how much|how many|wie ?viel|combien|cu[áa]nt[oa]s?|quant[oai]s?|berapa|сколько|كم|کتن[ےا]|hány|mennyi)(?![\p{L}\p{M}])|→|=|多少|いくら|얼마/iu;
  function aboutMoney(q) {
    if (q.length > 160) return null;
    const m = monies(q);
    if (!m.length) return null;
    const asks = isRate.test(q) || rateCJK.test(q);
    let rest = q;
    for (const [, a, b] of MONEY) {
      rest = rest.replace(a, " ");
      if (b) rest = rest.replace(b, " ");
    }
    rest = rest.replace(W(RATE, "giu"), " ").replace(new RegExp(RATE_CJK, "g"), " ").replace(/\b[A-Z]{3}\b/g, " ").replace(/[\d.,]+/g, " ");
    const more = keywords(rest).filter((w) => !/^(much|many|gram|grams|gramm|gramo|tola|ounce|carat|karat|22k|24k|kitne|kitna|value|india|pakistan|dubai)$/.test(w) && !CODES.has(w.toUpperCase())).length;
    if (m.length > 1 && (asks || /\d/.test(q) && JOIN.test(q)) && more < 4) return { m, pair: true };
    return asks && more < 3 ? { m, pair: false } : null;
  }
  async function rates(q, signal) {
    const about = aboutMoney(q);
    if (!about) return [];
    const { m, pair } = about;
    const base = m[0], metal = /^XA/.test(base), from = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), get = (u) => getJSON("https://api.frankfurter.dev/v2/rates?base=" + base + "&" + u, signal).catch(() => null);
    const mine = pair ? [m[1]] : (metal ? ["USD", "EUR", "GBP", "INR", "PKR", "AED"] : ["USD", "EUR", "GBP", "INR", "PKR", "AED", "CNY", "JPY", "BRL", "TRY", "RUB", "IDR", "BDT", "HUF"]).filter((c) => c !== base), list = await get(pair ? "from=" + from + "&quotes=" + m[1] : "quotes=" + mine.join(","));
    if (!Array.isArray(list) || !list.length) return [];
    const name = NAMES[base] ? NAMES[base] + " (1 " + (metal ? "troy ounce" : base) + ")" : "1 " + base, last = list[list.length - 1], line = [];
    if (pair) {
      const r = last.rate, c = last.quote, first = list[0], n = /\d[\d.,\s]*\d|\d/.exec(q), num = n && !metal ? ((s) => {
        s = s.replace(/\s/g, "");
        if (/[.,]\d{3}([.,]\d{3})*$/.test(s) && !/[.,]\d{1,2}$/.test(s)) return +s.replace(/[.,]/g, "");
        const i = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
        return i < 0 ? +s : +(s.slice(0, i).replace(/[.,]/g, "") + "." + s.slice(i + 1));
      })(n[0]) : 0;
      line.push(`${name} = ${near(r)} ${c}`, `1 ${c} = ${near(1 / r)} ${base}`);
      if (num > 0 && num !== 1 && isFinite(num)) line.push(`${num} ${base} = ${(num * r).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${c}`, `${num} ${c} = ${(num / r).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${base}`);
      if (metal) line.push(`1 gram = ${near(r / 31.1034768)} ${c}`, `10 grams = ${near(r / 3.11034768)} ${c}`);
      if (first.date !== last.date) line.push(`${first.date}: ${near(first.rate)} ${c} (${(100 * (r / first.rate - 1)).toFixed(1)}% since then)`);
    } else for (const x of list) line.push(`${name} = ${near(x.rate)} ${x.quote}` + (metal ? `, 1 gram = ${near(x.rate / 31.1034768)} ${x.quote}, 10 grams = ${near(x.rate / 3.11034768)} ${x.quote}` : ""));
    return [{
      title: (NAMES[base] ? "Price of " + NAMES[base] : "Exchange rate of " + base) + (pair ? " in " + last.quote : "") + ", Frankfurter",
      url: "https://frankfurter.dev/",
      site: "frankfurter.dev",
      date: last.date,
      kind: "rate",
      text: line.join("; ") + ". Reference rates, published once or a few times a day, not live trading prices" + (metal ? ". Pure metal on the world market: shops add tax, duty and making charges, and 22 carat is 91.6% of it." : ": banks and money changers add their own margin.")
    }];
  }
  async function papers(q, signal) {
    if (!isPaper.test(q) && !paperCJK.test(q)) return [];
    const kw = q.replace(W(PAPER, "giu"), " ").replace(new RegExp(PAPER_CJK, "g"), " ").replace(CJK_FILL, " "), words = keywords(kw).filter((w) => !/^(there|show|shows|showing|proof|evidence|research|science|link|links|source|sources|cite|list|best|summari[sz]e|help|helps|really|does|people|paper|article|articles|write)$/.test(w));
    if (!words.length) return [];
    const j = await getJSON("https://api.crossref.org/works?rows=15&filter=type:journal-article,has-abstract:true&select=title,DOI,published,container-title,abstract,is-referenced-by-count&query.bibliographic=" + encodeURIComponent(words.join(" ")), signal, 9e3).catch(() => null);
    const plain = (s) => String(s || "").replace(/<jats:title>[^<]*<\/jats:title>/g, " ").replace(/<[^>]+>/g, " ").replace(/&lt;[^&]*&gt;|&amp;/g, " ").replace(/\s+/g, " ").trim(), hit = (t) => words.filter((w) => t.toLowerCase().includes(w.slice(0, 6))).length;
    return (j && j.message && j.message.items || []).map((x) => ({ x, title: plain((x.title || [])[0]), text: plain(x.abstract) })).filter((o) => o.title && o.text.length > 120 && !/retract|withdrawn|erratum|correction to/i.test(o.title) && hit(o.title + " " + o.text) >= Math.min(2, words.length)).sort((a, b) => hit(b.title) - hit(a.title) || (b.x["is-referenced-by-count"] || 0) - (a.x["is-referenced-by-count"] || 0)).slice(0, 5).map(({ x, title, text }) => {
      const y = ((x.published || {})["date-parts"] || [[]])[0][0] || "";
      return { title: title.slice(0, 220), url: "https://doi.org/" + x.DOI, site: plain((x["container-title"] || [])[0]) || "Crossref", date: String(y), kind: "paper", text: `Study, cited ${x["is-referenced-by-count"] || 0} times. From its summary: ${text.slice(0, 700)}` };
    });
  }
  function lookUp(q, signal) {
    var _a;
    const ac = new AbortController(), stop = () => ac.abort(), got = [];
    (_a = signal == null ? void 0 : signal.addEventListener) == null ? void 0 : _a.call(signal, "abort", stop);
    if (signal == null ? void 0 : signal.aborted) stop();
    return new Promise((ok) => {
      const end = () => {
        var _a2;
        clearTimeout(t);
        (_a2 = signal == null ? void 0 : signal.removeEventListener) == null ? void 0 : _a2.call(signal, "abort", stop);
        ok([...got].filter(Boolean));
      }, t = setTimeout(() => {
        end();
        stop();
      }, 5e3);
      lookUpAll(q, ac.signal, got).then(end, end);
    });
  }
  async function lookUpAll(q, signal, got) {
    const all = keywords(q), names = (String(q).match(/\s\p{Lu}[\p{L}\p{M}'’-]+/gu) || []).map((w) => w.trim().replace(/['’]s$/, "")), tries = [all.slice(0, 7).join(" "), names.slice(0, 4).join(" "), all.slice(0, 3).join(" ")].filter((t, i, a) => t && a.indexOf(t) === i);
    const find = async (l2) => {
      for (const t of tries) {
        const j = await getJSON(api(l2, "action=query&list=search&srlimit=3&srprop=&srsearch=" + encodeURIComponent(t)), signal, 3e3).catch(() => null), hits2 = (j && j.query && j.query.search || []).map((x) => x.title).filter((t2) => !/\((?:disambiguation|Begriffsklärung|homonymie|desambiguación|desambiguação)\)/i.test(t2));
        if (hits2.length) return hits2.slice(0, 2);
        if ((signal == null ? void 0 : signal.aborted) || !j) break;
      }
      return [];
    };
    const open = async (l2, t, room) => {
      const j = await getJSON(api(l2, "action=query&prop=extracts|info&explaintext=1&exlimit=1&inprop=url&redirects=1&titles=" + encodeURIComponent(t)), signal, 4e3).catch(() => null), p = Object.values(j && j.query && j.query.pages || {})[0];
      if (!p || !p.extract) return null;
      const x = String(p.extract).replace(/\n+==+ (?:See also|References|Notes|External links|Further reading|Einzelnachweise|Weblinks|Literatur) ==+[\s\S]*$/, ""), E = window.kcEngine;
      return { title: p.title + " (Wikipedia)", url: p.fullurl || "https://" + l2 + ".wikipedia.org/wiki/" + encodeURIComponent(p.title), site: l2 + ".wikipedia.org", kind: "wiki", text: (E ? E.pick(x, q, room, 600) : x.slice(0, room)).replace(/^\[This file is long[^\]]*\]\n/, "").replace(/\s*\n\s*/g, "\n").trim() };
    };
    let l = langOf(q), hits = await find(l);
    if (!hits.length && l !== "en" && !(signal == null ? void 0 : signal.aborted)) {
      l = "en";
      hits = await find(l);
    }
    await Promise.all(hits.map(async (t, i) => {
      got[i] = await open(l, t, i ? 1500 : 2800);
    }));
  }
  async function search(q, signal) {
    const none = () => [], [w, m, p, d] = await Promise.all([weather(q, signal).catch(none), rates(q, signal).catch(none), papers(q, signal).catch(none), world(q, signal).catch(none)]);
    if ((w.length || m.length) && !isNews.test(q) && !newsCJK.test(q) && !/\b(why|because|warum|pourquoi)\b/i.test(q)) return [...w, ...m, ...p];
    if (d.length) return d;
    const [n, k] = await Promise.all([p.length ? [] : news(q, signal).catch(none), wiki(q, signal).catch(none)]);
    return [...w, ...m, ...p, ...n, ...k].slice(0, 10);
  }
  const textOf = (c) => typeof c === "string" ? c : Array.isArray(c) ? c.filter((x) => x && x.type === "text").map((x) => x.text).join(" ") : "";
  function lastUser(msgs) {
    for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].role === "user") return i;
    return -1;
  }
  const blocked = () => {
    var _a, _b;
    try {
      return ((_a = S.platinum) == null ? void 0 : _a.profile) === "private" || !!((_b = window.KeyChatLocalOnly) == null ? void 0 : _b.enabled);
    } catch (_) {
      return false;
    }
  };
  function hasSearchModel(opts) {
    try {
      return candidates({ vision: !!opts.vision, search: true }).length > 0;
    } catch (_) {
      return false;
    }
  }
  const needs = (q) => NEEDS.test(q) || needMore.test(q) || needCJK.test(q) || !!(q.length < 160 && aboutMoney(q));
  const orig = window.routeChat;
  if (typeof orig !== "function") return;
  window.routeChat = async function(messages, opts, onToken, signal) {
    opts = opts || {};
    onToken = onToken || (() => {
    });
    const li = lastUser(messages || []);
    const q = opts.ask != null ? String(opts.ask) : li >= 0 ? textOf(messages[li].content) : "";
    const auto = !opts.search && !S.ownOnly && !opts.vision && !opts.noAuto && q.length < 600 && needs(q.replace(/\[Attached file:[\s\S]*$/, ""));
    if (!opts.search && !auto || blocked() || !q.trim()) return orig(messages, opts, onToken, signal);
    if (hasSearchModel(opts)) {
      try {
        return await orig(messages, { ...opts, search: true }, onToken, signal);
      } catch (e) {
        if (e && e.stopped || (signal == null ? void 0 : signal.aborted)) throw e;
        onToken("");
      }
    }
    onToken("_Searching the web\u2026_");
    let items = [];
    try {
      items = await search(q.slice(0, 300), signal);
    } catch (_) {
    }
    if (signal == null ? void 0 : signal.aborted) return orig(messages, { ...opts, search: false }, onToken, signal);
    onToken("");
    if (!items.length && opts.search) throw Object.assign(new Error("Web search found no results right now. Try again in a minute, or ask in other words."), { fix: "search" });
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const block = items.length ? `WEB RESULTS fetched just now (${today}). Use them to answer. Cite them inline as [1], [2]. Headlines are titles only: say what they report, do not invent details beyond them. If they do not answer the question, say so plainly and do not guess.
` + items.map((it, i) => `[${i + 1}] ${it.title} \u2014 ${it.site}${it.date ? " \u2014 " + it.date : ""}
${it.url}${it.text ? "\n" + it.text : ""}`).join("\n\n") : `[Note for the assistant, never to be repeated: looking this up on the web on ${today} brought nothing. In the language the question above is written in, whatever place it is about, and in one or two short sentences of your own, say that you could not look this up just now and that asking again in a minute may work. Do not make up news, prices, weather, scores or events. If you know something about it for certain, add it and say it may be out of date.]`;
    const msgs = messages.map((m, i) => i === li ? { ...m, content: typeof m.content === "string" ? m.content + "\n\n" + block : Array.isArray(m.content) ? m.content.concat([{ type: "text", text: "\n\n" + block }]) : m.content } : m);
    const r = await orig(msgs, { ...opts, search: false }, onToken, signal);
    const used = new Set(Array.from(String(r && r.text || "").matchAll(/\[(\d{1,2})\]/g)).map((m) => +m[1]).filter((n) => n >= 1 && n <= items.length));
    if (r && used.size) {
      r.text = (r.text || "") + "\n\n**Sources**\n" + items.map((it, i) => used.has(i + 1) ? `${i + 1}. [${it.title.replace(/[\[\]]/g, "")}](${it.url})${it.date ? " \xB7 " + it.date : ""}` : "").filter(Boolean).join("\n");
      r.meta = { ...r.meta || {}, freeSearch: items.length };
    }
    return r;
  };
  window.kcFreeSearch = { search, lookUp, towns, forecast, langOf, news, wiki, weather, rates, papers, world, keywords, monies, placeIn, needs, NEEDS };
})();
