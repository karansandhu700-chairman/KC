(function() {
  "use strict";
  const SST = window.kcSiteStarter, LK = window.kcSiteLooks;
  if (!SST || !LK || window.kcSiteWork) return;
  const T = (k, ...v) => {
    const t = window.kcI18n && window.kcI18n.t;
    if (t) return t(k, ...v);
    return v.reduce((s, x, i) => s.replace("{" + (i + 1) + "}", () => x), k);
  };
  const NAME = { heritage: "Heritage", market: "Market", journal: "Journal", mosaic: "Mosaic", pulse: "Pulse", cinema: "Cinema", archive: "Archive", pixel: "Pixel", craft: "Craft", riot: "Riot" }, ALL = Object.keys(NAME);
  const styleName = (s) => s.style && s.style.name || NAME[s.look];
  const low = (s) => String(s || "").toLowerCase(), uniq = (l) => l.filter((x, i) => x && l.indexOf(x) === i);
  const hash = (s) => {
    let h = 5381;
    s = String(s || "").replace(/\s+/g, "");
    for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
    return h;
  };
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const said = (a) => a.msgs.filter((m) => m.role === "user" && !m.tool).map((m) => String(m.content || "")).join("\n");
  const blocked = () => {
    var _a, _b;
    return ((_a = S.platinum) == null ? void 0 : _a.profile) === "private" || !!((_b = window.KeyChatLocalOnly) == null ? void 0 : _b.enabled);
  };
  const TLD = "com|in|net|org|co|io|shop|store|uk|ca|au|us|eu|de|fr|es|it|nl|pt|br|mx|ae|sa|pk|bd|lk|np|sg|my|id|tr|ru|jp|cn|hk|nz|za|ng|ke|ie|hu|pl|se|no|dk|fi|ch|at|be|gr|info|biz|online|site|website|app|dev|me|ai|agency|studio|cafe|restaurant|clinic|salon|care|life|world|today|page|link|xyz";
  const ADDR = new RegExp(`(^|[\\s(<"'])((?:https?:\\/\\/[^\\s<>"')\\]]+)|(?:(?:[a-z0-9-]+\\.)+(?:` + TLD + `)(?:\\/[^\\s<>"')\\]]*)?))(?=$|[\\s,.!?)\\]>"'])`, "gi");
  function addresses(t) {
    const out = [];
    let m;
    ADDR.lastIndex = 0;
    while (m = ADDR.exec(String(t || ""))) {
      const u = m[2].replace(/[.,!?]+$/, "");
      ADDR.lastIndex = m.index + m[0].length - 0;
      out.push(/^https?:/i.test(u) ? u : "https://" + u);
    }
    return uniq(out);
  }
  const hostOf = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch (_) {
      return "";
    }
  };
  const SOCIAL = /(^|\.)(instagram|facebook|fb|youtube|youtu|tiktok|x|twitter|linkedin|pinterest|snapchat|t|wa|whatsapp|google|goo|github|gitlab|maps|linktr)\.(com|be|me|co|gl|ee|app)$/i;
  const readable = (l) => l.filter((u) => hostOf(u) && !SOCIAL.test(hostOf(u)));
  const SITE_RE = /\b(site|website|web ?page|landing|build|make|create|design|copy|clone|redo|rebuild|redesign|analy[sz]e?)\b/i;
  const LINK_RE = /\b(links?|button|goes? to|go to|point(s|ing)?|hyperlink|connect|open(s)? )\b/i;
  const LIKE_RE = /\b(look(s|ing)? like|similar to|inspired by|inspiration|same (style|design|look|theme) (as|like)|style of|design (like|of)|like this (site|website|one|design)|(make|build|do|want) (it|this|mine|my (web)?site|my page|one|something) like)\b/i;
  const NEW_RE = new RegExp([
    "\\bre-?design|\\bnew (design|look|style|theme|layout|template)\\b",
    "\\b(change|switch|improve|update|upgrade|different|another|other|better|fresh|fix)\\b.{0,30}\\b(design|look|style|layout|theme|template)\\b",
    "\\b(design|look|style|theme|layout|template)\\b.{0,18}\\b(change|different|again|better|badlo|badal|naya)\\b",
    "\\b(naya|dusra|doosra|alag) design",
    "\\b(make ?over|revamp|start over|try again)\\b",
    "\\blooks? (so |very |too )?(cheap|boring|ugly|bad|old|basic|outdated|the same)\\b",
    "\\b(don'?t|do not|didn'?t|dont) like (it|this|that|the (design|look|style|site|website|page))\\b",
    "\\bmake (it|the (site|website|page)) (look )?(more |much |very |really )*(modern|premium|beautiful|better|professional|luxur\\w+|nicer?|attractive|stylish|unique|good|amazing|fancy|classy)\\b",
    "redise\xF1|(cambi\\w+|otro|nuevo|mejor\\w*) (el |de )?dise\xF1o|dise\xF1o (nuevo|diferente)|refonte|(nouveau|autre|change\\w*|chang\\w+) (le |de )?design|(neues|anderes) design|design \xE4ndern|umgestalt|redesenh|(novo|outro|mud\\w+) (o )?design|yeniden tasarla|(yeni|farkl\u0131|ba\u015Fka) tasar\u0131m|tasar\u0131m\u0131 (de\u011Fi\u015F|yenile)|desain (ulang|baru|lain)|(ubah|ganti) desain",
    "\u0921\u093F\u091C\u093C?\u093E\u0907\u0928.{0,14}(\u092C\u0926\u0932|\u0928\u092F\u093E|\u0926\u0942\u0938\u0930|\u0905\u0932\u0917)|(\u0928\u092F\u093E|\u0928\u0908|\u0926\u0942\u0938\u0930\\S*|\u0905\u0932\u0917|\u092C\u0926\u0932\\S*).{0,10}\u0921\u093F\u091C\u093C?\u093E\u0907\u0928|\u0A21\u0A3F\u0A1C\u0A3C\u0A3E\u0A08\u0A28.{0,14}(\u0A2C\u0A26\u0A32|\u0A28\u0A35\u0A3E\u0A02|\u0A39\u0A4B\u0A30|\u0A35\u0A71\u0A16)|(\u0A28\u0A35\u0A3E\u0A02|\u0A39\u0A4B\u0A30|\u0A35\u0A71\u0A16\u0A30\u0A3E|\u0A2C\u0A26\u0A32\\S*).{0,10}\u0A21\u0A3F\u0A1C\u0A3C\u0A3E\u0A08\u0A28|\u0688\u06CC\u0632\u0627\u0626\u0646.{0,14}(\u0628\u062F\u0644|\u0646\u06CC\u0627|\u062F\u0648\u0633\u0631|\u0627\u0644\u06AF)|(\u0646\u06CC\u0627|\u062F\u0648\u0633\u0631\\S*|\u0628\u062F\u0644\\S*).{0,10}\u0688\u06CC\u0632\u0627\u0626\u0646|\u09A1\u09BF\u099C\u09BE\u0987\u09A8.{0,14}(\u09AC\u09A6\u09B2|\u09A8\u09A4\u09C1\u09A8|\u0985\u09A8\u09CD\u09AF|\u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8|\u09AA\u09BE\u09B2\u09CD\u099F)|(\u09A8\u09A4\u09C1\u09A8|\u0985\u09A8\u09CD\u09AF|\u0986\u09B2\u09BE\u09A6\u09BE).{0,10}\u09A1\u09BF\u099C\u09BE\u0987\u09A8",
    "(\u063A\u064A[\u0651]?\u0631|\u062A\u063A\u064A\u064A\u0631|\u062C\u062F[\u0651]?\u062F|\u0625\u0639\u0627\u062F\u0629).{0,14}\u062A\u0635\u0645\u064A\u0645|(\u0627\u0644)?\u062A\u0635\u0645\u064A\u0645.{0,8}(\u062C\u062F\u064A\u062F|\u0622\u062E\u0631|\u0645\u062E\u062A\u0644\u0641)|\u0440\u0435\u0434\u0438\u0437\u0430\u0439\u043D|(\u043D\u043E\u0432|\u0434\u0440\u0443\u0433|\u0438\u0437\u043C\u0435\u043D\u0438|\u043F\u043E\u043C\u0435\u043D\u044F|\u043F\u0435\u0440\u0435\u0434\u0435\u043B\u0430|\u0441\u043C\u0435\u043D\u0438).{0,14}\u0434\u0438\u0437\u0430\u0439\u043D|(\u6362|\u63DB|\u6539|\u65B0|\u91CD\u65B0|\u53E6).{0,6}(\u8BBE\u8BA1|\u8A2D\u8A08|\u98CE\u683C|\u98A8\u683C|\u6837\u5F0F)|(\u522B\u306E|\u5225\u306E|\u65B0\u3057\u3044|\u9055\u3046|\u5909\u3048).{0,8}\u30C7\u30B6\u30A4\u30F3|\u30C7\u30B6\u30A4\u30F3.{0,6}(\u5909|\u65B0|\u76F4)|\u30EA\u30C7\u30B6\u30A4\u30F3"
  ].join("|"), "i");
  const LOOK_RE = /^(?!.*\b(add|write|change the (words?|text|price)|section)\b).{0,80}(\b(show|see|give|send|offer|suggest|any|all|which|what|choose|pick|compare|have|got|browse|look at|other|different|more|new(est)?|latest)\b.{0,30}\b(designs|styles|looks|themes|templates|layouts|design (options|ideas|previews|choices)|options)\b|\b(trending|trendy|latest|in fashion)\b.{0,24}\b(designs?|styles?|looks?|themes?|colou?rs?|websites?)\b|\bwhat('?s| is) (new|trending)\b)/i;
  const KEEP_RE = /\b(don'?t|do not|dont|without|not) (chang\w*|touch\w*|alter\w*) .{0,14}(design|look|style|layout)|\bkeep (the |this |my )?(same )?(design|look|style|layout)\b/i;
  const PREVIEW_RE = /^\W*((please )?(open|show|see|view)( me| us)?( it| (the |my |a )?(full |live |big |phone |laptop )?(preview|web ?site|site|page|result|browser))|(full |live |big )?preview( it| please| now| (the |my )?(site|website|page))?|(vista previa|vorschau|aperçu|önizleme|pratinjau|pré-?visualiza\S+|предпросмотр|预览|預覽|プレビュー|प्रीव्यू|ਪ੍ਰੀਵਿਊ|پریویو|معاينة|প্রিভিউ))\W*$/i;
  const UNDO_RE = /^\W*((please )?undo( (it|that|this|the last (change|one)|the design))?|go back( to .{0,24})?|put it back|revert( it| that)?|(bring|give me|show|use|i want)?( me)?( back)?( to)?( the| my)? ?(old|previous|last|first|earlier|original) (design|one|version|look|site|website)( back)?|deshacer|annuler|rückgängig|desfazer|geri al|batalkan|отмени(ть)?|撤销|撤銷|元に戻す|वापस करो|ਵਾਪਸ ਕਰੋ|واپس کرو|تراجع|আগেরটা)( please)?\W*$/i;
  const UNDO_SAYS = ['Say "undo" to go back.', 'New design. Say "undo" to go back.', 'Tap another design or colour below, or say "undo" to go back.', 'Changes made in the code itself are not part of the new design. Say "undo" to get them back.', 'New design. Changes made in the code itself are not part of it: say "undo" to get them back.'];
  const bare = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  function saysUndo(text) {
    if (UNDO_RE.test(text)) return true;
    const w = bare(text);
    return !!w && UNDO_SAYS.some((k) => {
      const q = T(k).match(/["“”„«「](.+?)["“”»」]/);
      return !!q && bare(q[1]) === w;
    });
  }
  const YES_RE = /^\W*(yes|yeah|yep|yup|ok(ay)?|sure|go( ahead| on)?|do it|do that|please( do)?|continue|start|haa?n( ji)?|ji|हाँ|हां|जी|ਹਾਂ|ਜੀ|ہاں|جی|نعم|s[ií]|oui|ja|sim|evet|ya|да|是(的)?|好(的)?|はい|হ্যাঁ)( please| ji)?\W*$/i;
  const ORD = { first: 1, "1st": 1, second: 2, "2nd": 2, third: 3, "3rd": 3, fourth: 4, "4th": 4, fifth: 5, "5th": 5 };
  function number(t) {
    let m = /^\W*(?:i (?:want|like|choose|pick) )?(?:the )?(?:option|design|number|no\.?|style|look)?\s*#?([1-9])\s*[.)]?\W*$/i.exec(t);
    if (m) return +m[1];
    m = /^\W*(?:i (?:want|like|choose|pick) )?(?:the )?(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th)( one| design| option| style)?\W*$/i.exec(t);
    return m ? ORD[low(m[1])] : 0;
  }
  const LOOK_WORDS = [["pixel", /\b(pixel\w*|8-?bit|arcade|retro ?gam\w+|terminal|hacker|gam(?:er|ing) (?:style|look))\b/i], ["craft", /\b(craft\w*|hand-?made|hand-?crafted|stitch\w*|sew(?:n|ing)|embroider\w*|kraft|scrapbook|cosy|cozy|rustic|homely)\b/i], ["archive", /\b(archiv\w*|vintage|retro|typewriter|library|museum|catalogue|catalog|index cards?|collected|nostalgi\w*)\b/i], ["riot", /\b(riot|rebel\w*|punk|y2k|brutalis[tm]|neo-?brutalis[tm]|maximalis[tm]|crazy|wild|streetwear|sticker\w*|gen ?z|neon|acid)\b/i], ["heritage", /\b(heritage|tradition\w*|royal|ethnic|classic\w*|elegant|festive|palace|mughal|desi)\b/i], ["pulse", /\b(pulse|bold|strong|energetic|sporty|poster|loud|powerful)\b/i], ["market", /\b(market|colou?rful|playful|fun|bright|friendly|vibrant|cheerful|happy)\b/i], ["journal", /\b(journal|minimal\w*|clean|simple|editorial|magazine|calm|plain)\b/i], ["mosaic", /\b(mosaic|photo grid|pictures? grid|more photos|big photos|gallery style|instagram style)\b/i], ["cinema", /\b(cinema\w*|luxur\w*|moody|apple style|glass|film)\b/i]];
  const lookIn = (t) => (LOOK_WORDS.find(([, re]) => re.test(t)) || [""])[0];
  const colourIn = (t) => (LK.COLOUR_WORDS.find(([, re]) => re.test(t)) || [""])[0];
  const LIGHT_RE = /\b(light(er)?( (mode|theme|colou?rs?|background|version))?|white (background|theme)|brighter|day mode)\b|(हल्का|ਹਲਕਾ|ہلکا|فاتح|más claro|plus clair|heller|mais claro|daha açık|lebih terang|светлее|浅色|明るく)/i;
  const DARK_RE = /\b(dark(er)?( (mode|theme|colou?rs?|background|version))?|black background|night mode)\b|(गहरा|ਗੂੜ੍ਹਾ|گہرا|داكن|más oscuro|plus sombre|dunkler|mais escuro|daha koyu|lebih gelap|темнее|深色|暗く)/i;
  const WORDS_RE = /\b(headlines?|titles?|prices?|menu|phone|number|text|words?|sections?|buttons?|story|page|form|map|name|email|address|hours|photos?|pictures?|images?|logo|item|product|service|write|say|called|video|footer|header)\b|["“”«»]/i;
  const TECH_RE = /\b(css|html|javascript|java ?script|js|code|script|files?|error|errors|bug|console|function|animation|animate|form|map|video|slider|carousel|popup|pop-?up|login|sign ?up|checkout|cart|payment|database|pages|new page|another page|separate page|faq|blog|counter|countdown|seo|meta|domain|publish|deploy|github)\b/i;
  const MORE_RE = /\d{3,}|\b(and|also|plus)\b.{0,40}\b(add|remove|delete|write|put|change (the |my )?(price|phone|name|menu|hours|headline|title|text))/i;
  const count = (t) => String(t).trim().split(/\s+/).length;
  function edited(a) {
    return a.msgs.some((m) => m.role === "assistant" && /<(edit|write) path="(index\.html|style\.css|app\.js)"/.test(m.content || ""));
  }
  function unread(a) {
    const done = a.site && a.site.urls || [];
    return readable(addresses(said(a))).filter((u) => !done.some((d) => hostOf(d) === hostOf(u)));
  }
  function plan(a, text) {
    if (!a || a.mode === "spec") return null;
    text = String(text || "").trim();
    const F = a.files, names = Object.keys(F), blank = !names.some((k) => !isPhoto(F[k])), page = F["index.html"] != null, mine = page && !!(a.site || SST.isMotion(F));
    const urls = addresses(text), web = readable(urls), rest = urls.reduce((t, u) => t.replace(u, "").replace(u.replace(/^https?:\/\//, ""), ""), text).trim();
    if (blank) {
      if (a.siteAsk) {
        const first = a.siteAsk.text;
        delete a.siteAsk;
        return { kind: "build", urls: readable(addresses(first + "\n" + text)), request: first + "\n" + text };
      }
      if (web.length && (count(rest) <= 4 || !rest || SITE_RE.test(rest) || SST.wants(rest))) return { kind: "build", urls: web, request: text };
      return SST.wants(rest) ? { kind: "build", urls: [], request: text } : null;
    }
    if (page && PREVIEW_RE.test(text)) return { kind: "preview" };
    if (a.mode === "plan") return null;
    if (!mine) return web.length && SITE_RE.test(rest) ? { kind: "build", urls: web, request: text } : null;
    if (saysUndo(text)) return { kind: "undo" };
    if (!urls.length && window.kcStyles && LOOK_RE.test(text) && count(text) <= 16 && !TECH_RE.test(text)) return { kind: "gallery" };
    const pending = unread(a), again = web.length ? web : pending;
    const redo = (o) => !web.length && pending.length && !(a.site && a.site.url) ? { kind: "build", urls: pending.slice(-1), request: said(a), look: o.look, hue: o.hue, again: true } : Object.assign({ kind: "redesign" }, o);
    if (urls.length) {
      if (web.length && LIKE_RE.test(rest)) return { kind: "redesign", like: web[0] };
      if (web.length && !(LINK_RE.test(rest) && !NEW_RE.test(rest) && !/\bwebsite\b/i.test(rest))) return { kind: "build", urls: again, request: text, again: true };
      return ask(a);
    }
    const n = number(text);
    if (n) {
      const L = others(a);
      if (a.site && L[n - 1]) return { kind: "redesign", look: L[n - 1] };
      if (!a.site) return redo({ look: offered(a, n) });
    }
    if (YES_RE.test(text)) {
      const last = [...a.msgs].reverse().find((m) => m.role === "assistant"), before2 = a.msgs.filter((m) => m.role === "user" && !m.tool).slice(-5).map((m) => m.content).join("\n");
      if (!a.site && (NEW_RE.test(before2) || pending.length || /\b(design|redesign|style|layout)\b/i.test(last && last.content || ""))) return redo({});
      return a.site && !/[?？؟]\s*$/.test(String(last && last.content || "").trim()) ? { kind: "ready" } : ask(a);
    }
    const nm = named(text);
    if (nm && a.site) {
      if (nm === a.site.look && !a.site.style) return { kind: "tone" };
      if (allowed(a, nm)) return redo({ look: nm });
    }
    const hue = colourIn(text), look = lookIn(text), short = count(text) <= 14, words2 = WORDS_RE.test(text), mode = LIGHT_RE.test(text) ? "light" : DARK_RE.test(text) ? "dark" : "";
    if (NEW_RE.test(text) && !KEEP_RE.test(text)) {
      if (MORE_RE.test(text) && a.site) return ask(a, true);
      return redo({ look, hue, mode });
    }
    if (short && !words2 && !TECH_RE.test(text) && !KEEP_RE.test(text)) {
      if (hue || mode) return { kind: "tone", hue, mode };
      if (look && /\b(make|more|look|style|design|theme|want|prefer|like|use|try|give|something)\b/i.test(text)) return redo({ look });
    }
    return ask(a);
  }
  function named(t) {
    const m = /^\W*(?:(?:the|a|an|to|in|with|use|try|show me|choose|pick|take|give me|make it|i (?:want|like|love|prefer|choose)|change|switch|go for|please|design|style|theme|look)\W+)*(heritage|market|journal|mosaic|pulse|cinema|archive|pixel|craft|riot)(?:\W+(?:one|design|style|theme|look|please|now|version))*\W*$/i.exec(t);
    if (m) return m[1].toLowerCase();
    return count(t) <= 4 && /dise[ñn]o|design|डिज|ਡਿਜ਼|ڈیزائن|تصميم|дизайн|tasar[ıi]m|desain|ডিজাইন|デザイン|设计|設計/i.test(t) ? ALL.find((l) => new RegExp("(^|[^\\p{L}])" + NAME[l] + "([^\\p{L}]|$)", "u").test(t)) || "" : "";
  }
  function ask(a, design) {
    if (a.site ? handEdited(a) : edited(a)) return null;
    return { kind: "edit", design: !!design };
  }
  function offered(a, n) {
    const m = [...a.msgs].reverse().find((x) => x.role === "assistant" && new RegExp("(^|\\n)\\W*" + n + "[.)]").test(x.content || ""));
    const l = m && new RegExp("(^|\\n)\\W*" + n + "[.)]([^\\n]*)").exec(m.content);
    return l ? lookIn(l[2]) : "";
  }
  const blankPics = () => ({ logo: "", hero: "", story: "", gallery: [], offers: {}, dim: [], ai: [] });
  const key = (t) => low(t).replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  const fresh = () => ({ c: {}, said: "", own: "", look: "", hue: "", brandHue: null, mode: "", style: null, pics: blankPics(), hide: {}, extras: [], seen: [], hist: [], urls: [] });
  const IDS = /^(offer|story|gallery|places|contact|top)$/;
  function added(h) {
    return (String(h || "").match(/<section\b[^>]*>[\s\S]*?<\/section>/g) || []).filter((s) => {
      const t = /<section\b[^>]*>/.exec(s)[0], id = (/\sid="([^"]*)"/.exec(t) || [])[1] || "";
      return id ? !IDS.test(id) : !/class="[^"]*\b(hero|marquee|section|sec)\b/.test(t);
    });
  }
  const idOf = (h) => (/<section\b[^>]*\sid="([^"]*)"/.exec(h) || [])[1] || "", titleOf = (h) => ((/<h2\b[^>]*>([\s\S]*?)<\/h2>/.exec(h) || [])[1] || idOf(h)).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&\w+;/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  const plain = (h) => h.replace(/<script data-kc-send>[\s\S]*?<\/script>/g, "");
  function dress(h, look, c) {
    const cin = look === "cinema";
    h = plain(h).replace(/(<section\b[^>]*class=")(?:sec|section)\b/, (m, p) => p + (cin ? "section" : "sec")).replace(/(<h2\b[^>]*class=")(?:title display|display|title)\b/, (m, p) => p + (cin ? "title display" : "display"));
    return /<form\b/.test(h) ? h.replace(/<\/section>\s*$/, () => sender(c) + "</section>") : h;
  }
  function sender(c) {
    const to = c.wa ? `open("https://wa.me/${c.wa}?text="+b,"_blank")` : c.mail ? `location.href="mailto:${c.mail}?subject="+encodeURIComponent(document.title)+"&body="+b` : c.tel ? `location.href="sms:${c.tel}?&body="+b` : "";
    return to ? `<script data-kc-send>(function(){var s=document.currentScript.parentNode;s.querySelectorAll("form").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var t=[];f.querySelectorAll("input,select,textarea").forEach(function(i){if(!i.value||/^(submit|button|hidden)$/.test(i.type)||(/^(checkbox|radio)$/.test(i.type)&&!i.checked))return;var l=i.closest("label")||(i.id&&s.querySelector('label[for="'+i.id+'"]')),n=l?[].map.call(l.childNodes,function(x){return x.nodeType===3?x.nodeValue:x.nodeType===1&&!/^(SELECT|INPUT|TEXTAREA)$/.test(x.tagName)?x.textContent:""}).join(" "):i.placeholder||i.name;n=String(n||"").replace(/[\\s:*]+/g," ").trim();t.push((n?n+": ":"")+i.value)});var b=encodeURIComponent(t.join("\\n"));${to}})})})()<\/script>` : "";
  }
  const without = (h) => added(h).reduce((t, s) => t.replace(s, () => ""), String(h || ""));
  function handEdited(a) {
    const s = a.site;
    return !!s && (hash(without(a.files["index.html"])) !== s.h || hash(a.files["style.css"]) !== s.hc);
  }
  function snapshot(a) {
    const s = a.site, F = a.files;
    if (F["index.html"] == null) return;
    const was = s.extras;
    s.extras = added(F["index.html"]).map(plain);
    s.hist.push({ c: copy(s.c), said: s.said, look: s.look, hue: s.hue, mode: s.mode, style: s.style || null, pics: copy(s.pics), hide: copy(s.hide), extras: was.slice(), url: s.url, h: s.h, hc: s.hc, html: F["index.html"], css: F["style.css"], js: F["app.js"] });
    while (s.hist.length > 8) s.hist.shift();
  }
  function render(a) {
    const s = a.site, F = a.files, P = s.pics, has = (p) => !!p && F[p] != null, c = SST.clean(s.c, s.said, s.own);
    if (s.hide.offers) c.offers = [];
    if (s.hide.story) {
      c.story = "";
    }
    if (s.hide.reasons) c.reasons = [];
    if (s.hide.places) c.places = [];
    c.offers.forEach((o) => {
      const p = P.offers[key(o.title)];
      o.pic = has(p) ? p : "";
    });
    const gal = s.hide.gallery ? [] : P.gallery.filter(has), hero = has(P.hero) ? P.hero : "", story = has(P.story) && !s.hide.story ? P.story : "", op = c.offers.map((o) => o.pic);
    c.pics = { logo: has(P.logo) ? P.logo : "", hero, story, gallery: gal, dim: P.dim, all: uniq([hero, ...gal, ...op, story]) };
    if (!allowed(a, s.look, c.pics.all.length)) s.look = order(a).find((l) => allowed(a, l, c.pics.all.length));
    let out;
    if (s.look === "cinema") {
      const h = s.hue || s.brandHue, cold = Array.isArray(h) ? h[0] > 165 && h[0] < 255 : /blue|teal/.test(h || "");
      c.theme = s.mode === "light" ? "ivory" : s.mode === "dark" ? cold ? "ocean" : "noir" : cold && c.theme === "noir" ? "ocean" : c.theme;
      out = SST.build(c);
      out["index.html"] = cinemaPhotos(out["index.html"], c);
      if (h) {
        const t = LK.tokens(h, c.theme === "ivory" ? "light" : "dark");
        out["style.css"] += `
/* the colour chosen for this site */
html[data-theme="${c.theme}"]{--accent:${t.accent};--accent2:${t.accent};--a1:${t.solid};--a2:${t.solid};--a3:${t.accent}}
`;
      }
    } else out = LK.page(c, s.look, s.hue || s.brandHue || hues(a)[0], s.mode, s.style);
    out["index.html"] = out["index.html"].replace(/\s*<p class="(?:lead|big display)">\s*<\/p>/g, "");
    s.h = hash(out["index.html"]);
    s.hc = hash(out["style.css"]);
    if (s.extras.length) out["index.html"] = out["index.html"].replace('<section id="contact"', () => s.extras.map((e) => dress(e, s.look, c)).join("\n") + '\n<section id="contact"');
    Object.assign(F, out);
    if (a.appStore) delete a.appStore.kcDayNight;
    if (!s.seen.includes(s.look)) s.seen.push(s.look);
    return c;
  }
  function cinemaPhotos(h, c) {
    const bg = (p) => `style="background-image:url('${p}')"`, P = c.pics;
    if (P.hero) h = h.replace('<section class="hero">', () => `<section class="hero has-img">
    <img class="hero-img" src="${P.hero}" alt="">`);
    let i = 0;
    h = h.replace(/<div class="ph prod-ph" role="img"/g, (m) => {
      const o = c.offers[i++];
      return o && o.pic ? `<div class="ph prod-ph" ${bg(o.pic)} role="img"` : m;
    });
    if (P.story) h = h.replace('<figure class="media reveal"><div class="ph" role="img"', () => `<figure class="media reveal"><div class="ph" ${bg(P.story)} role="img"`);
    const shown = c.layout === "shop" ? [] : c.offers.map((o) => o.pic), g = uniq([...shown, ...P.gallery]);
    if (P.hero && g.length) h = SST.place(P.story ? h : h.replace('<figure class="media reveal"><div class="ph" role="img"', '<figure class="media reveal"><div class="ph" data-x role="img"'), g).html.replace(" data-x", "");
    if (P.logo) h = h.replace('<a class="brand" href="#top">', () => `<a class="brand" href="#top" style="display:flex;align-items:center;gap:10px"><img src="${P.logo}" alt="" style="height:42px;width:auto;max-width:110px;object-fit:contain">`);
    return h;
  }
  const KINDS = [
    [/sweet|mithai|halwai|jewel|wedding|bridal|sar(ee|i)\b|ethnic|punjabi|indian|royal|perfume|\btea\b|spice|temple|restaurant|dhaba|मिठाई|ਮਿਠਾਈ|مٹھائی|حلويات|مطعم/i, ["heritage", "mosaic", "market", "craft", "archive", "journal", "cinema", "riot", "pulse", "pixel"], ["burgundy", "green", "saffron", "purple"]],
    [/gym|fitness|box(ing)?\b|barber|garage|repair|mechanic|tattoo|sport|\bcars?\b|bike|event|music|\bdj\b|club|security|plumb|electric|construct|removal|cleaning/i, ["pulse", "market", "riot", "pixel", "cinema", "journal", "archive", "mosaic", "craft", "heritage"], ["red", "black", "blue", "orange"]],
    [/clinic|dent|doctor|law|solicitor|account|consult|architect|interior|photograph|portfolio|design|writer|coach|tutor|school|salon|\bspa\b|beauty|yoga|skin|estate|propert|therap/i, ["journal", "mosaic", "archive", "market", "craft", "cinema", "heritage", "pixel", "riot", "pulse"], ["teal", "burgundy", "blue", "green"]],
    [/caf[eé]|coffee|baker|shop|store|food|pizza|burger|grocer|toy|\bpet|flower|florist|juice|cloth|fashion|boutique/i, ["market", "mosaic", "craft", "heritage", "archive", "journal", "riot", "pixel", "cinema", "pulse"], ["magenta", "orange", "green", "blue"]]
  ];
  const group = (a) => {
    const k = String(a.site && a.site.c && a.site.c.kind || ""), t = k + " " + String(a.site && (a.site.own || a.site.said) || "").slice(0, 400);
    return KINDS.find((g) => g[0].test(k)) || KINDS.find((g) => g[0].test(t)) || [0, ["journal", "market", "archive", "pixel", "craft", "riot", "pulse", "cinema", "mosaic", "heritage"], ["blue", "orange", "green", "purple"]];
  };
  const order = (a) => group(a)[1], hues = (a) => group(a)[2];
  function photoCount(a) {
    const P = a.site.pics, F = a.files;
    return uniq([P.hero, P.story, ...P.gallery, ...Object.values(P.offers)]).filter((p) => F[p] != null).length;
  }
  const allowed = (a, l, n) => l !== "mosaic" || (n == null ? photoCount(a) : n) >= 3;
  function firstLook(a) {
    const L = order(a).filter((l) => allowed(a, l));
    return L[hash(a.site.c.brand || a.site.said) % 2] || L[0];
  }
  function nextLook(a) {
    const s = a.site, L = order(a).filter((l) => allowed(a, l) && l !== s.look);
    return L.find((l) => !s.seen.includes(l)) || (s.seen = [s.look], L[0]);
  }
  const others = (a) => a.site ? order(a).filter((l) => allowed(a, l) && l !== a.site.look) : [];
  async function get(body, signal) {
    const r = await fetch(window.KC_CONFIG.accountsUrl + "/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, session: window.kcAccount && kcAccount.pass ? kcAccount.pass() : void 0 }), signal });
    return r.json();
  }
  const PAGES = [/menu|products?|shop|collection|services?|treatments?|prices?|catalog|courses?|classes/i, /contact|reach us/i, /outlets?|locations?|branch|presence|find us|visit|stores/i];
  async function readSite(u, signal) {
    let main;
    try {
      main = await get({ url: u }, signal);
    } catch (e) {
      if (signal.aborted) throw e;
      main = null;
    }
    if (!main || !main.ok || !main.text) return { url: u, error: main && main.error || T("the page did not answer") };
    const same = (main.links || []).filter((l) => l.same && !/\.(pdf|jpe?g|png|webp|zip|docx?)(\?|$)/i.test(l.href) && l.href.replace(/\/$/, "") !== main.url.replace(/\/$/, "")), more = uniq(PAGES.map((re) => (same.find((l) => re.test(l.text + " " + l.href.replace(/^https?:\/\/[^/]+/, ""))) || {}).href));
    const rest = (await Promise.all(more.map((h) => get({ url: h }, signal).catch(() => null)))).filter((p) => p && p.ok && p.text);
    if (signal.aborted) throw new Error("stopped");
    const all = [main, ...rest], photos = [], seen = {};
    all.forEach((p) => (p.photos || []).forEach((x) => {
      if (!seen[x.src]) {
        seen[x.src] = 1;
        photos.push(x);
      }
    }));
    const text = all.map((p) => p.text).join("\n"), con = (k) => all.map((p) => p.contact && p.contact[k]).find(Boolean) || "";
    const links = all.reduce((l, p) => l.concat(p.links || []), []), ord = links.find((l) => /^(order|book|buy|reserve|shop)\b/i.test(l.text) && /^https:/.test(l.href) && l.href !== main.url && !SOCIAL.test(hostOf(l.href)));
    return {
      url: main.url || u,
      host: hostOf(main.url || u),
      title: main.title || "",
      description: main.description || "",
      text,
      pages: all,
      photos,
      share: main.share || "",
      logo: main.logo || "",
      colour: main.colour || "",
      order: ord && !ord.same ? ord : null,
      contact: { phone: con("phone"), whatsapp: con("whatsapp"), email: con("email") || ((/[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(text) || [])[0] || "") }
    };
  }
  function tidy(t, max, seen, skip) {
    const out = [];
    for (let l of String(t || "").split("\n")) {
      l = l.trim();
      const k = low(l);
      if (!l || seen[k] || skip.has(k) || /^(skip to|download|follow us|copyright|©|all rights|privacy|terms|cookie|read more|learn more|more info|get directions|view all)/i.test(l)) continue;
      seen[k] = 1;
      const p = out.length - 1;
      if (p >= 0 && /^[a-z,.;]/.test(l) && !/[.!?:]$/.test(out[p])) out[p] += " " + l;
      else out.push(l);
    }
    let s = "", i = 0;
    while (i < out.length && s.length + out[i].length < max) s += out[i++] + "\n";
    return s;
  }
  const GENERIC = /^(image|img|photo|pic|picture|banner|slide|slider|hero|bg|background|gallery|about|home|cover|untitled|screenshot|dsc|whatsapp|main|new|og|thumb|section|product|item|card|user|team|logo|icon|download|app)\b|\d{4,}|\b(about|logo|image|banner)$/i;
  function label(p) {
    const file = decodeURIComponent(p.src.split("?")[0].split("/").pop() || "").replace(/\.\w+$/, "").replace(/[-_+]+/g, " ").replace(/\s*\d+$/, "").trim(), alt = String(p.alt || "").trim();
    return alt && count(alt) <= 6 && !GENERIC.test(alt) ? alt : file && !GENERIC.test(file) && count(file) <= 6 ? file : "";
  }
  function nameOf(p) {
    const parts = String(p.title || "").split(/\s[-|–—·:]\s|\s?\|\s?/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean), flat = (x) => low(x).replace(/[^a-z0-9]/g, ""), h = flat(p.host.split(".")[0]);
    return (parts.find((x) => flat(x) && (flat(x) === h || h.includes(flat(x)) && flat(x).length > 3 || flat(x).includes(h) && flat(x).length < h.length + 8)) || parts.find((x) => !/^(home|welcome|index)$/i.test(x)) || "").slice(0, 60);
  }
  function pageBrief(p, room) {
    const seen = {}, skip = new Set(p.pages.reduce((l, x) => l.concat((x.links || []).map((k) => low(k.text))), []).filter((x) => x && count(x) <= 4)), kinds = ["MAIN PAGE", "OTHER PAGE", "OTHER PAGE", "OTHER PAGE"], names = uniq(p.photos.map(label)).slice(0, 18).join(", ");
    const head = `

PAGE READ FROM ${p.url}
Title: ${p.title}
Description: ${p.description}
${names ? "Names on its photos: " + names + "\n" : ""}`, left = Math.max(900, room - head.length), n = p.pages.length;
    return head + p.pages.map((x, i) => kinds[i] + ":\n" + tidy(x.text, n === 1 ? left : i ? left * 0.5 / (n - 1) : left * 0.5, seen, skip)).join("\n");
  }
  const load = (src) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
  function inspect(img) {
    const W = 40, H = 40, cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    g.drawImage(img, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    let lum = 0, sat = 0, clear = 0, n = 0;
    const bins = new Array(24).fill(0), sats = new Array(24).fill(0);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) {
        clear++;
        continue;
      }
      const r = d[i] / 255, g2 = d[i + 1] / 255, b = d[i + 2] / 255, x = Math.max(r, g2, b), m = Math.min(r, g2, b), c = x - m, l = (x + m) / 2, s = c ? c / (1 - Math.abs(2 * l - 1)) : 0;
      n++;
      lum += 0.2126 * r + 0.7152 * g2 + 0.0722 * b;
      sat += s * Math.min(1, c * 2);
      if (c > 0.18 && l > 0.12 && l < 0.88) {
        let h = x === r ? ((g2 - b) / c + 6) % 6 : x === g2 ? (b - r) / c + 2 : (r - g2) / c + 4;
        const k2 = Math.floor(h * 4) % 24;
        bins[k2] += c;
        sats[k2] += s * c;
      }
    }
    let k = 0;
    bins.forEach((v, i) => {
      if (v > bins[k]) k = i;
    });
    const gold = (i) => i >= 2 && i <= 5;
    if (gold(k)) {
      let j = -1;
      bins.forEach((v, i) => {
        if (!gold(i) && v > bins[k] * 0.2 && (j < 0 || v > bins[j])) j = i;
      });
      if (j >= 0) k = j;
    }
    const total = bins.reduce((x, y) => x + y, 0);
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height, clear: clear / (W * H), lum: n ? lum / n : 1, sat: n ? sat / n : 0, hue: total > n * 0.03 && bins[k] ? [k * 15 + 7, Math.round(Math.max(38, Math.min(74, 100 * sats[k] / bins[k])))] : null };
  }
  function squeeze(img, max, alpha) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, sc = Math.min(1, max / Math.max(w, h)), cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(w * sc));
    cv.height = Math.max(1, Math.round(h * sc));
    const g = cv.getContext("2d");
    if (!alpha) {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, cv.width, cv.height);
    }
    g.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL(alpha ? "image/png" : "image/jpeg", 0.8);
  }
  async function fetchPhoto(p, signal) {
    try {
      const j = await get({ photo: p.src }, signal);
      if (!j || !j.ok || !isPhoto(j.image)) return null;
      const img = await load(j.image);
      return Object.assign({ p, img, label: label(p) }, inspect(img));
    } catch (_) {
      return null;
    }
  }
  async function pool(list, n, fn) {
    const out = [];
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => {
      while (i < list.length) {
        const k = i++;
        out[k] = await fn(list[k]);
      }
    }));
    return out.filter(Boolean);
  }
  function gather(p, signal) {
    if (!p || !(p.photos || []).length && !p.share) return Promise.resolve({ list: [], logo: null });
    const list = p.photos.slice(), named2 = list.filter(label), rest = list.filter((x) => !label(x)), pick = uniq([...named2.slice(0, 13), ...rest.slice(0, 4), ...named2.slice(13)]).slice(0, 16);
    if (p.share && !pick.some((x) => x.src === p.share)) pick.unshift({ src: p.share, alt: "", share: true });
    return Promise.all([pool(pick, 5, (x) => fetchPhoto(x, signal)), p.logo ? fetchPhoto({ src: p.logo, alt: "logo" }, signal) : null]).then(([l, logo]) => ({ list: l, logo }));
  }
  const words = (t) => key(t).split(" ").filter((w) => w.length > 2);
  function fit(title, lab) {
    const a = words(title), b = words(lab);
    if (!a.length || !b.length) return 0;
    const hit = a.filter((w) => b.some((x) => x === w || x.startsWith(w) || w.startsWith(x))).length;
    return hit ? hit / a.length * 0.6 + hit / b.length * 0.4 : 0;
  }
  const beauty = (x) => x.sat * 0.5 + (1 - Math.abs(x.lum - 0.55) * 1.6) + (x.w > x.h ? 0.15 : 0) + (x.w >= 900 ? 0.15 : x.w < 500 ? -0.5 : 0) - (x.clear > 0.02 ? 3 : 0);
  function assign(a, c, got) {
    const s = a.site, F = a.files, P = blankPics(), used = /* @__PURE__ */ new Set();
    let left = got.list.slice();
    const keep = (x, max) => {
      if (x.path) return x.path;
      let i = 1;
      while (F["photos/kc-" + i + ".jpg"] != null) i++;
      const p = "photos/kc-" + i + ".jpg";
      F[p] = squeeze(x.img, max || 1100);
      x.path = p;
      if (x.lum < 0.34) P.dim.push(p);
      return p;
    };
    const pairs = [];
    SST.clean(c, s.said, s.own).offers.forEach((o) => left.forEach((x) => {
      const f = x.clear > 0.02 ? 0 : fit(o.title, x.label);
      if (f >= 0.5) pairs.push([f, o, x]);
    }));
    pairs.sort((x, y) => y[0] - x[0]);
    pairs.forEach(([, o, x]) => {
      const k = key(o.title);
      if (P.offers[k] || used.has(x)) return;
      used.add(x);
      P.offers[k] = keep(x, 800);
    });
    left = left.filter((x) => !used.has(x) && x.clear <= 0.02 && x.w >= 380).sort((x, y) => beauty(y) - beauty(x));
    const hero = left.find((x) => x.w >= 560) || left[0];
    if (hero) {
      P.hero = keep(hero, 1500);
      left = left.filter((x) => x !== hero);
    }
    const about = left.find((x) => /about|story|founder|owner|team|shop|store/i.test(x.p.src + x.p.alt)) || left.find((x) => x.lum > 0.3);
    if (about) {
      P.story = keep(about);
      left = left.filter((x) => x !== about);
    }
    P.gallery = left.slice(0, 6).map((x) => keep(x));
    if (P.gallery.length === 5) P.gallery.pop();
    if (got.logo && got.logo.w >= 40) {
      F["photos/logo.png"] = squeeze(got.logo.img, 360, true);
      P.logo = "photos/logo.png";
    }
    return P;
  }
  function addPhotos(a, paths, names) {
    const s = a.site;
    if (!s) return null;
    const P = s.pics, F = a.files;
    snapshot(a);
    const ai = (p) => P.ai.includes(p) || !p || F[p] == null, offers = SST.clean(s.c, s.said, s.own).offers;
    paths.forEach((p, i) => {
      const n = String(names && names[i] || "").replace(/\.\w+$/, "").replace(/[-_]+/g, " ");
      if (/\blogo\b/i.test(n) && !P.logo) {
        P.logo = p;
        return;
      }
      const o = offers.map((x) => [fit(x.title, n), x]).sort((x, y) => y[0] - x[0])[0];
      if (o && o[0] >= 0.5) {
        P.offers[key(o[1].title)] = p;
        return;
      }
      if (ai(P.hero)) P.hero = p;
      else if (ai(P.story) && !s.hide.story) P.story = p;
      else {
        P.gallery = P.gallery.filter((x) => !P.ai.includes(x));
        P.gallery.push(p);
      }
    });
    render(a);
    return { hero: 1 };
  }
  const EMPTY = /* @__PURE__ */ new Set(["kind", "brand", "whatsapp", "phone", "email", "address", "hours", "since", "order"]);
  async function write(a, system, user, x, max, noWait, read) {
    const signal = x.signal, opts = { vision: false, search: false, noAuto: true, noWait: !!noWait, timeout: 12e4, maxTokens: max }, wait = (t) => {
      if (/^_.*_$/.test(t || "")) x.say(t.slice(1, -1));
    };
    if (a.model) opts.pin = a.model;
    if (read) opts.whole = true;
    let err = null;
    for (let i = 0; i < 2 && !signal.aborted; i++) {
      try {
        const r = await routeChat([{ role: "system", content: system }, { role: "user", content: user }], opts, wait, signal), o = (read || SST.json)(r.text);
        if (o) return { o, model: r.meta && r.meta.model };
      } catch (e) {
        if (signal.aborted) throw e;
        err = e;
        break;
      }
    }
    return { err };
  }
  async function build(a, job, x) {
    const old = a.site || (SST.isMotion(a.files) ? adopt(a) : null), had = a.files["index.html"] != null;
    let page = null, failed = "";
    const urls = (job.urls || []).slice(0, 2);
    if (urls.length && blocked()) failed = T("Reading web pages is off in private and local-only mode.");
    else for (const u of urls) {
      x.say(T("Reading {1}\u2026", hostOf(u)));
      const p = await readSite(u, x.signal);
      if (!p.error) {
        page = p;
        break;
      }
      failed = T("I couldn't open {1}: {2}", hostOf(u), p.error);
    }
    if (!page && failed && (had || count(job.request) < 8)) return { say: failed + "\n\n" + (had ? T("Your website is unchanged.") : "") + " " + T("Copy the words from your page and paste them here, and I'll build the website from them."), changed: false };
    const request = String(job.request).slice(0, page ? 900 : 3400), s = fresh(), user = request + (page ? pageBrief(page, 3800 - request.length) : "");
    s.said = [request, job.again ? said(a) : "", page ? [page.title, page.description, page.text, page.contact.phone, page.contact.whatsapp, page.contact.email, page.photos.map(label).join(", ")].join("\n") : ""].join("\n");
    s.own = page ? request + " " + page.title + " " + page.description : request;
    const pics = page ? gather(page, x.signal) : null;
    if (pics) pics.catch(() => {
    });
    x.say(T("Writing your website\u2026 this usually takes under a minute."));
    const r = await write(a, SST.ask, user, x, 2600, !!page);
    let c = r.o && (r.o.headline || r.o.brand || r.o.offers) ? r.o : null;
    const rev = SST.review(c ? { kind: c.kind, brand: c.brand, offers: (c.offers || []).map((o) => o && o.title) } : null, user);
    if (!c) {
      c = SST.fallback(rev, user);
      if (page) {
        c.lead = page.description;
        c.headline = (page.title.split(/\s\|\s|\s[-–—]\s/).find((t) => low(t) !== low(nameOf(page)) && count(t) > 2) || nameOf(page)).slice(0, 90);
        c.offers = uniq(page.photos.map(label)).filter((n) => words(n).every((w) => low(page.text).includes(w))).slice(0, 8).map((n) => ({ title: n, text: "", price: "" }));
      }
      if (!page && !rev.brand && !c.offers.length) {
        if (r.err) throw Object.assign(new Error(T("KC couldn't reach a model to write the site just now. Send the request again in a minute.")), { trail: r.err.trail });
        return { say: T("I couldn't build the website from this request. Send the business name, what you sell and how customers reach you, and I'll build it right away."), changed: false };
      }
    }
    if (page) {
      const nm = nameOf(page);
      if (nm && (!rev.brand || !low(page.text + page.title).includes(low(rev.brand)))) c.brand = nm;
      else c.brand = rev.brand;
      ["phone", "whatsapp", "email"].forEach((k) => {
        if (!c[k] && page.contact[k]) c[k] = page.contact[k];
      });
      if (page.order && !c.order) {
        c.order = page.order.href;
        c.orderText = page.order.text;
      }
    } else {
      c.brand = rev.brand || "";
      c.named = rev.offers;
    }
    let wrong = 0;
    if (r.o === c) {
      const L = SST.told(c);
      if (L.length) {
        x.say(T("Checking the result"));
        const t = await write(a, SST.truth, SST.toldText(L, user), x, 1100, true);
        if (t.o) wrong = SST.truthful(L, t.o, s.said);
        if (wrong && !page) SST.onlyNew(c);
      }
    }
    a.site = s;
    s.c = c;
    if (page) {
      s.url = page.url;
      s.urls = [...old && old.urls || [], page.url];
    }
    if (old) {
      s.hist = old.hist;
      s.seen = old.seen.slice();
      s.extras = added(a.files["index.html"]).map(plain);
    }
    let own = 0, colour = null;
    if (pics) {
      x.say(T("Bringing your own photos\u2026"));
      const got = await pics;
      s.pics = assign(a, c, got);
      own = uniq([s.pics.hero, s.pics.story, ...s.pics.gallery, ...Object.values(s.pics.offers)]).length;
      colour = got.logo && got.logo.hue;
      if (!colour && /^#[0-9a-f]{6}$/i.test(page.colour)) colour = hueOf(page.colour);
    }
    if (!own && old) {
      const u = old.pics, real = (l) => l.filter((p) => p && a.files[p] != null && !u.ai.includes(p));
      const mine = real([u.hero, u.story, ...u.gallery]);
      if (mine.length) {
        s.pics.hero = mine[0];
        s.pics.story = mine[1] || "";
        s.pics.gallery = mine.slice(2);
        own = mine.length;
      }
    }
    if (!own) {
      const loose = Object.keys(a.files).filter((k) => isPhoto(a.files[k]) && !/logo/.test(k));
      if (!old && loose.length) {
        s.pics.hero = loose[0];
        s.pics.story = loose[1] || "";
        s.pics.gallery = loose.slice(2, 8);
        own = loose.length;
      }
    }
    s.brandHue = colour || null;
    s.hue = job.hue || "";
    if (!s.hue && !colour) s.hue = hues(a)[hash(c.brand) % 2];
    if (old && a.files["index.html"] != null) {
      const now = a.site;
      a.site = old;
      snapshot(a);
      a.site = now;
      s.hist = old.hist;
    }
    s.look = job.look && allowed(a, job.look) ? job.look : old && old.look ? (s.seen = uniq([...s.seen, old.look]), s.look = old.look, nextLook(a)) : firstLook(a);
    let v = render(a), made = 0;
    const first = (a.msgs.find((m) => m.role === "user" && !m.tool) || {}).content || "";
    if (c.brand && (!a.title || a.title === a.kcTitle || a.title === first.replace(/\s+/g, " ").slice(0, 60))) a.title = a.kcTitle = String(c.brand).slice(0, 60);
    const ph = c.photos || {};
    a.sitePhotoIdeas = ph;
    if (!own && v.layout !== "portfolio" && !job.again) {
      const ideas = [ph.hero, v.layout === "shop" ? "" : ph.story || Array.isArray(ph.gallery) && ph.gallery[0]].filter((t) => typeof t === "string" && t.trim().length > 8);
      if (ideas.length && await kcImages()) {
        x.say(T("Your website is ready. Making photos for it\u2026"));
        x.draw();
        const g = await aiPhotos(a, ideas);
        made = g.paths.length;
        if (made) {
          s.pics.hero = g.paths[0];
          s.pics.story = g.paths[1] || "";
          s.pics.ai = g.paths.slice();
          v = render(a);
        }
      }
    }
    return { say: page ? fromPage(a, v, page, own) : fromWords(a, v, made, own, failed, wrong), changed: true, model: r.model || "", note: page ? "KC read " + uniq(page.pages.map((p) => p.url)).join(", ") + " and built the website from it." : "KC built the website from your request." + (made ? " KC's server made " + (made === 1 ? "1 photo" : made + " photos") + " for it." : "") };
  }
  function hueOf(hex) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const g = cv.getContext("2d");
    g.fillStyle = hex;
    g.fillRect(0, 0, 1, 1);
    return inspect(cv).hue;
  }
  const bullets = (l) => l.filter(Boolean).map((t) => "- " + t).join("\n");
  const cut = (l, n) => l.slice(0, n).join(", ") + (l.length > n ? "\u2026" : "");
  const designLine = (a) => T("Design: {1}. Tap another design or colour below: your words, prices and photos stay the same.", styleName(a.site));
  function fromPage(a, v, page, own) {
    const priced = v.offers.filter((o) => o.price).length;
    const on = bullets([T("Name: {1}", v.brand), v.offers.length && v.offerWord + ": " + cut(v.offers.map((o) => o.title), 8), v.places.length && v.U.places + ": " + cut(v.places.map((p) => p.name), 6), v.hours && T("Hours: {1}", v.hours), own && T("Your own photos: {1}", own), v.links.length && T("Buttons: {1}", v.links.map((l, i) => i ? l.text : v.main.text).join(", "))]);
    const miss = [!priced && v.offers.length && T("prices"), !v.wa && !v.tel && T("a phone or WhatsApp number"), !own && T("photos")].filter(Boolean);
    return T("I read {1} and built your website from it.", page.host) + "\n\n" + on + "\n\n" + (miss.length ? T("Not on your page, so I left it out: {1}. Send it and I'll add it.", miss.join(", ")) + "\n\n" : "") + designLine(a);
  }
  function fromWords(a, v, made, own, failed, wrong) {
    const place = !/portfolio|photograph|freelanc|personal|blog|online|consult|artist|design|develop|writer|coach|tutor|agency|event|wedding/i.test(v.kind + " " + a.site.own);
    const known = low(a.site.said).includes(low(v.brand)) && !!a.site.c.brand, miss = [!known && "The business name", !v.offers.length && "What you sell or offer", !v.links.length && "A phone, WhatsApp or email", place && !v.address && "Your address", place && !v.hours && "Opening hours"].filter(Boolean);
    const photo = own ? "" : made === 1 ? T("I added a photo made by AI to start. Swap in your own: tap + then Add photos.") : made ? T("I added {1} photos made by AI to start. Swap in your own: tap + then Add photos.", made) : T("Your photos: tap + then Add photos and I'll put them on the page");
    return (failed ? failed + "\n\n" : "") + T("Your website for {1} is ready. Tap Preview to see it on a phone and a laptop.", v.brand) + (miss.length || photo ? `

${T("To finish it, send me:")}
${bullets([...miss.map((m) => T(m)), photo])}` : "") + (wrong ? "\n\n" + T("The page says only what you told me. Is something homemade, family-run or special? Tell me and I'll add it.") : "") + "\n\n" + designLine(a);
  }
  function adopt(a) {
    const F = a.files, d = new DOMParser().parseFromString(F["index.html"] || "", "text/html"), tx = (q, r) => {
      const e = (r || d).querySelector(q);
      return e ? e.textContent.replace(/\s+/g, " ").trim() : "";
    }, s = fresh();
    const photo = (e) => {
      const m = e && /(photos\/[\w.-]+)/.exec(e.getAttribute("src") || e.getAttribute("style") || "");
      return m && F[m[1]] != null ? m[1] : "";
    }, ask2 = Object.keys(SST.LBL).map((l) => SST.labels(l).price).concat("Price on request");
    const wa = d.querySelector('a[href*="wa.me/"]'), tel = d.querySelector('a[href^="tel:"]'), mail = d.querySelector('a[href^="mailto:"]');
    const offers = [...d.querySelectorAll("#offer .card,#offer .mrow,#offer .prow,#offer .prod,#offer .irow")].map((e) => {
      const o = { title: tx("h3", e), text: tx("p", e), price: tx(".price", e) };
      if (ask2.includes(o.price)) o.price = "";
      const p = photo(e.querySelector(".prod-ph"));
      if (p) s.pics.offers[key(o.title)] = p;
      return o;
    });
    const ai = !said(a).match(/photo/i) && a.msgs.some((m) => m.tool && /server made \d+ photo/.test(m.content || ""));
    s.c = { brand: tx(".brand"), kind: "", eyebrow: tx(".hero .eyebrow"), headline: tx(".hero h1"), lead: tx(".hero .lead"), cta: tx(".hero .btn-solid"), offerTitle: tx("#offer .title"), offers, storyTitle: tx("#story .title"), story: [...d.querySelectorAll("#story p:not(.eyebrow)")].map((p) => p.textContent.trim()).join(" "), reasons: [...d.querySelectorAll("#story .ticks li")].map((e) => e.textContent.trim()), contactTitle: tx("#contact h2"), contactText: tx("#contact .lead"), whatsapp: wa ? wa.getAttribute("href").replace(/^.*wa\.me\//, "").replace(/\D.*$/, "") : "", phone: tel ? tel.getAttribute("href").slice(4) : "", email: mail ? mail.getAttribute("href").slice(7).split("?")[0] : "", theme: d.documentElement.getAttribute("data-theme") || "noir", lang: d.documentElement.lang || "en", photos: a.sitePhotoIdeas || {} };
    s.said = said(a) + "\n" + (d.body ? d.body.textContent : "") + "\n" + s.c.whatsapp + " " + s.c.phone + " " + s.c.email;
    s.own = said(a).slice(0, 600);
    s.pics.hero = photo(d.querySelector(".hero-img"));
    s.pics.story = photo(d.querySelector("#story .ph"));
    s.pics.gallery = [...d.querySelectorAll("#gallery .ph")].map(photo).filter(Boolean);
    if (ai) s.pics.ai = [s.pics.hero, s.pics.story].filter(Boolean);
    s.look = "cinema";
    s.seen = ["cinema"];
    s.extras = added(F["index.html"]).map(plain);
    s.h = hash(without(F["index.html"]));
    s.hc = hash(F["style.css"]);
    return s;
  }
  function paint(a, o) {
    const s = a.site;
    if (o.look === "pulse" && o.mode) o.mode = "";
    if (o.look) s.look = o.look;
    if (o.style !== void 0) s.style = o.style;
    else if (o.look) s.style = null;
    if (o.hue) s.hue = o.hue;
    if (o.mode !== void 0) s.mode = o.mode;
    if (s.look === "pulse" && o.mode) s.look = o.mode === "light" ? "market" : "cinema";
    return render(a);
  }
  async function redesign(a, job, x) {
    if (!a.site) a.site = adopt(a);
    const s = a.site, by = handEdited(a);
    snapshot(a);
    const hue = job.hue || "";
    if (job.like) {
      x.say(T("Reading {1}\u2026", hostOf(job.like)));
      const p = blocked() ? { error: 1 } : await readSite(job.like, x.signal);
      const c = !p.error && /^#[0-9a-f]{6}$/i.test(p.colour) && hueOf(p.colour);
      if (c) job.hueList = c;
    }
    const look = job.look && (job.look !== s.look || s.style) && allowed(a, job.look) ? job.look : nextLook(a);
    if (!hue && !s.brandHue && !job.hueList) {
      const L = hues(a);
      s.hue = L[(L.indexOf(s.hue) + 1) % L.length];
    }
    if (job.hueList) s.hue = job.hueList;
    paint(a, { look, hue, mode: job.mode || "" });
    return { changed: true, say: T("New design: {1}. Your words, prices and photos are the same.", styleName(s)) + (job.like ? " " + T("I can't copy another website's design, so this is KC's own in its colours.") : "") + (by ? "\n\n" + T('Changes made in the code itself are not part of the new design. Say "undo" to get them back.') : "") + "\n\n" + T('Tap another design or colour below, or say "undo" to go back.'), note: "New design: " + styleName(s) };
  }
  function preview(a, o, small) {
    const s = Object.assign({}, a.site, { hist: [] }), b = { id: "look-" + a.id, msgs: a.msgs, files: Object.assign({}, a.files, small || {}) };
    b.site = copy(s);
    b.site.extras = added(a.files["index.html"]).map(plain);
    paint(b, copy(o));
    return { html: (window.buildPageClean || window.buildPage)(b, "index.html"), look: b.site.look };
  }
  function wear(a, o) {
    if (!a.site) a.site = adopt(a);
    const by = handEdited(a);
    snapshot(a);
    paint(a, copy(o));
    return by;
  }
  function tone(a, job) {
    if (!a.site) a.site = adopt(a);
    snapshot(a);
    const was = a.site.look, css0 = a.files["style.css"], html0 = a.files["index.html"];
    paint(a, job.mode ? { hue: job.hue, mode: job.mode } : { hue: job.hue });
    const s = a.site;
    if (a.files["style.css"] === css0 && a.files["index.html"] === html0) {
      s.hist.pop();
      return { changed: false, say: T("The website already has these colours. Tap another design or colour below to see a different one.") };
    }
    return { changed: true, say: (s.look !== was ? T("New design: {1}. Your words, prices and photos are the same.", styleName(s)) : T("I changed the colours. Everything else is the same.")) + "\n\n" + T('Tap another design or colour below, or say "undo" to go back.'), note: "New colours" };
  }
  function undo(a) {
    const s = a.site, F = a.files;
    if (!s || !s.hist.length && !handEdited(a)) return { changed: false, say: T("There is no earlier version of the website to go back to.") };
    if (handEdited(a)) {
      s.extras = [];
      render(a);
      return { changed: true, say: T("I went back to the version before the last change."), note: "Went back one version" };
    }
    const h = s.hist.pop();
    ["c", "said", "look", "hue", "mode", "style", "pics", "hide", "extras", "url", "h", "hc"].forEach((k) => {
      s[k] = h[k];
    });
    F["index.html"] = h.html;
    if (h.css != null) F["style.css"] = h.css;
    if (h.js != null) F["app.js"] = h.js;
    SST.mend(F);
    return { changed: true, say: T("I went back to the version before the last change."), note: "Went back one version" };
  }
  const FIELDS = { brand: "Business name", eyebrow: "Small line on top", headline: "Headline", lead: "Introduction", cta: "Main button", offerTitle: "Section title", storyTitle: "Section title", story: "Our story", contactTitle: "Contact section", contactText: "Contact section", whatsapp: "WhatsApp", phone: "Phone", email: "Email", address: "Address", hours: "Opening hours", since: "Founding year", order: "Order link", orderText: "Order link" };
  const EDIT = `You keep a small business website up to date. KC draws the page itself; you only say what must change. Reply with ONLY one JSON object, no other text. Use one of these:
1. Words, prices, products, contacts, branches, photos or parts of the page:
{"do":"content","set":{"headline":"only the fields that change"},"items":[{"title":"name of the product now, or a new one","newTitle":"","text":"","price":""}],"removeItems":["name"],"reasons":["full new list, only if it changes"],"places":[{"name":"","address":"","hours":""}],"hide":["offers|story|reasons|gallery|places or the id of an added part"],"show":[],"photos":{"hero":"photos/kc-1.jpg","story":""}}
Leave out every part that does not change. Fields for "set": brand, eyebrow, headline, lead, cta, offerTitle, storyTitle, story, contactTitle, contactText, whatsapp, phone, email, address, hours, since (whatsapp: only digits, with the code of the country the business is in), order (a https link for the order button), orderText.
2. Another design or other colours: {"do":"design","look":"heritage|market|journal|mosaic|pulse|cinema|archive|pixel|craft|riot or empty for a new one","colour":"one colour name or empty","mode":"light|dark or empty"}. It may be sent together with 1 by adding "design":{...} to it.
3. A new part on the page that these fields cannot hold (questions and answers, a booking or contact form, a map, a timetable, a team, a countdown), or a change inside a part listed under "added": {"do":"section","section":"new, or the id of the added part"}
4. How existing parts look or move, spacing, or a second page: {"do":"code"}
5. Only when the message is a question and asks for no change: {"do":"talk","say":"the answer in one to three short sentences"}
Rules: do exactly what the last message asks and nothing else. Never answer with a plan, a list of styles or advice to use another website builder. Never make up prices, numbers, addresses, products or claims. If it asks to write or improve words, write them yourself from the facts below. For a translation send every text field, all items and places, plus "lang":"two-letter code". Write in the language of the website.`;
  function facts(a) {
    const s = a.site, v = SST.clean(s.c, s.said, s.own);
    return JSON.stringify({ brand: v.brand, eyebrow: v.eyebrow, headline: v.headline, lead: v.lead, cta: v.main.text, offerTitle: v.offerTitle, items: v.offers, storyTitle: v.storyTitle, story: v.story, reasons: v.reasons, contactTitle: v.contactTitle, contactText: v.contactText, whatsapp: v.wa, phone: v.phone, email: v.mail, address: v.address, hours: v.hours, order: v.order, places: v.places, hidden: Object.keys(s.hide).filter((k) => s.hide[k]), added: added(a.files["index.html"]).map((e) => ({ id: idOf(e), title: titleOf(e) })), photos: { hero: s.pics.hero, story: s.pics.story, gallery: s.pics.gallery, products: s.pics.offers }, design: { look: s.look, colour: s.hue } }).slice(0, 4600);
  }
  const dial = (v, t) => {
    const d = String(v || "").replace(/\D/g, ""), all = (String(t).match(/\+?\d[\d\s().-]{5,}\d/g) || []).map((x) => x.replace(/\D/g, "").replace(/^0+/, "")).filter((x) => x.length >= 7);
    return d.length >= 7 && d.length <= 15 && all.some((x) => d === x || d.endsWith(x) && d.length - x.length <= 3 || d === "0" + x);
  };
  const num = (v, t) => (String(v || "").match(/\d+(?:[.,]\d+)*/g) || []).every((n) => SST.hasNumber(t, n));
  function shape(o) {
    if (Array.isArray(o)) o = o.find((x) => x && typeof x === "object") || {};
    const r = Object.assign({}, o), s = Object.assign({}, r.set && typeof r.set === "object" && !Array.isArray(r.set) ? r.set : r.content && typeof r.content === "object" && !Array.isArray(r.content) ? r.content : {});
    ["items", "removeItems", "reasons", "places", "hide", "show", "photos", "design", "lang", "ui"].forEach((k) => {
      if (s[k] !== void 0) {
        if (r[k] === void 0) r[k] = s[k];
        delete s[k];
      }
    });
    ["offers", "products", "menu"].forEach((k) => {
      const v = Array.isArray(r[k]) ? r[k] : s[k];
      if (Array.isArray(v) && !r.items) r.items = v;
      delete r[k];
      delete s[k];
    });
    Object.keys(FIELDS).forEach((k) => {
      if ((typeof r[k] === "string" || typeof r[k] === "number") && s[k] === void 0) s[k] = r[k];
    });
    if (Array.isArray(r.items)) r.items = r.items.map((i) => typeof i === "string" ? { title: i } : i && !i.title && i.name ? Object.assign({ title: i.name }, i) : i);
    r.set = s;
    return r;
  }
  function patch(a, o, text) {
    const s = a.site, drop = [], F = a.files, was = SST.clean(s.c, s.said, s.own), c = copy(s.c), hide = copy(s.hide), pics = copy(s.pics), done = [], out = [];
    let t = s.said + "\n" + text, code = false;
    const good = (k, v) => {
      if (num(v, t) && SST.honest(v, t)) return true;
      out.push(k);
      return false;
    }, set = o.set && typeof o.set === "object" ? o.set : {};
    c.offers = was.offers.map((x) => ({ title: x.title, text: x.text, price: x.price }));
    c.reasons = was.reasons.slice();
    c.places = copy(was.places);
    Object.keys(set).forEach((k) => {
      let v = set[k];
      if (!FIELDS[k] || typeof v !== "string" && typeof v !== "number") return;
      v = String(v).trim();
      if (k === "brand" && v && !low(t).includes(low(v)) || k === "order" && v && !t.includes(hostOf(v))) {
        out.push(T(FIELDS[k]));
        return;
      }
      const tel = k === "whatsapp" || k === "phone";
      if (v && (tel ? !dial(v, t) && out.push(T(FIELDS[k])) : !good(T(FIELDS[k]), v))) return;
      if (tel && k === "whatsapp") v = v.replace(/\D/g, "");
      if (String(c[k] || "") === v) return;
      c[k] = v;
      done.push(T(FIELDS[k]) + (v && tel ? " " + (k === "whatsapp" ? "+" : "") + v : ""));
      if (v) t += "\n" + v;
      if (v && k === "whatsapp" && v.replace(/^0/, "").length <= 10) code = true;
    });
    (Array.isArray(o.items) ? o.items : []).forEach((i) => {
      if (!i || !i.title) return;
      const k = key(i.title), n = String(i.newTitle || "").trim();
      let x = c.offers.find((y) => key(y.title) === k) || c.offers.find((y) => fit(y.title, i.title) >= 0.8), isNew = !x;
      if (isNew) {
        x = { title: String(i.title).trim(), text: "", price: "" };
        if (!good(x.title, x.title)) return;
        c.offers.push(x);
        t += "\n" + x.title;
      }
      let hit = isNew;
      if (n && n !== x.title && good(n, n)) {
        const p2 = pics.offers[key(x.title)];
        if (p2) {
          pics.offers[key(n)] = p2;
          delete pics.offers[key(x.title)];
        }
        x.title = n;
        t += "\n" + n;
        hit = true;
      }
      if (typeof i.text === "string" && i.text.trim() && i.text.trim() !== x.text && good(x.title, i.text)) {
        x.text = i.text.trim();
        hit = true;
      }
      const p = i.price == null || !String(i.price).trim() ? "" : SST.asWritten(String(i.price).trim(), text);
      if (p && p !== x.price) {
        if (/\d/.test(p) && num(p, t)) {
          x.price = p;
          t += "\n" + x.title + " " + p;
          hit = true;
        } else out.push(x.title + " " + p);
      }
      if (hit) done.push(x.title + (x.price ? " " + x.price : ""));
    });
    (Array.isArray(o.removeItems) ? o.removeItems : []).forEach((n) => {
      const i = c.offers.findIndex((y) => key(y.title) === key(n));
      if (i >= 0) {
        done.push(T("removed {1}", c.offers[i].title));
        c.offers.splice(i, 1);
      }
    });
    if (Array.isArray(o.reasons)) {
      const l = o.reasons.map(String).filter((r) => r.trim() && good(r, r));
      if (l.length && l.join() !== c.reasons.join()) {
        c.reasons = l;
        t += "\n" + l.join("\n");
        done.push(T("Our story"));
      }
    }
    if (Array.isArray(o.places)) {
      const l = o.places.filter((p) => p && (p.name || p.address) && good(p.name || p.address, [p.name, p.address, p.hours].join(" ")));
      if (l.length && JSON.stringify(l) !== JSON.stringify(c.places)) {
        c.places = l;
        t += "\n" + l.map((p) => [p.name, p.address, p.hours].join(" ")).join("\n");
        done.push(was.U.places);
      }
    }
    const PART = { offers: "Products and services", story: "Our story", reasons: "Reasons", gallery: "Photos", places: "Branches" };
    [["hide", true], ["show", false]].forEach(([k, on]) => (Array.isArray(o[k]) ? o[k] : []).forEach((p) => {
      const e = on && added(F["index.html"]).find((z) => idOf(z) === p);
      if (e) {
        drop.push(p);
        done.push(T("removed {1}", titleOf(e)));
      } else if (PART[p] && !!hide[p] !== on) {
        hide[p] = on;
        done.push(on ? T("removed {1}", T(PART[p])) : T(PART[p]));
      }
    }));
    if (o.photos && typeof o.photos === "object") ["hero", "story"].forEach((k) => {
      const p = o.photos[k];
      if (typeof p === "string" && p && F[p] != null && isPhoto(F[p]) && pics[k] !== p) {
        const was2 = pics[k];
        pics[k] = p;
        pics.gallery = pics.gallery.filter((g) => g !== p);
        if (was2) pics.gallery.push(was2);
        done.push(T("Photos"));
      }
    });
    if (/^[a-z]{2}$/.test(o.lang || "") && o.lang !== was.lang) {
      c.lang = c.forceLang = o.lang;
      if (o.ui) c.ui = o.ui;
    }
    if (done.length) {
      snapshot(a);
      s.c = c;
      s.said = t;
      s.hide = hide;
      s.pics = pics;
      s.extras = s.extras.filter((e) => !drop.includes(idOf(e)));
    }
    return { done: uniq(done), out: uniq(out), code };
  }
  async function edit(a, job, x) {
    if (!a.site) a.site = adopt(a);
    const s = a.site;
    x.say(T("Making the change\u2026"));
    const talk = a.msgs.filter((m) => !m.tool && m.content).slice(-6, -2).map((m) => (m.role === "user" ? "Person: " : "KC: ") + String(m.content).replace(/\s+/g, " ").slice(0, 300)).join("\n");
    const r = await write(a, EDIT + "\n\nTHE WEBSITE NOW:\n" + facts(a), (talk ? "Earlier in this chat:\n" + talk + "\n\n" : "") + "THE LAST MESSAGE:\n" + x.text.slice(0, 2600), x, 1800);
    if (r.err) throw r.err;
    if (!r.o) return NEW_PART.test(x.text) ? section(a, {}, x) : { next: "code" };
    const o = shape(r.o);
    if (o.do === "section" || o.do === "code" && NEW_PART.test(x.text)) return section(a, o, x);
    const d = o.do === "design" ? o : o.design && typeof o.design === "object" ? o.design : job.design ? {} : null;
    if (o.do === "talk" && typeof o.say === "string" && o.say.trim() && !d) return { changed: false, say: o.say.trim().slice(0, 700), model: r.model, chat: true };
    const p = patch(a, o, x.text);
    if (!p.done.length && !d && !p.out.length && NEW_PART.test(x.text)) return section(a, o, x);
    if (!p.done.length && !d) return p.out.length ? { changed: false, say: T("I did not change {1}, because that number or claim is not in what you told me. Send the exact words and I'll add them.", p.out.join(", ")), model: r.model } : { next: "code" };
    if (d) {
      if (!p.done.length) snapshot(a);
      const hue = colourIn(String(d.colour || "")), look = NAME[d.look] && allowed(a, d.look) && d.look !== s.look ? d.look : hue || d.mode ? "" : nextLook(a);
      paint(a, Object.assign({ look, hue }, /^(light|dark)$/.test(d.mode || "") ? { mode: d.mode } : look ? { mode: "" } : {}));
    } else render(a);
    if (s.waits) {
      const v = SST.clean(s.c, s.said, s.own);
      if (v.wa || v.mail || v.tel) {
        const t = s.waits;
        delete s.waits;
        const f = await section(a, {}, Object.assign({}, x, { text: t }));
        if (f.changed) return Object.assign(f, { say: T("Done. I changed: {1}.", p.done.slice(0, 10).join(", ")) + "\n\n" + f.say });
      }
    }
    return { changed: true, model: r.model, say: (p.done.length ? T("Done. I changed: {1}.", p.done.slice(0, 10).join(", ")) : "") + (d ? (p.done.length ? " " : "") + T("New design: {1}. Your words, prices and photos are the same.", styleName(s)).replace(/\..*$/, p.done.length ? "." : "$&") : "") + (p.out.length ? "\n\n" + T("I did not change {1}, because that number or claim is not in what you told me. Send the exact words and I'll add them.", p.out.join(", ")) : "") + (p.code ? "\n\n" + T("WhatsApp needs the country code, for example +44 or +91. Send the number with it so the button works everywhere.") : "") + "\n\n" + T('Say "undo" to go back.'), note: "Changed: " + p.done.slice(0, 10).join(", ") };
  }
  const NEW_PART = /\b(faqs?|questions?( and|,| &) answers?|q ?(&|and) ?a|form|map|booking|appointments?|reservations?|countdown|timetable|schedule|team|calculator|newsletter|new section|(add|make|create|put) (an? |the )?(\w+ ){0,3}section)\b|फ़?ॉर्म|नक्शा|ਫਾਰਮ|ਨਕਸ਼ਾ|فارم|نقشہ|formular|formulaire|mapa|carte|karte|نموذج|خريطة|форм|карт|表单|地图|フォーム|地図/i;
  const SECTION = `You write ONE part of an existing small business website. Reply with only its HTML, no explanation and no Markdown: it starts with <section id="short-id" class="sec"> and ends with </section>.
Inside: <div class="wrap"><h2 class="display">Title</h2> and the content </div>. Put all CSS it needs in one <style> at the start of the section and begin every rule with #short-id. Use the page's colours only: var(--bg) page, var(--bg2) panels, var(--ink) text, var(--mute) quiet text, var(--line) lines, var(--accent) accent. Buttons: class="btn". It must fit a phone 360px wide and a computer; text 16px or more; fields and buttons 48px high or more, fields width 100%.
Questions and answers: <details><summary>Question</summary><p>Answer</p></details>, with 44px free on the right of a question if a sign stands there. A form: a plain <form> with a <label> around each field, a name on each field, required where needed, and one <button class="btn">; KC sends it, so write no action and no JavaScript for it. A map: <iframe src="https://www.google.com/maps?q=ADDRESS&output=embed" loading="lazy" title="Map"></iframe> with an address from the facts. No pictures, fonts or scripts from the internet. JavaScript only if the request cannot work without it (a countdown, a calculator): one <script> inside the section.
Use only the facts below. Never make up prices, numbers, delivery, opening days, names, reviews or promises. When a fact is missing, leave that question or line out. Write in the language of the website.`;
  function tidyPart(a, raw, text, old) {
    const m = /<section\b[\s\S]*<\/section>/i.exec(String(raw || ""));
    if (!m) return null;
    const d = new DOMParser().parseFromString(m[0], "text/html"), S2 = d.querySelector("section");
    if (!S2) return null;
    S2.querySelectorAll("link,object,embed,base,meta,title").forEach((e) => e.remove());
    S2.querySelectorAll("img,script[src],source,video,audio").forEach((e) => {
      const u = e.getAttribute("src") || e.getAttribute("srcset") || "";
      if (!/^photos\//.test(u) || a.files[u] == null) e.remove();
    });
    S2.querySelectorAll("iframe").forEach((e) => {
      if (!/^https:\/\/(www\.google\.com\/maps|maps\.google\.com|www\.youtube(-nocookie)?\.com\/embed)/.test(e.getAttribute("src") || "")) e.remove();
      else if (!/max-width/.test(e.getAttribute("style") || "")) e.setAttribute("style", "width:100%;max-width:100%;min-height:340px;border:0;border-radius:12px");
    });
    S2.querySelectorAll("*").forEach((e) => [...e.attributes].forEach((t) => {
      if (/^on/i.test(t.name) || /^\s*javascript:/i.test(t.value)) e.removeAttribute(t.name);
    }));
    S2.querySelectorAll("form").forEach((f) => {
      ["action", "method", "target"].forEach((k) => f.removeAttribute(k));
      if (!f.querySelector("button,input[type=submit]")) {
        const b = d.createElement("button");
        b.className = "btn";
        b.textContent = T("Send");
        f.appendChild(b);
      }
    });
    const known = [a.site.said, text, a.files["index.html"].replace(/<(style|script)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ")].join("\n"), wrong = (e) => {
      const t = e.textContent;
      return !num(t, known) || !SST.honest(t, known);
    };
    S2.querySelectorAll("details").forEach((e) => {
      if (wrong(e)) e.remove();
    });
    S2.querySelectorAll("p,li,td,dd").forEach((e) => {
      if (!e.closest("form") && wrong(e)) e.remove();
    });
    const st = S2.querySelector("style"), was = S2.getAttribute("id") || "", taken = added(a.files["index.html"]).map(idOf);
    let id = old ? idOf(old) : key(was || titleOf(S2.outerHTML)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "more";
    if (!old) {
      if (IDS.test(id)) id += "-more";
      let i = 2;
      const b = id;
      while (taken.includes(id)) id = b + "-" + i++;
    }
    if (was && was !== id) S2.querySelectorAll("style,script").forEach((e) => {
      e.textContent = e.textContent.split("#" + was).join("#" + id).split('"' + was + '"').join('"' + id + '"');
    });
    S2.setAttribute("id", id);
    S2.setAttribute("class", "sec");
    S2.removeAttribute("style");
    const h = S2.querySelector("h2");
    if (h) h.setAttribute("class", "display");
    if (st && /(^|\})\s*(body|html|\*|section|:root|\.sec|\.btn|h[1-6]|p|a)\s*[,{]/.test(st.textContent)) st.textContent = st.textContent.replace(/(^|\})(\s*)(body|html|\*|section|:root|\.sec|\.btn|h[1-6]|p|a)(\s*[,{])/g, (q, c, w, sel, z) => c + w + (/^(body|html|section|:root|\.sec)$/.test(sel) ? "#" + id : "#" + id + " " + sel) + z);
    if (S2.textContent.replace(/\s+/g, " ").trim().length < 20 && !S2.querySelector("form,iframe")) return null;
    let out = S2.outerHTML.replace(/<section\b/g, (q, i) => i ? "<div" : q);
    out = out.slice(0, -10).replace(/<\/section>/g, "</div>") + "</section>";
    return out;
  }
  async function section(a, o, x) {
    const s = a.site, now = added(a.files["index.html"]).map(plain), old = now.find((e) => idOf(e) === o.section) || null, v = SST.clean(s.c, s.said, s.own);
    if (!old && /\b(form|booking|appointments?|reservations?|newsletter)\b|फ़?ॉर्म|ਫਾਰਮ|فارم|formular|نموذج|форм|表单|フォーム/i.test(x.text) && !v.wa && !v.mail && !v.tel) {
      s.waits = x.text;
      return { changed: false, say: T("A form needs a place to send the answers. Send me your WhatsApp number or email and I'll add the form right away.") };
    }
    x.say(old ? T("Making the change\u2026") : T("Adding a new part to your website\u2026"));
    const r = await write(a, SECTION + "\n\nFACTS:\n" + facts(a), (old ? "THE PART AS IT IS NOW:\n" + old + "\n\n" : "") + "REQUEST:\n" + x.text.slice(0, 1500), x, 2600, false, (t) => tidyPart(a, t, x.text, old));
    if (r.err) throw r.err;
    if (!r.o) return { next: "code" };
    snapshot(a);
    s.extras = old ? s.extras.map((e) => idOf(e) === idOf(old) ? r.o : e) : s.extras.concat(r.o);
    render(a);
    if (/<script>/.test(r.o)) {
      const pc = await pageCheck(a);
      if (pc.errors && pc.errors.some((e) => !/failed to load/.test(e))) {
        undo(a);
        return { next: "code" };
      }
    }
    const form = /<form\b/.test(r.o), to = v.wa ? "WhatsApp +" + v.wa : v.mail || v.phone;
    return { changed: true, model: r.model, say: (old ? T("Done. I changed: {1}.", titleOf(r.o)) : T("I added a new part to your website: {1}.", titleOf(r.o))) + (form ? " " + T("What people fill in comes to you on {1}.", to) : "") + "\n\n" + T('Say "undo" to go back.'), note: (old ? "Changed: " : "Added: ") + titleOf(r.o) };
  }
  async function run(a, job, x) {
    if (job.kind === "preview") {
      const ok = window.kcBrowser && window.kcBrowser.open();
      return { changed: false, say: ok === false ? T("No page yet. Ask Code to build one.") : T("The preview is open."), quiet: true };
    }
    if (job.kind === "ready") return { changed: false, say: T("Your website is ready as you see it. Tell me what to change, for example a price, a photo or the headline, or tap Publish to put it online.") };
    if (job.kind === "gallery") {
      if (!a.site) a.site = adopt(a);
      setTimeout(() => window.kcStyles.open(), 60);
      return { changed: false, quiet: true, say: T('Here is your own website in every design. Tap one to see it large, then choose. Nothing changes before you tap "Use this design".') };
    }
    if (job.kind === "undo") return undo(a);
    if (job.kind === "tone") return tone(a, job);
    if (job.kind === "redesign") return redesign(a, job, x);
    if (job.kind === "edit") return edit(a, job, x);
    return build(a, job, x);
  }
  function codeBrief(a) {
    if (!a.site) return "";
    const h = a.files["index.html"] || "", at = (/<section id="contact"[^>]*>/.exec(h) || [""])[0];
    return `This website was designed by KC (design "${NAME[a.site.look]}"). To add something, insert one new section with <edit path="index.html">: <find>${at}</find> and <replace>YOUR SECTION then ${at}</replace>. A new section looks like <section id="faq" class="${a.site.look === "cinema" ? "section" : "sec"}"><div class="wrap"><h2 class="${a.site.look === "cinema" ? "title" : "display"}">Title</h2>\u2026</div></section>, with any CSS it needs in a <style> inside that section. Use the page's own colours: var(--bg), var(--bg2), var(--ink), var(--mute), var(--line), var(--accent), and class="btn" for buttons. Never rewrite index.html, style.css or app.js.`;
  }
  const css = document.createElement("style");
  css.textContent = `
.kcd{margin:2px 0 12px;display:grid;gap:10px;max-width:1100px}
.kcd-r{display:flex;align-items:center;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}.kcd-r::-webkit-scrollbar{display:none}
.kcd-r>b{font-size:14px;font-weight:600;flex:none;min-width:56px;color:var(--muted,inherit)}
.kcd button{font:inherit;color:var(--text);cursor:pointer;flex:none}
.kcd-l{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 13px 4px 6px;border:1px solid var(--line);border-radius:12px;background:var(--panel,transparent);font-size:14px}
.kcd-l i{width:34px;height:28px;border-radius:7px;flex:none;display:block;position:relative;overflow:hidden;background:var(--a);box-shadow:inset 0 0 0 1px rgba(128,128,128,.35)}
.kcd-l i::before{content:"";position:absolute;inset:auto auto 0 0;width:60%;height:62%;background:var(--b)}.kcd-l i::after{content:"";position:absolute;right:4px;top:5px;width:9px;height:9px;border-radius:50%;background:var(--c)}
.kcd-l[aria-pressed=true],.kcd-c[aria-pressed=true]{outline:2px solid var(--accent,#c8a15a);outline-offset:1px}
.kcd-c{width:40px;height:40px;border:0;background:none;border-radius:50%;padding:7px;display:block}.kcd-c i{display:block;width:26px;height:26px;border-radius:50%;background:var(--a);box-shadow:inset 0 0 0 1px rgba(128,128,128,.4)}`;
  document.head.appendChild(css);
  const DOTS = ["burgundy", "red", "orange", "gold", "green", "teal", "blue", "purple", "magenta", "black"], CAP = (s) => s.replace(/^./, (x) => x.toUpperCase());
  function chips() {
    const a = A(), log = document.getElementById("aLog"), old = log && log.querySelector(".kcd");
    if (old) old.remove();
    if (!log || !a.site || BUSY[a.id] || a.files["index.html"] == null || a.mode === "plan") return;
    const s = a.site, now = s.hue || s.brandHue, box = document.createElement("div");
    box.className = "kcd";
    const sw = (l) => {
      const t = LK.tokens(now || hues(a)[0], l === "cinema" || l === "heritage" ? "dark" : "light");
      const x = LK.LOOKS[l];
      if (x && x.colours) x.colours(t, now || hues(a)[0]);
      return x && x.colours ? [l === "pixel" ? t.solid : t.bg, l === "riot" ? "#fff" : t.bg2, l === "archive" ? t.accent : t.pop] : l === "pulse" ? [t.solid, "#fff", t.pop] : l === "market" ? [t.bg2, t.solid, t.pop] : l === "heritage" ? [t.bg, t.bg2, "#d9b765"] : l === "cinema" ? ["#0d0e11", t.accent, "#f1ece2"] : l === "mosaic" ? ["#fff", t.accent, t.solid] : ["#fff", "#1c1a18", t.accent];
    };
    box.innerHTML = `<div class="kcd-r" role="group"><b>Design</b>${order(a).filter((l) => allowed(a, l)).map((l) => {
      const c = sw(l);
      return `<button class="kcd-l" data-look="${l}" aria-pressed="${l === s.look && !s.style}"><i style="--a:${c[0]};--b:${c[1]};--c:${c[2]}"></i><span data-noi18n>${NAME[l]}</span></button>`;
    }).join("")}</div>
  <div class="kcd-r" role="group"><b>Colour</b>${s.brandHue ? `<button class="kcd-c" data-hue="own" aria-label="Your own colour" aria-pressed="${!s.hue}"><i style="--a:${LK.tokens(s.brandHue, "light").solid}"></i></button>` : ""}${DOTS.map((h) => `<button class="kcd-c" data-hue="${h}" aria-label="${CAP(h)}" aria-pressed="${s.hue === h}"><i style="--a:${LK.tokens(h, "light").solid}"></i></button>`).join("")}</div>`;
    const q = log.querySelector(".aqueue");
    log.insertBefore(box, q);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".kcd button[data-look],.kcd button[data-hue]");
    if (!b) return;
    const a = A();
    if (!a.site || BUSY[a.id]) return;
    const row = b.parentNode.scrollLeft, which = b.dataset.look ? 0 : 1;
    if (b.dataset.look ? b.dataset.look === a.site.look && !a.site.style : b.dataset.hue === "own" ? !a.site.hue : b.dataset.hue === a.site.hue) return;
    snapshot(a);
    if (b.dataset.look) paint(a, { look: b.dataset.look, mode: "" });
    else {
      if (b.dataset.hue === "own") a.site.hue = "";
      paint(a, { hue: b.dataset.hue === "own" ? "" : b.dataset.hue });
    }
    save();
    renderAgent();
    const r = document.querySelectorAll("#aLog .kcd-r")[which];
    if (r) r.scrollLeft = row;
  });
  const before = renderAgent;
  renderAgent = function() {
    const r = before.apply(this, arguments);
    try {
      const a = A();
      if (SST.mend(a.files)) save();
      chips();
      const log = document.getElementById("aLog");
      if (log && log.querySelector(".kcd")) log.scrollTop = log.scrollHeight;
    } catch (e) {
      console.warn("kc-site-work", e);
    }
    return r;
  };
  window.kcSiteWork = { preview, wear, order, allowed, styleName, plan, run, addPhotos, codeBrief, adopt, render, others, handEdited, addresses, NAME };
})();
