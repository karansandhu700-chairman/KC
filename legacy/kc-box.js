(function() {
  "use strict";
  if (window.kcBox) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const home1 = (v, x) => kcToolLoad("home").then(() => kcHome.open(v, x));
  const TOOLS = {
    pdf: ["PDF tools", "Scan, sign, fill in or join", "pink", "file", (x) => kcToolLoad("pdf").then(() => kcPdf.open(x))],
    papers: ["My papers", "Find them, know when they end", "blue", "binder", (x) => kcToolLoad("papers").then(() => kcPapers.open(x))],
    invoice: ["My invoices", "Make one, see who still owes you", "coral", "postcards", (x) => kcToolLoad("invoice").then(() => kcInvoice.open(x))],
    day: ["Reminders and lists", "Say it, and KC remembers it", "sun", "clock", (x) => kcMyDay.open(x)],
    money: ["My money", "Add what you spent, see your month", "green", "register", () => kcMoney.open()],
    talk: ["Translator for two", "One phone, two languages", "blue", "payphone", (x) => kcToolLoad("talk").then(() => kcTalk2.open(x))],
    meals: ["Meals for the week", "Seven dinners, one shopping list", "green", "register", (x) => home1("meals", x)],
    fridge: ["Dinner from my fridge", "Take a photo, get three ideas", "coral", "camera", (x) => home1("fridge", x)],
    fix: ["Fix something at home", "A photo or a few words, then step by step", "sun", "chest", (x) => home1("fix", x)],
    jobs: ["Home jobs", "KC reminds you when they are due again", "blue", "clock", (x) => home1("jobs", x)],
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
  const WEEK = /\b(?:meal ?plan|weekly (?:menu|meals|dinners)|(?:meals|dinners|dinner|menu|food|cooking) for (?:the|this|next|my|our|a) (?:whole )?week|plan (?:my|our|the|this|next) week'?s? (?:of )?(?:meals|dinners|food)|what (?:should|can|shall) (?:i|we) (?:cook|eat) this week)\b|essensplan|(?:wochenplan|woche).{0,20}(?:essen|kochen)|(?:essen|abendessen|gerichte).{0,16}(?:diese|nächste|die) woche|men[uú] semanal|(?:cenas|comidas|men[uú]) (?:para|de) (?:la|esta) semana|menus? (?:de|pour) la semaine|(?:repas|d[iî]ners) (?:de|pour) la semaine|card[áa]pio (?:semanal|da semana)|(?:refei[çc][õo]es|jantares) (?:da|para a) semana|menu (?:seminggu|mingguan)|haftalık (?:menü|yemek)|меню на неделю|(?:ужины|еда) на неделю|(?:हफ़्ते|हफ्ते|सप्ताह) (?:भर )?का (?:खाना|मेन्यू|मेनू)|ਹਫ਼ਤੇ ਦਾ (?:ਖਾਣਾ|ਮੀਨੂ)|ہفتے (?:بھر )?کا (?:کھانا|مینو)|(?:وجبات|قائمة طعام) (?:ال)?[أا]سبوع|সপ্তাহের (?:খাবার|মেনু)|(?:一周|一週|本周|這週|这周).{0,6}(?:菜单|菜單|食谱|食譜|晚餐|晚饭)|(?:一週間|今週)の(?:献立|夕食|ごはん)/iu;
  const DIET = /calori|\bkcal\b|\bdiet\b|diät|dieta\b|r[ée]gime|weight|abnehm|kilo ver|худе|диет|वज़?न|ਭਾਰ|وزن|حمية|ওজন|减肥|減肥|ダイエット|\bketo\b|diabet|\b(?:dog|cat|baby|school|restaurant|party|wedding)\b|\b(?:pdf|excel|word|table|csv|html|app|website|template)\b/iu, ASKED = /^\s*(?:how|why|what is|what'?s|who|explain|wie|warum|was ist|cómo|qué es|comment|qu'est|como|o que é|что такое|как |почему|क्या है|कैसे|كيف|ما هو|کیا ہے|কী|什么是|什麼是)\b/iu;
  const FRIDGE = /\b(?:in|from|with|of) (?:my|the|our|this) (?:fridge|refrigerator|pantry|cupboard)\b|\b(?:fridge|pantry) (?:photo|picture|to dinner)\b|kühlschrank|(?:mi|la|el|esta) (?:nevera|heladera|refrigerador|frigorífico)|(?:mon|le|ce) (?:frigo|réfrigérateur)|(?:minha|na|da) geladeira|\bfrigorífico\b|\bkulkas\b|buzdolab|холодильник|फ्रिज|फ़्रिज|ਫਰਿੱਜ|ਫ੍ਰਿਜ|فریج|الثلاجة|ثلاجتي|ফ্রিজ|冰箱|冷蔵庫/iu;
  const COOKS = /\b(?:cook|dinner|lunch|eat|meals?|recipes?|make with|food)\b|koch|essen|rezept|cocin|cenar?\b|comer|receta|cuisin|d[iî]ner|manger|recette|cozinh|jantar|receita|masak|makan|resep|pişir|yemek|yiye|приготов|ужин|рецепт|поесть|पका|खाना|बना|ਪਕਾ|ਖਾਣਾ|ਬਣਾ|پکا|کھانا|بنا|أطبخ|اطبخ|طبخ|عشاء|وصفة|রান্না|খাবার|做什么|做什麼|晚饭|晚餐|菜|料理|作れ|夕食|レシピ/iu;
  const BROKE = /\b(?:broken?|broke|repair|fix|drip(?:s|ping)?|leak(?:s|ing|y)?|clogged|blocked|stuck|squeak\w*|loose|(?:does|do|is|has)(?:n'?t| not|) ?(?:work(?:ing)?|drain(?:ing)?|flush(?:ing)?|turn(?:ing)? on|clos(?:e|ing)|start(?:ing)?|stopped working))\b|kaputt|tropft|undicht|reparier|verstopft|klemmt|geht nicht|funktioniert nicht|roto|rota\b|gotea|reparar|arreglar|atascad|no funciona|cass[ée]|fuit|fuite|r[ée]parer|bouch[ée]|ne (?:marche|fonctionne) (?:pas|plus)|quebr(?:ad|ou)|pinga|vaza|consertar|entupid|não funciona|rusak|bocor|mampet|perbaiki|boz(?:uk|uldu)|damlat|damlıyor|tıkan|tamir|çalışmıyor|сломал|сломан|капает|течет|течёт|протека|почини|засор|не работает|खराब|ख़राब|टूट|टपक|ठीक कर|लीक|ਖ਼?ਰਾਬ|ਟੁੱਟ|ਟਪਕ|ਠੀਕ ਕਰ|ਲੀਕ|خراب|ٹوٹ|ٹپک|ٹھیک کر|لیک|مكسور|معطل|يسرب|تسرب|إصلاح|أصلح|لا يعمل|لا تعمل|নষ্ট|ভাঙা|ফোঁটা|মেরামত|ঠিক কর|লিক|坏了|壞了|漏水|堵|修理|滴水|不工作|壊れ|水漏れ|詰ま|直し|動かない/iu;
  const THING = /\b(?:tap|faucet|sink|toilet|shower|drain|pipe|boiler|radiator|heater|heating|washing machine|washer|dishwasher|dryer|fridge|freezer|oven|stove|cooker|microwave|kettle|vacuum(?: cleaner)?|door|window|lock|hinge|drawer|shelf|chair|table|lamp|light switch|socket|outlet|blind|gutter|bike|bicycle|air conditioner|fan|fence|tile)s?\b|hahn|spüle|toilette|dusche|abfluss|rohr|heizung|heizkörper|waschmaschine|spülmaschine|trockner|kühlschrank|backofen|\bherd\b|wasserkocher|staubsauger|\btür|fenster|schloss|scharnier|schublade|steckdose|fahrrad|grifo|fregadero|inodoro|ducha|tubería|caldera|radiador|lavadora|lavavajillas|nevera|horno|puerta|ventana|cerradura|enchufe|bicicleta|robinet|évier|toilettes|douche|tuyau|chaudière|radiateur|machine à laver|lave-vaisselle|frigo|\bfour\b|porte|fenêtre|serrure|prise|vélo|torneira|\bpia\b|vaso sanitário|chuveiro|\bcano\b|máquina de lavar|geladeira|forno|porta|janela|fechadura|tomada|keran|wastafel|\btoilet|pipa|mesin cuci|kulkas|pintu|jendela|kunci|musluk|lavabo|tuvalet|duş|boru|kombi|çamaşır makinesi|bulaşık makinesi|buzdolab|fırın|\bkapı|pencere|priz|кран|раковин|унитаз|душ|труб|кот[её]л|батаре|стиральн|посудомо|холодильник|духовк|двер|окн|замок|розетк|велосипед|नल|सिंक|टॉयलेट|पाइप|गीज़र|गीजर|वॉशिंग मशीन|फ्रिज|दरवाज़|दरवाज|खिड़की|ताला|साइकिल|पंखा|ਟੂਟੀ|ਨਲਕ|ਸਿੰਕ|ਪਾਈਪ|ਗੀਜ਼ਰ|ਵਾਸ਼ਿੰਗ ਮਸ਼ੀਨ|ਫਰਿੱਜ|ਦਰਵਾਜ਼|ਖਿੜਕੀ|ਪੱਖਾ|نلکا|نل|سنک|پائپ|گیزر|واشنگ مشین|فریج|دروازہ|کھڑکی|پنکھا|حنفية|صنبور|مغسلة|مرحاض|أنبوب|سخان|غسالة|ثلاجة|فرن|باب|نافذة|قفل|কল|সিঙ্ক|পাইপ|গিজার|ওয়াশিং মেশিন|ফ্রিজ|দরজা|জানালা|ফ্যান|水龙头|水龍頭|水槽|马桶|馬桶|淋浴|水管|热水器|熱水器|洗衣机|洗衣機|洗碗机|洗碗機|冰箱|烤箱|门|門|窗|锁|鎖|自行车|蛇口|シンク|トイレ|シャワー|配管|給湯器|洗濯機|食洗機|冷蔵庫|オーブン|ドア|窓|鍵|自転車/iu;
  const SCREEN = /\b(?:story|poem|write|letter|e-?mail|compensation|claim|insurance|landlord|complain\w*|opportunity|dream|buy|sell|price|cost|photo|picture|image|selfie|screenshot|code|bug|css|html|javascript|python|text|grammar|spelling|sentence|essay|logo|website|app|laptop|phone|computer|window(?:s)? (?:10|11|update)|excel|table of|contract|invoice)\b|foto|bild|imagen|screenshot|фото|картин|तस्वीर|फोटो|ਤਸਵੀਰ|ਫੋਟੋ|تصویر|صورة|ছবি|照片|图片|圖片|写真|画像/iu;
  const JOBS = /\bhome (?:jobs|maintenance|upkeep)\b|\bmaintenance (?:jobs|plan|list|calendar) (?:for|at|of) (?:my|the|our) (?:home|house|flat|apartment)\b|aufgaben im haus|wartung im haus|haushaltswartung|mantenimiento (?:de la casa|del hogar)|entretien de la maison|manuten[çc][ãa]o da casa|perawatan rumah|ev bakım|уход за домом|घर (?:का|की) (?:रखरखाव|देखभाल)|ਘਰ ਦੀ ਸਾਂਭ|گھر کی دیکھ بھال|صيانة المنزل|বাড়ির রক্ষণাবেক্ষণ|家庭维护|家庭維護|家のメンテナンス/iu;
  function home(t, att) {
    if (t.length > 200 || (att || []).some((a) => !/^data:image\//.test(a && a.data || ""))) return "";
    const pic2 = (att || []).length > 0;
    if (!pic2 && window.kcMyDay && kcMyDay.hears(t, [])) return "";
    const diet = DIET.test(t);
    if (pic2) return FRIDGE.test(t) && !BROKE.test(t) || COOKS.test(t) && !diet && /[?？؟]|\b(?:what|dinner|ideas?)\b|was |qué|que |quoi|что|क्या|ਕੀ|کیا|ماذا|কী|什么|什麼|何/iu.test(t) && !/\b(?:calories|how much|who|where|translate|(?:food|dish|meal) is (?:this|that|it))\b/i.test(t) ? "fridge" : BROKE.test(t) && (THING.test(t) || !SCREEN.test(t)) && t.length < 140 ? "fix" : "";
    if (JOBS.test(t) && !ASKED.test(t)) return "jobs";
    if (WEEK.test(t) && !diet && !ASKED.test(t)) return "meals";
    if (FRIDGE.test(t) && COOKS.test(t) && !BROKE.test(t) && !diet && t.length < 70) return "fridge";
    return BROKE.test(t) && THING.test(t) && !SCREEN.test(t) && !ASKED.test(t) && t.length < 140 ? "fix" : "";
  }
  function wants(text, att) {
    const t = String(text || "").trim();
    if (!t || t.length > 240) return "";
    if (!(att || []).length && (OWED.test(t) || (BILL.test(t) || CHARGE.test(t)) && !NOBILL.test(t))) return "invoice";
    if (t.length < 120 && !(att || []).length && TWO.test(t) && !/^\s*(?:how|why|what|is|are|who|wie|warum|cómo|comment|como)\b/iu.test(t)) return "talk";
    if (t.length > 140) return home(t, att);
    if (PDF.test(t) && !NEW.test(t)) return "pdf";
    if (PAPERS.test(t) && !NEW.test(t) || paper(t)) return "papers";
    return home(t, att);
  }
  const go = (k, x) => Promise.resolve().then(() => TOOLS[k][4](x)).catch(() => {
    if (window.toast) toast(T("This tool needs the internet the first time."));
  });
  const box = (k) => {
    const [n, s, , art] = TOOLS[k];
    return [art, n, s, "box", k];
  };
  const AREAS = [
    ["My day", "sun", [box("day"), ["binder", "Calendar", "Take in or give out a calendar file", () => kcMyDay.open("rem")], ["morning", "Plan my day", "Say what is on. KC puts it in order.", "q", "plan"], ["clock", "Plan tomorrow", "Write it down now, sleep better", "q", "tomorrow"], ["morning", "My morning", "Ready when you open KC", () => kcTasks.morning()], ["compass", "Weather", "For your town, on the start screen", () => kcToday.open()], ["clipboard", "Next up", "What you keep, with its day", () => kcNext.open()]]],
    ["Home and food", "green", [["cook", "What can I cook?", "With what you have at home", "q", "cook"], box("meals"), box("fridge"), box("fix"), box("jobs"), ["plant", "Stains and cleaning", "What works, what to never mix", "s", "cleaning"], ["cabinet", "Landlord and rent", "Deposit, repairs, a rent rise", "s", "dispute"]]],
    ["Health", "coral", [["clipboard", "Before the doctor", "A short note and good questions", "s", "health"], ["football", "Training plan", "Starts easy, three days a week", "s", "fitness"]]],
    ["Money", "green", [box("money"), ["register", "Budget", "What comes in and what goes out", "s", "budget"], ["payphone", "Is this a scam?", "Paste a message or a link", "q", "check"], ["lens", "Contract check", "What it costs and how to get out", "s", "contract"], ["postcards", "Complaint", "Ask for your money back", "s", "complaint"], ["chess", "Help me decide", "Two choices, side by side", "s", "decide"]]],
    ["Papers and offices", "blue", [box("papers"), box("pdf"), ["clipboard", "Explain a letter", "What it says, what to do", "q", "letter"], ["file", "Fill in a form", "One simple question at a time", "q", "form"], ["postcards", "Letter to an office", "Bank, school, insurance, city hall", "s", "official"]]],
    ["People and travel", "pink", [box("talk"), ["suitcase", "Travel plan", "Day by day, not too full", "s", "travel"], ["payphone", "Difficult conversation", "The first words, and a calm reply", "s", "hardtalk"], ["megaphone", "Speech", "Wedding, birthday, goodbye", "s", "speech"], ["cake", "Help with children", "Sleep, school, screens, moods", "s", "parent"]]],
    ["Work and business", "coral", [box("invoice"), ["file", "Make a document", "Quotation, invoice, CV or letter", "q", "file"], ["clipboard", "CV builder", "Match your CV to a job", "q", "cv"], ["postcards", "Job application", "A letter that fits the advert", "s", "cover"], ["payphone", "Interview practice", "KC asks, you answer", "s", "interview"], ["binder", "Meeting notes", "Decisions and tasks from your notes", "s", "meeting"], ["megaphone", "Write a post", "With a caption and hashtags", "q", "post"], ["compass", "Find more customers", "Three things to do this week", "s", "shop"], ["chess", "Business idea", "Would it work? An honest check", "s", "ideas"]]],
    ["Learn", "sun", [["study", "Learn something", "Step by step, with quizzes", "q", "study"], ["research", "Research a topic", "A report with sources", "q", "research"], ["postcards", "Practise a language", "KC corrects your mistakes", "q", "talk"], ["clipboard", "Homework help", "Hints first, then the way", "s", "homework"], ["clock", "Exam preparation", "A plan back from the day", "s", "exam"], ["lens", "Explain it simply", "Any topic, in easy words", "s", "simplify"]]],
    ["Create", "blue", [["image", "Create an image", "Posters, logos, photos", "q", "image"], ["logo", "Design a logo", "Six to choose from", "q", "logo"], ["camcorder", "Explainer video", "Your topic, with a voice", "q", "video"], ["site", "Build a website", "See it live as it's made", "q", "site"], ["boombox", "Voice", "Talk and listen, hands-free", "q", "voice"], ["compass", "KC agent", "Give it a goal, it does the whole job", () => kcAgentOpen()], box("ways"), ["chest", "Agents", "Make your own AI agent", () => KCAgents.open()]]]
  ];
  const ALL = AREAS.flatMap(([a, w, L], i) => L.map(([art, n, s, how, k], j) => ({ id: i + "." + j, a, w, art, n, s, how, k })));
  const flat = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  function find(q) {
    const t = q.trim();
    if (!t) return ALL;
    const W = flat(t).split(/\s+/), tool = wants(t, []), sk = window.kcSkills && kcSkills.pick(t), named = ALL.filter((x) => x.how === "box" && x.k === tool || x.how === "s" && sk && x.k === sk.id);
    const hit = ALL.map((x) => {
      const n = flat(T(x.n) + " " + x.n), all = n + " " + flat(T(x.s) + " " + x.s + " " + T(x.a) + " " + x.a);
      return W.every((w) => all.includes(w)) ? [x, W.every((w) => n.includes(w)) ? 0 : 1] : null;
    }).filter(Boolean).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    return [...new Set(named.concat(hit))];
  }
  let area = "";
  const pic = (x) => window.kcDesign ? kcDesign.pic(x.art) : "", line = (x) => `<button type="button" class="kal-row kd-w-${x.w}" ${x.how === "q" ? `data-kcq="${x.k}"` : x.how === "box" ? `data-box="${x.k}"` : `data-all="${x.id}"`}>${pic(x)}<span><b>${E(T(x.n))}</b><small>${E(T(x.s))}</small></span></button>`;
  const sheet = () => document.getElementById("helpSheet");
  function fill() {
    const p = sheet(), q = p.querySelector("#kalQ").value.trim(), out = p.querySelector(".kal-out");
    p.querySelector(".kd-tabs").hidden = !!q;
    if (q) {
      const L = find(q);
      out.innerHTML = (L.length ? `<div class="kal-rows">${L.map(line).join("")}</div>` : `<p class="kal-none">${E(T("No tool with these words. Ask KC, it can often still help."))}</p>`) + `<button type="button" class="kd-seeall" data-kal="ask">${E(T("Ask KC"))}: <bdi>${E(q.length > 60 ? q.slice(0, 59) + "\u2026" : q)}</bdi></button>`;
    } else out.innerHTML = AREAS.filter((x) => !area || x[0] === area).map(([a]) => `<section><h3>${E(T(a))}</h3><div class="kal-rows">${ALL.filter((x) => x.a === a).map(line).join("")}</div></section>`).join("") + `<button type="button" class="kd-back" data-kal="examples"><span><b>${E(T("See finished examples"))}</b></span></button><p class="kal-none"><b>${E(T("Private by default"))}.</b> ${E(T("Your chats stay on this phone"))}.</p>`;
    p.querySelectorAll("[data-area]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.area === area)));
  }
  function open() {
    const p = sheet(), bd = p.querySelector(".bd");
    p.setAttribute("data-noi18n", "");
    area = "";
    p.querySelector(".hd b").textContent = T("Everything KC can do");
    p.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    bd.innerHTML = `<div class="kal-top"><input type="search" id="kalQ" maxlength="300" autocomplete="off" enterkeyhint="search" dir="auto" placeholder="${E(T("What do you need?"))}" aria-label="${E(T("What do you need?"))}"><div class="kd-tabs" role="group" aria-label="${E(T("Everything KC can do"))}">${["", ...AREAS.map((x) => x[0])].map((a) => `<button type="button" data-area="${E(a)}" aria-pressed="false">${E(T(a || "All"))}</button>`).join("")}</div></div><div class="kal-out"></div>`;
    fill();
    window.openSheet ? openSheet("#helpSheet") : p.classList.add("show");
    bd.scrollTop = 0;
    const i = p.querySelector("#kalQ");
    i.oninput = () => {
      fill();
      bd.scrollTop = 0;
    };
    i.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing && i.value.trim()) {
        e.preventDefault();
        ask(i.value.trim());
      }
    };
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) setTimeout(() => i.focus(), 60);
  }
  function type(t, send) {
    const i = document.getElementById("input");
    if (!i) return;
    i.value = t;
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.focus();
    if (send) document.getElementById("sendBtn").click();
    else {
      try {
        i.setSelectionRange(t.length, t.length);
      } catch (_) {
      }
    }
  }
  const ask = (q) => {
    sheet().classList.remove("show");
    type(q, true);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#helpSheet :is([data-area],[data-kal],[data-box],[data-all])");
    if (!b) return;
    const D = b.dataset, bd = sheet().querySelector(".bd");
    if (D.area != null) {
      area = D.area;
      fill();
      bd.scrollTop = 0;
      b.scrollIntoView({ block: "nearest", inline: "center" });
      return;
    }
    if (D.kal === "ask") return ask(sheet().querySelector("#kalQ").value.trim());
    sheet().classList.remove("show");
    if (D.kal) return kcExamplesOpen();
    if (D.box) return go(D.box);
    const x = ALL.find((x2) => x2.id === D.all);
    if (!x) return;
    if (typeof x.how === "function") return x.how();
    const start = T(x.n) + ":";
    if (window.kcSkills) kcSkills.name(x.k, start);
    type(start + " ");
  });
  function homeOut() {
    const h = ((window.__keychat || {}).S || {}).home;
    if (!h || typeof h !== "object") return void 0;
    const w = h.who || {};
    return { who: { n: w.n, no: w.no, min: w.min, meals: w.meals, set: w.set }, week: h.week, have: h.have, fix: h.fix };
  }
  window.kcBox = { homeOut, open, go, wants, paper, find, TOOLS, AREAS, ALL };
})();
