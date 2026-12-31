(function() {
  "use strict";
  if (window.kcBox) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const TOOLS = {
    pdf: ["PDF tools", "Scan, sign, fill in or join", "pink", "file", (x) => kcToolLoad("pdf").then(() => kcPdf.open(x))],
    papers: ["My papers", "Find them, know when they end", "blue", "binder", (x) => kcToolLoad("papers").then(() => kcPapers.open(x))],
    invoice: ["My invoices", "Make one, see who still owes you", "coral", "postcards", (x) => kcToolLoad("invoice").then(() => kcInvoice.open(x))],
    day: ["Reminders and lists", "Say it, and KC remembers it", "sun", "clock", (x) => kcMyDay.open(x)],
    money: ["My money", "Add what you spent, see your month", "green", "register", () => kcMoney.open()],
    talk: ["Translator for two", "One phone, two languages", "blue", "payphone", (x) => kcToolLoad("talk").then(() => kcTalk2.open(x))],
    ways: ["My ways", "Jobs KC does the way you like", "pink", "clipboard", () => kcWays.open()]
  };
  const PDF = /\b(?:sign|merge|combine|join|split|rotate|reorder|fill (?:in|out)|scan)\b.{0,40}\bpdfs?\b|\bpdfs?\b.{0,40}\b(?:sign|merge|combine|join|split|rotate|fill (?:in|out))\b|\bpdf\b.{0,40}(?:unterschreib|zusammenf|teilen|ausf[üu]ll|firmar|unir|dividir|rellenar|signer|fusionner|diviser|remplir|assinar|juntar|preencher|imzala|birleştir|подписать|объединить|tanda ?tangan|gabung)|(?:unterschreib|zusammenf|firmar|unir|rellenar|signer|fusionner|remplir|assinar|juntar|preencher|подписать|объединить|gabung)\S*.{0,40}\bpdf\b|\bpdf\b.{0,30}(?:साइन|जोड़|भर|ਸਾਈਨ|ਜੋੜ|دستخط|جوڑ|توقيع|وقع|دمج|সই|জোড়া|签名|簽名|合并|合併|署名|結合)|(?:توقيع|وقّ?ع|دمج|签名|簽名|合并|合併).{0,20}pdf/i;
  const NEW = /\b(?:make|create|write|generate|design|draft|prepare|explain|what|why|erstell\w*|schreib\w*|crea\w*|escrib\w*|cr[ée]e\w*|[ée]cri\w*|cri[ea]\w*|escrev\w*)\b|बना|लिख|ਬਣਾ|ਲਿਖ|بنا|لکھ|أنشئ|اكتب|বানা|লিখ|созда|напиш|作成|制作|生成/i;
  const PAPERS = /\bmy (?:papers|documents)\b|meine (?:papiere|unterlagen|dokumente)|mis (?:papeles|documentos)|mes (?:papiers|documents)|meus (?:papéis|documentos)|dokumen saya|belgelerim|мои (?:документы|бумаги)|मेरे (?:काग़?ज़?|दस्तावेज़)|ਮੇਰੇ (?:ਕਾਗਜ਼|ਦਸਤਾਵੇਜ਼)|میرے کاغذات|أوراقي|مستنداتي|আমার কাগজ|我的(?:文件|文档|證件|证件)|自分の書類/iu;
  const RUNOUT = /\b(?:when|until when|how long|wann|bis wann|cuándo|quand|quando|kapan|ne zaman)\b|कब|ਕਦੋਂ|کب|متى|কবে|когда|什么时候|何時|いつ/iu, OWN = /\b(?:my|mine?|meine?r?|mi|mon|ma|meu|minha|saya)\b|ım\b|im\b|मेर|ਮੇਰ|میر|ي\b|আমার|мо[йяёи]|我的|私の/iu;
  const paper = (t) => {
    const L = ((window.__keychat || {}).S || {}).papers;
    if (!L || !Array.isArray(L.list) || !RUNOUT.test(t) || !OWN.test(t)) return null;
    const w = t.toLowerCase(), F = L.list.filter((p) => p && p.e && (String(p.w).toLowerCase().match(/[\p{L}\p{M}]{4,}/gu) || []).some((x) => w.includes(x)));
    return F.length === 1 ? F[0] : null;
  };
  const INV = "invoice|rechnung|factura|facture|fatura|faktur|tagihan|\u0441\u0447[\u0435\u0451]\u0442(?:-\u0444\u0430\u043A\u0442\u0443\u0440\\p{L}*)?|\u091A\u093E\u0932\u093E\u0928|\u0907\u0928\u0935\u0949\u0907\u0938|\u092C\u093F\u0932|\u0A07\u0A28\u0A35\u0A4C\u0A07\u0A38|\u0A2C\u0A3F\u0A71\u0A32|\u0641\u0627\u062A\u0648\u0631\u0629|\u0627\u0646\u0648\u0627\u0626\u0633|\u0987\u09A8\u09AD\u09AF\u09BC\u09C7\u09B8|\u09AC\u09BF\u09B2|\u53D1\u7968|\u767C\u7968|\u8D26\u5355|\u5E33\u55AE|\u8ACB\u6C42\u66F8", MADE = "(?:make|create|write|prepare|new|erstelle?|schreibe?|neue|crea|haz(?:me)?|nueva|cr[\xE9e]e[rz]?|fais|nouvelle|crie|fa\xE7a|criar|nova|buat(?:kan)?|olu\u015Ftur|kes|yaz|\u0441\u043E\u0437\u0434\u0430\u0439|\u0441\u0434\u0435\u043B\u0430\u0439|\u0432\u044B\u0441\u0442\u0430\u0432\u044C|\u092C\u0928\u093E|\u0A2C\u0A23\u0A3E|\u0623\u0646\u0634\u0626|\u0628\u0646\u0627|\u09AC\u09BE\u09A8\u09BE|\u09A4\u09C8\u09B0\u09BF|\u4F5C\u6210|\u4F5C\u3063\u3066|\u521B\u5EFA|\u5EFA\u7ACB|\u5F00|\u958B)";
  const BILL = new RegExp("^(?:please |can you |bitte |por favor )?(?:an? |ein[e]? |una? |une |uma )?(?:" + INV + ")(?![\\p{L}\\p{M}])(?=.{0,120}\\d)|" + MADE + ".{0,24}(?<!\\p{L})(?:" + INV + ")(?![\\p{L}\\p{M}])|(?<!\\p{L})(?:" + INV + ").{0,12}" + MADE, "iu"), NOBILL = /[?？؟]|template|vorlage|plantilla|modèle|modelo|excel|xlsx|\bword\b|docx|\bhtml\b|\bcode\b|explain|check|review|received|overdue|erklär|prüf|erhalten|explica|vérifi|python|website|\bapp\b/iu, OWED = /\bmy invoices\b|\bwho (?:still )?owes me\b|meine rechnungen|wer schuldet mir|mis facturas|quién me debe|mes factures|qui me doit|minhas faturas|faturalarım|мои счета|मेरे (?:बिल|चालान)|ਮੇਰੇ ਬਿੱਲ|فواتيري|میرے بل|আমার বিল|我的发票|我的發票|自分の請求書/iu;
  const CHARGE = /^(?:please )?bill (?!is|was|for|of|has|no\b)\S+.{0,100}(?:[€£$₹]\s?\d|\d\s?(?:€|£|\$|₹|euros?|pounds?|dollars?|rupees?)(?![\p{L}]))/iu;
  const TWO = /\b(?:translator|interpreter) for two\b|\b(?:live |conversation |two[- ]way )(?:translator|interpreter)\b|\b(?:translate|interpret)\b.{0,20}\b(?:our|this|a) conversation\b|\btranslate between (?:me|us)\b|\b(?:be|act as) (?:my|our) interpreter\b|\b(?:talk|speak|talking|speaking) (?:to|with) (?:someone|somebody|a person|people|a \w+) (?:who|that) (?:only )?speaks?\b|gespräch.{0,12}übersetzen|dolmetsche[rn]?\b.{0,20}(?:zwei|uns|gespräch)|sei (?:mein|unser) dolmetscher|traduc\p{L}* (?:nuestra|esta|una) conversación|tradui\p{L}* (?:notre|cette|une) conversation|traduz\p{L}* (?:nossa|esta|uma) conversa|konuşmamızı çevir|terjemahkan percakapan|переведи наш разговор|हमारी बातचीत.{0,12}अनुवाद|ਸਾਡੀ ਗੱਲਬਾਤ.{0,12}ਅਨੁਵਾਦ|ہماری گفتگو.{0,12}ترجمہ|ترجم (?:محادثتنا|حديثنا)|আমাদের কথাবার্তা.{0,12}অনুবাদ|翻译我们的对话|翻譯我們的對話|会話を(?:翻訳|通訳)/iu;
  function wants(text, att) {
    const t = String(text || "").trim();
    if (!t || t.length > 240) return "";
    if (!(att || []).length && (OWED.test(t) || (BILL.test(t) || CHARGE.test(t)) && !NOBILL.test(t))) return "invoice";
    if (t.length < 120 && !(att || []).length && TWO.test(t) && !/^\s*(?:how|why|what|is|are|who|wie|warum|cómo|comment|como)\b/iu.test(t)) return "talk";
    if (t.length > 140) return "";
    if (PDF.test(t) && !NEW.test(t)) return "pdf";
    if (PAPERS.test(t) && !NEW.test(t) || paper(t)) return "papers";
    return "";
  }
  const go = (k, x) => Promise.resolve().then(() => TOOLS[k][4](x)).catch(() => {
    if (window.toast) toast(T("This tool needs the internet the first time."));
  });
  let sheet = null;
  function open() {
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.className = "sheet";
      sheet.id = "kcBoxSheet";
      sheet.innerHTML = '<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><div class="kbx"></div></div></div>';
      document.body.appendChild(sheet);
      sheet.addEventListener("click", (e) => {
        if (e.target === sheet || e.target.closest("[data-close]")) return sheet.classList.remove("show");
        const b = e.target.closest("[data-box]");
        if (b) {
          sheet.classList.remove("show");
          go(b.dataset.box);
        }
      });
    }
    sheet.querySelector(".hd b").textContent = T("Everyday tools");
    sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    sheet.querySelector(".kbx").innerHTML = Object.entries(TOOLS).map(([k, [n, s, w, art]]) => `<button type="button" class="kd-card kd-w-${w}" data-box="${k}"><b>${E(T(n))}</b><span>${E(T(s))}</span>${window.kcDesign ? kcDesign.pic(art) : ""}</button>`).join("");
    sheet.classList.add("show");
  }
  window.kcBox = { open, go, wants, paper, TOOLS };
})();
