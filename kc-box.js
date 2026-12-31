/* "Everything KC can do": one page with search, grouped by the parts of a life, and the words in a chat message that ask for a tool.
   The tools themselves load when somebody opens them. A line is only here if it does something today.
   A message such as "sign this PDF" opens the tool at once: no AI is needed for it, so it uses none of today's messages. */
(function () {
  "use strict";
  if (window.kcBox) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* name, what it does, colour and picture (docs/DESIGN.md), how it opens */
  const TOOLS = {
    pdf: ["PDF tools", "Scan, sign, fill in or join", "pink", "file", x => kcToolLoad("pdf").then(() => kcPdf.open(x))],
    papers: ["My papers", "Find them, know when they end", "blue", "binder", x => kcToolLoad("papers").then(() => kcPapers.open(x))],
    invoice: ["My invoices", "Make one, see who still owes you", "coral", "postcards", x => kcToolLoad("invoice").then(() => kcInvoice.open(x))],
    day: ["Reminders and lists", "Say it, and KC remembers it", "sun", "clock", x => kcMyDay.open(x)],
    money: ["My money", "Add what you spent, see your month", "green", "register", () => kcMoney.open()],
    talk: ["Translator for two", "One phone, two languages", "blue", "payphone", x => kcToolLoad("talk").then(() => kcTalk2.open(x))],
    ways: ["My ways", "Jobs KC does the way you like", "pink", "clipboard", () => kcWays.open()]
  };
  const PDF = /\b(?:sign|merge|combine|join|split|rotate|reorder|fill (?:in|out)|scan)\b.{0,40}\bpdfs?\b|\bpdfs?\b.{0,40}\b(?:sign|merge|combine|join|split|rotate|fill (?:in|out))\b|\bpdf\b.{0,40}(?:unterschreib|zusammenf|teilen|ausf[üu]ll|firmar|unir|dividir|rellenar|signer|fusionner|diviser|remplir|assinar|juntar|preencher|imzala|birleştir|подписать|объединить|tanda ?tangan|gabung)|(?:unterschreib|zusammenf|firmar|unir|rellenar|signer|fusionner|remplir|assinar|juntar|preencher|подписать|объединить|gabung)\S*.{0,40}\bpdf\b|\bpdf\b.{0,30}(?:साइन|जोड़|भर|ਸਾਈਨ|ਜੋੜ|دستخط|جوڑ|توقيع|وقع|دمج|সই|জোড়া|签名|簽名|合并|合併|署名|結合)|(?:توقيع|وقّ?ع|دمج|签名|簽名|合并|合併).{0,20}pdf/i;
  /* "make a PDF to sign" is a new file, not work on an old one */
  const NEW = /\b(?:make|create|write|generate|design|draft|prepare|explain|what|why|erstell\w*|schreib\w*|crea\w*|escrib\w*|cr[ée]e\w*|[ée]cri\w*|cri[ea]\w*|escrev\w*)\b|बना|लिख|ਬਣਾ|ਲਿਖ|بنا|لکھ|أنشئ|اكتب|বানা|লিখ|созда|напиш|作成|制作|生成/i;
  const PAPERS = /\bmy (?:papers|documents)\b|meine (?:papiere|unterlagen|dokumente)|mis (?:papeles|documentos)|mes (?:papiers|documents)|meus (?:papéis|documentos)|dokumen saya|belgelerim|мои (?:документы|бумаги)|मेरे (?:काग़?ज़?|दस्तावेज़)|ਮੇਰੇ (?:ਕਾਗਜ਼|ਦਸਤਾਵੇਜ਼)|میرے کاغذات|أوراقي|مستنداتي|আমার কাগজ|我的(?:文件|文档|證件|证件)|自分の書類/iu;
  /* "When does my passport expire?": a paper with that word in its name is opened, with its day on it. The question does not leave the device */
  const RUNOUT = /\b(?:when|until when|how long|wann|bis wann|cuándo|quand|quando|kapan|ne zaman)\b|कब|ਕਦੋਂ|کب|متى|কবে|когда|什么时候|何時|いつ/iu, OWN = /\b(?:my|mine?|meine?r?|mi|mon|ma|meu|minha|saya)\b|ım\b|im\b|मेर|ਮੇਰ|میر|ي\b|আমার|мо[йяёи]|我的|私の/iu;
  const paper = t => { const L = ((window.__keychat || {}).S || {}).papers; if (!L || !Array.isArray(L.list) || !RUNOUT.test(t) || !OWN.test(t)) return null; const w = t.toLowerCase(), F = L.list.filter(p => p && p.e && (String(p.w).toLowerCase().match(/[\p{L}\p{M}]{4,}/gu) || []).some(x => w.includes(x))); return F.length === 1 ? F[0] : null; };
  /* "Invoice Maria 3 hours at 40 euros": a new invoice. A question about one, a template or somebody else's invoice stays with the AI */
  const INV = "invoice|rechnung|factura|facture|fatura|faktur|tagihan|сч[её]т(?:-фактур\\p{L}*)?|चालान|इनवॉइस|बिल|ਇਨਵੌਇਸ|ਬਿੱਲ|فاتورة|انوائس|ইনভয়েস|বিল|发票|發票|账单|帳單|請求書", MADE = "(?:make|create|write|prepare|new|erstelle?|schreibe?|neue|crea|haz(?:me)?|nueva|cr[ée]e[rz]?|fais|nouvelle|crie|faça|criar|nova|buat(?:kan)?|oluştur|kes|yaz|создай|сделай|выставь|बना|ਬਣਾ|أنشئ|بنا|বানা|তৈরি|作成|作って|创建|建立|开|開)";
  const BILL = new RegExp("^(?:please |can you |bitte |por favor )?(?:an? |ein[e]? |una? |une |uma )?(?:" + INV + ")(?![\\p{L}\\p{M}])(?=.{0,120}\\d)|" + MADE + ".{0,24}(?<!\\p{L})(?:" + INV + ")(?![\\p{L}\\p{M}])|(?<!\\p{L})(?:" + INV + ").{0,12}" + MADE, "iu"), NOBILL = /[?？؟]|template|vorlage|plantilla|modèle|modelo|excel|xlsx|\bword\b|docx|\bhtml\b|\bcode\b|explain|check|review|received|overdue|erklär|prüf|erhalten|explica|vérifi|python|website|\bapp\b/iu, OWED = /\bmy invoices\b|\bwho (?:still )?owes me\b|meine rechnungen|wer schuldet mir|mis facturas|quién me debe|mes factures|qui me doit|minhas faturas|faturalarım|мои счета|मेरे (?:बिल|चालान)|ਮੇਰੇ ਬਿੱਲ|فواتيري|میرے بل|আমার বিল|我的发票|我的發票|自分の請求書/iu;
  /* "Bill Tom 30 euros": only with a customer and an amount of money, because Bill is also a name */
  const CHARGE = /^(?:please )?bill (?!is|was|for|of|has|no\b)\S+.{0,100}(?:[€£$₹]\s?\d|\d\s?(?:€|£|\$|₹|euros?|pounds?|dollars?|rupees?)(?![\p{L}]))/iu;
  /* two people who don't share a language, not a text to translate */
  const TWO = /\b(?:translator|interpreter) for two\b|\b(?:live |conversation |two[- ]way )(?:translator|interpreter)\b|\b(?:translate|interpret)\b.{0,20}\b(?:our|this|a) conversation\b|\btranslate between (?:me|us)\b|\b(?:be|act as) (?:my|our) interpreter\b|\b(?:talk|speak|talking|speaking) (?:to|with) (?:someone|somebody|a person|people|a \w+) (?:who|that) (?:only )?speaks?\b|gespräch.{0,12}übersetzen|dolmetsche[rn]?\b.{0,20}(?:zwei|uns|gespräch)|sei (?:mein|unser) dolmetscher|traduc\p{L}* (?:nuestra|esta|una) conversación|tradui\p{L}* (?:notre|cette|une) conversation|traduz\p{L}* (?:nossa|esta|uma) conversa|konuşmamızı çevir|terjemahkan percakapan|переведи наш разговор|हमारी बातचीत.{0,12}अनुवाद|ਸਾਡੀ ਗੱਲਬਾਤ.{0,12}ਅਨੁਵਾਦ|ہماری گفتگو.{0,12}ترجمہ|ترجم (?:محادثتنا|حديثنا)|আমাদের কথাবার্তা.{0,12}অনুবাদ|翻译我们的对话|翻譯我們的對話|会話を(?:翻訳|通訳)/iu;
  function wants(text, att) { const t = String(text || "").trim(); if (!t || t.length > 240) return ""; if (!(att || []).length && (OWED.test(t) || (BILL.test(t) || CHARGE.test(t)) && !NOBILL.test(t))) return "invoice"; if (t.length < 120 && !(att || []).length && TWO.test(t) && !/^\s*(?:how|why|what|is|are|who|wie|warum|cómo|comment|como)\b/iu.test(t)) return "talk"; if (t.length > 140) return ""; if (PDF.test(t) && !NEW.test(t)) return "pdf"; if (PAPERS.test(t) && !NEW.test(t) || paper(t)) return "papers"; return ""; }
  const go = (k, x) => Promise.resolve().then(() => TOOLS[k][4](x)).catch(() => { if (window.toast) toast(T("This tool needs the internet the first time.")); });

  /* ---------- the page ----------
     [picture, name, what it does, how, which]. How: box = a tool above, q = a start in the chat (kc-glass.js), s = one of KC's everyday skills (kc-skills.js),
     or a function. Name and words are found by the search in the person's language and in English */
  const box = k => { const [n, s, , art] = TOOLS[k]; return [art, n, s, "box", k]; };
  const AREAS = [
    ["My day", "sun", [box("day"), ["binder", "Calendar", "Take in or give out a calendar file", () => kcMyDay.open("rem")], ["morning", "Plan my day", "Say what is on. KC puts it in order.", "q", "plan"], ["clock", "Plan tomorrow", "Write it down now, sleep better", "q", "tomorrow"], ["morning", "My morning", "Ready when you open KC", () => kcTasks.morning()], ["compass", "Weather", "For your town, on the start screen", () => kcToday.open()], ["clipboard", "Next up", "What you keep, with its day", () => kcNext.open()]]],
    ["Home and food", "green", [["cook", "What can I cook?", "With what you have at home", "q", "cook"], ["register", "Meals for the week", "With one shopping list", "s", "meals"], ["chest", "Fix something at home", "A tap, a stain, mould, a machine", "s", "cleaning"], ["cabinet", "Landlord and rent", "Deposit, repairs, a rent rise", "s", "dispute"]]],
    ["Health", "coral", [["clipboard", "Before the doctor", "A short note and good questions", "s", "health"], ["football", "Training plan", "Starts easy, three days a week", "s", "fitness"]]],
    ["Money", "green", [box("money"), ["register", "Budget", "What comes in and what goes out", "s", "budget"], ["payphone", "Is this a scam?", "Paste a message or a link", "q", "check"], ["lens", "Contract check", "What it costs and how to get out", "s", "contract"], ["postcards", "Complaint", "Ask for your money back", "s", "complaint"], ["chess", "Help me decide", "Two choices, side by side", "s", "decide"]]],
    ["Papers and offices", "blue", [box("papers"), box("pdf"), ["clipboard", "Explain a letter", "What it says, what to do", "q", "letter"], ["file", "Fill in a form", "One simple question at a time", "q", "form"], ["postcards", "Letter to an office", "Bank, school, insurance, city hall", "s", "official"]]],
    ["People and travel", "pink", [box("talk"), ["suitcase", "Travel plan", "Day by day, not too full", "s", "travel"], ["payphone", "Difficult conversation", "The first words, and a calm reply", "s", "hardtalk"], ["megaphone", "Speech", "Wedding, birthday, goodbye", "s", "speech"], ["cake", "Help with children", "Sleep, school, screens, moods", "s", "parent"]]],
    ["Work and business", "coral", [box("invoice"), ["file", "Make a document", "Quotation, invoice, CV or letter", "q", "file"], ["clipboard", "CV builder", "Match your CV to a job", "q", "cv"], ["postcards", "Job application", "A letter that fits the advert", "s", "cover"], ["payphone", "Interview practice", "KC asks, you answer", "s", "interview"], ["binder", "Meeting notes", "Decisions and tasks from your notes", "s", "meeting"], ["megaphone", "Write a post", "With a caption and hashtags", "q", "post"], ["compass", "Find more customers", "Three things to do this week", "s", "shop"], ["chess", "Business idea", "Would it work? An honest check", "s", "ideas"]]],
    ["Learn", "sun", [["study", "Learn something", "Step by step, with quizzes", "q", "study"], ["research", "Research a topic", "A report with sources", "q", "research"], ["postcards", "Practise a language", "KC corrects your mistakes", "q", "talk"], ["clipboard", "Homework help", "Hints first, then the way", "s", "homework"], ["clock", "Exam preparation", "A plan back from the day", "s", "exam"], ["lens", "Explain it simply", "Any topic, in easy words", "s", "simplify"]]],
    ["Create", "blue", [["image", "Create an image", "Posters, logos, photos", "q", "image"], ["logo", "Design a logo", "Six to choose from", "q", "logo"], ["camcorder", "Explainer video", "Your topic, with a voice", "q", "video"], ["site", "Build a website", "See it live as it's made", "q", "site"], ["boombox", "Voice", "Talk and listen, hands-free", "q", "voice"], ["compass", "KC agent", "Give it a goal, it does the whole job", () => kcAgentOpen()], box("ways"), ["chest", "Agents", "Make your own AI agent", () => KCAgents.open()]]]
  ];
  const ALL = AREAS.flatMap(([a, w, L], i) => L.map(([art, n, s, how, k], j) => ({ id: i + "." + j, a, w, art, n, s, how, k })));
  /* "Kündigung", "kundigung" and "KÜNDIGUNG" are the same word to somebody who searches */
  const flat = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  /* first what the question names (the tools' own words and the skills know their jobs in many languages), then the words on the line */
  function find(q) {
    const t = q.trim(); if (!t) return ALL; const W = flat(t).split(/\s+/), tool = wants(t, []), sk = window.kcSkills && kcSkills.pick(t), named = ALL.filter(x => x.how === "box" && x.k === tool || x.how === "s" && sk && x.k === sk.id);
    const hit = ALL.map(x => { const n = flat(T(x.n) + " " + x.n), all = n + " " + flat(T(x.s) + " " + x.s + " " + T(x.a) + " " + x.a); return W.every(w => all.includes(w)) ? [x, W.every(w => n.includes(w)) ? 0 : 1] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    return [...new Set(named.concat(hit))];
  }
  let area = "";
  const pic = x => window.kcDesign ? kcDesign.pic(x.art) : "", line = x => `<button type="button" class="kal-row kd-w-${x.w}" ${x.how === "q" ? `data-kcq="${x.k}"` : x.how === "box" ? `data-box="${x.k}"` : `data-all="${x.id}"`}>${pic(x)}<span><b>${E(T(x.n))}</b><small>${E(T(x.s))}</small></span></button>`;
  const sheet = () => document.getElementById("helpSheet");
  function fill() {
    const p = sheet(), q = p.querySelector("#kalQ").value.trim(), out = p.querySelector(".kal-out"); p.querySelector(".kd-tabs").hidden = !!q;
    if (q) { const L = find(q); out.innerHTML = (L.length ? `<div class="kal-rows">${L.map(line).join("")}</div>` : `<p class="kal-none">${E(T("No tool with these words. Ask KC, it can often still help."))}</p>`) + `<button type="button" class="kd-seeall" data-kal="ask">${E(T("Ask KC"))}: <bdi>${E(q.length > 60 ? q.slice(0, 59) + "…" : q)}</bdi></button>`; }
    else out.innerHTML = AREAS.filter(x => !area || x[0] === area).map(([a]) => `<section><h3>${E(T(a))}</h3><div class="kal-rows">${ALL.filter(x => x.a === a).map(line).join("")}</div></section>`).join("") + `<button type="button" class="kd-back" data-kal="examples"><span><b>${E(T("See finished examples"))}</b></span></button><p class="kal-none"><b>${E(T("Private by default"))}.</b> ${E(T("Your chats stay on this phone"))}.</p>`;
    p.querySelectorAll("[data-area]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.area === area)));
  }
  function open() {
    const p = sheet(), bd = p.querySelector(".bd"); p.setAttribute("data-noi18n", ""); area = ""; p.querySelector(".hd b").textContent = T("Everything KC can do"); p.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    bd.innerHTML = `<div class="kal-top"><input type="search" id="kalQ" maxlength="300" autocomplete="off" enterkeyhint="search" dir="auto" placeholder="${E(T("What do you need?"))}" aria-label="${E(T("What do you need?"))}"><div class="kd-tabs" role="group" aria-label="${E(T("Everything KC can do"))}">${["", ...AREAS.map(x => x[0])].map(a => `<button type="button" data-area="${E(a)}" aria-pressed="false">${E(T(a || "All"))}</button>`).join("")}</div></div><div class="kal-out"></div>`;
    fill(); window.openSheet ? openSheet("#helpSheet") : p.classList.add("show"); bd.scrollTop = 0; const i = p.querySelector("#kalQ"); i.oninput = () => { fill(); bd.scrollTop = 0; }; i.onkeydown = e => { if (e.key === "Enter" && !e.isComposing && i.value.trim()) { e.preventDefault(); ask(i.value.trim()); } };
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) setTimeout(() => i.focus(), 60); /* on a phone the keyboard would cover the page */
  }
  /* the words go into the chat. send: the person already said everything */
  function type(t, send) { const i = document.getElementById("input"); if (!i) return; i.value = t; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); if (send) document.getElementById("sendBtn").click(); else { try { i.setSelectionRange(t.length, t.length); } catch (_) { /* the cursor stays where it is */ } } }
  const ask = q => { sheet().classList.remove("show"); type(q, true); };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#helpSheet :is([data-area],[data-kal],[data-box],[data-all])"); if (!b) return; const D = b.dataset, bd = sheet().querySelector(".bd");
    if (D.area != null) { area = D.area; fill(); bd.scrollTop = 0; b.scrollIntoView({ block: "nearest", inline: "center" }); return; } if (D.kal === "ask") return ask(sheet().querySelector("#kalQ").value.trim());
    sheet().classList.remove("show"); if (D.kal) return kcExamplesOpen(); if (D.box) return go(D.box); const x = ALL.find(x => x.id === D.all); if (!x) return; if (typeof x.how === "function") return x.how();
    const start = T(x.n) + ":"; if (window.kcSkills) kcSkills.name(x.k, start); type(start + " ");
  });
  window.kcBox = { open, go, wants, paper, find, TOOLS, AREAS, ALL };
})();
