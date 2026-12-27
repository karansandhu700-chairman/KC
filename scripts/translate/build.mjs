/* Puts the hand-written words and the machine's texts of one language together in lang/<code>.js.
   A machine text only gets in when it passes every check below; one that fails stays English, because an
   English button is better than a wrong one. Usage: node build.mjs [code ...]   (no code: every language in list.json)
   --show prints what was turned away. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { phrases, hand, load } from "./words.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..", ".."); const args = process.argv.slice(2), show = args.includes("--show");
/* hand/fix.json: single texts the model got wrong, corrected by hand: {"ko":{"English":"right text"}} */
/* hand/only.json: languages the model writes too badly (more than one text in ten was wrong when read). They keep the texts written one by one; the rest stays English */
const ONLY = JSON.parse(fs.readFileSync(path.join(here, "hand", "only.json"), "utf8"));
const CLEAR = JSON.parse(fs.readFileSync(path.join(here, "clear.json"), "utf8")); /* null: stays English */
const FIX = JSON.parse(fs.readFileSync(path.join(here, "hand", "fix.json"), "utf8"));
const LIST = JSON.parse(fs.readFileSync(path.join(here, "list.json"), "utf8")), codes = args.filter(a => !a.startsWith("-"));
/* the letters each language is written with; the others use Latin letters */
/* Serbian is written in the Latin alphabet here: the model does, and both are correct */
const S = { ko: "\\uac00-\\ud7af\\u1100-\\u11ff\\u3130-\\u318f", th: "\\u0e00-\\u0e7f", fa: "\\u0600-\\u06ff\\ufb50-\\ufeff", he: "\\u0590-\\u05ff", uk: "\\u0400-\\u04ff", bg: "\\u0400-\\u04ff", mk: "\\u0400-\\u04ff", be: "\\u0400-\\u04ff", kk: "\\u0400-\\u04ff", mn: "\\u0400-\\u04ff", ta: "\\u0b80-\\u0bff", te: "\\u0c00-\\u0c7f", kn: "\\u0c80-\\u0cff", ml: "\\u0d00-\\u0d7f", gu: "\\u0a80-\\u0aff", mr: "\\u0900-\\u097f", ne: "\\u0900-\\u097f", el: "\\u0370-\\u03ff\\u1f00-\\u1fff", am: "\\u1200-\\u139f", my: "\\u1000-\\u109f", km: "\\u1780-\\u17ff", si: "\\u0d80-\\u0dff", ka: "\\u10a0-\\u10ff", hy: "\\u0530-\\u058f", lo: "\\u0e80-\\u0eff" };
const KEEP = /\b(?:KC|PDFs?|API|HTML|CSS|CSV|ZIP|JSON|URL|QR|AI|IP|ID|MB|GB|GitHub|Google|Apple|Excel|PowerPoint|WhatsApp|Revolut|Chrome|Safari|Firefox|iPhone|iPad|Android|Windows|Mac|Pro|Canvas|Groq|OpenAI|Anthropic|Claude|Gemini|Mistral|DeepSeek|OpenRouter|Ollama|Llama|Stripe|YouTube|Instagram|Telegram|Python|JavaScript|MCP|SVG|PNG|JPG|MP3|CV)\b/g;
const HARD = /\b(?:KC|PDF|API|HTML|CSV|ZIP|GitHub|WhatsApp|Revolut|MCP)\b/g;
const EVERYWHERE = new Set("ai kc api pdf word excel html css js id qr sms cv pro ok url json csv sheets pixels pixel wi fi usb".split(" "));
const list = (s, re) => (s.match(re) || []).map(x => x.trim()).sort().join("|"), digits = s => (s.replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06f0-\u06f9]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[\u0966-\u096f]/g, c => c.charCodeAt(0) - 0x966).replace(/(\d)[.,\s\u00a0](?=\d{3}\b)/g, "$1").match(/\d+/g) || []).sort().join("|");
/* two habits of the model that can be put right without guessing: a note in brackets that the English doesn't have, and KC written out in the local alphabet */
const SPELT = { te: /(?<!\p{L})[కఖ][ెేీి]?\.?\s?[సశ][ిీ]\.?/gu, fa: /(?<!\p{L})ک(?:[یی][\u200c .]?|\.\s?)سی\.?/gu, th: /เคซี/g, mr: /(?<!\p{L})क[ेै]\.?\s?स[िी]\.?/gu, ne: /(?<!\p{L})क[ेै]\.?\s?स[िी]\.?/gu, gu: /(?<!\p{L})ક[ેૅ]\.?\s?સ[િી]\.?/gu, kn: /(?<!\p{L})ಕ[ೆೇ]\.?\s?ಸ[ಿೀ]\.?/gu, ml: /(?<!\p{L})ക[െേ]\.?\s?സ[ിീ]\.?/gu, ta: /(?<!\p{L})க[ேெ]\.?\s?[சஸ][ிீ]\.?/gu };
/* the plan's name written out in the local alphabet, or translated ("the professional plan"): only words that can't mean anything else there */
const PRO = /(?<![A-Za-z])Pro(?![A-Za-z])/, PLAN = { ko: /프로(?=\s|$|[는은를을의에로])/g, te: /(?<!\p{L})ప్రో(?![\p{L}\p{M}])/gu, ta: /(?<!\p{L})(?:புரோ|ப்ரோ|புரொ)(?![\p{L}\p{M}])/gu, kn: /(?<!\p{L})ಪ್ರೊ(?![\p{L}\p{M}])/gu, ml: /(?<!\p{L})പ്രോ(?![\p{L}\p{M}])/gu, mr: /(?<!\p{L})प्रो(?![\p{L}\p{M}])/gu, ne: /(?<!\p{L})प्रो(?![\p{L}\p{M}])/gu, gu: /(?<!\p{L})પ્રો(?![\p{L}\p{M}])/gu, fa: /حرفه[\u200c ]ای|(?<!\p{L})پرو(?!\p{L})/gu, he: /(?<!\p{L})פרו(?!\p{L})/gu, th: /ระดับมืออาชีพ|แบบโปร|(?<=แพ็กเกจ|แผน)โปร/g };
/* other names written out in the local alphabet: the app and the web write them in Latin letters. An ending stays: "PDF में", "GitHub-ൽ" */
const SPELL = {
  fa: { WhatsApp: "واتس[\\u200c ]?اپ", PDF: "پی[\\u200c ]?دی[\\u200c ]?اف", GitHub: "گیت[\\u200c ]?هاب" },
  ta: { WhatsApp: "வாட்ஸ்அப்", PDF: "(?:பி\\.\\s?டி\\.\\s?எஃப்\\.?|பிடிஎஃப்)", GitHub: "கிட்ஹப்", Revolut: "ரெவோலுட்", API: "ஏபிஐ" },
  te: { WhatsApp: "వాట్సాప్", PDF: "పిడిఎఫ్", GitHub: "గిట్\\u200c?హబ్", Revolut: "రివాలట్", API: "ఏపీఐ" },
  gu: { WhatsApp: "વ્હોટ્સએપ", PDF: "પીડીએફ", GitHub: "ગીટહબ", Revolut: "ર[િે]વોલટ", MCP: "એમસીપી", API: "એપીઆઈ" },
  he: { WhatsApp: "וואטסאפ" },
  kn: { WhatsApp: "ವಾಟ್ಸ್\\u200c?ಆ(?:್ಯ)?ಪ್", PDF: "ಪಿಡಿಎಫ್", GitHub: "ಗಿಟ್\\u200c?ಹಬ್", Revolut: "ರಿವೋಲುಟ್", MCP: "ಎಂಸಿಪಿ", CSV: "ಸಿಎಸ್\\u200c?ವಿ", API: "ಎಪಿಐ" },
  ml: { WhatsApp: "വാട(?:്ട)?്\\u200c?സ്ആപ്പ്", PDF: "പി\\u200c?ഡി\\u200c?എഫ്", GitHub: "ഗിറ്റ്ഹബ്", Revolut: "റിവോൾട്ട്", MCP: "എം\\u200c?സി\\u200c?പി", CSV: "സി\\u200c?എസ്\\u200c?വി", HTML: "എച്ച്\\u200c?ടി\\u200c?എം\\u200c?എൽ", API: "എപിഐ" },
  ne: { WhatsApp: "व्हाट्सएप", PDF: "पीडीएफ", GitHub: "गिटहब", Revolut: "रेभोल्टर?", MCP: "एमसीपी", CSV: "सीएसभी", HTML: "एचटीएमएल", API: "एपीआई" },
  mr: { WhatsApp: "व्हॉ?ट्स[अॲ]?ॅ?प", Telegram: "टेल[िी]ग्राम", PayPal: "पेपल", Revolut: "रेव्होलट", PDF: "पीडीएफ", GitHub: "गिटहब", MCP: "एमसीपी", HTML: "एचटीएमएल", API: "एपीआय" },
};
/* "the professional plan", "the premium version": the plan is called Pro, and the other word keeps its own ending */
const KIND = { uk: /професійн\p{L}*(?:\s+тарифн\p{L}*)?\s+(план\p{L}*)/giu, bg: /професионалн\p{L}*\s+(план\p{L}*)/giu, mk: /професионалн\p{L}*\s+(план\p{L}*)/giu, be: /прафесійн\p{L}*\s+(план\p{L}*)/giu, cs: /(?:prémiov|profesionáln)\p{L}*\s+(plán\p{L}*|verz\p{L}*)/giu, sk: /(?:prémiov|profesionáln)\p{L}*\s+(plán\p{L}*|verz\p{L}*)/giu, sl: /(?:premium\s+|profesionaln\p{L}*\s+)(različic\p{L}*|paket\p{L}*|načrt\p{L}*)/giu, hr: /(?:premium\s+|profesionaln\p{L}*\s+)(plan\p{L}*|verzij\p{L}*|članstv\p{L}*)/giu, el: /επαγγελματικ\p{L}*\s+(πρόγραμμα\p{L}*|προγράμματος|έκδοση\p{L}*|πακέτ\p{L}*)/giu, he: /(תו?כנית|גרסת) (?:ה?פרימיום|המתקדמת|ה?מקצועית)/g }; KIND.sr = KIND.bs = KIND.hr;
/* "the company KC": the model adds it, and it is not true, because KC is an app and not a registered company. The word goes; the few languages that put the ending on it get the ending on KC */
const CO = [
  [/(?<!\p{L})(?:l['’]azienda|la società|het bedrijf|de firma|l['’]empresa|die maatskappy|công ty|syarikat|kampuni ya|บริษัท|شرکت|[Фф]ирма(?:та)?|firm(?:a|y|ie|ę|ą|ě|u|ou)|компан(?:ія|ії|ію|ією|ия|ията|ија|ијата)|кампан(?:ія|іі|ію|іяй)|společnost(?:i|í)?|spoločnos(?:ť|ti|ťou)|podjetj(?:e|a|u|em)|tvrtk(?:a|e|i|u|om)|kompanij(?:a|e|i|u|om)|compani(?:a|ei)|kompani(?:a|së|në)|kumpanyang|uzņēmum(?:s|a|am)|ettevõt(?:e|te)|företaget|firmaet|selskapet|virksomheden|fyrirtæki(?:ð|sins|nu))\s*(?=KC\b)/giu, ""],
  [/(^|\s)([לבמשוכה]?)חברת KC/g, (m, a, b) => a + (b ? b + "-" : "") + "KC"], [/ettevõttele KC/gi, "KC-le"], [/dell['’]azienda KC/gi, "di KC"], [/all['’]azienda KC/gi, "a KC"], [/dall['’]azienda KC/gi, "da KC"], [/η εταιρεία KC/gi, "το KC"], [/της εταιρείας KC/gi, "του KC"], [/την εταιρεία KC/gi, "το KC"], [/([.!?;]\s+|^)το KC/g, "$1Το KC"], [/([.!?;]\s+|^)του KC/g, "$1Του KC"],
  [/KC நிறுவனத்தின்/g, "KC-யின்"], [/KC நிறுவனம்/g, "KC"], [/(?:KC|కెసి|కె\.సి\.) సంస్థ(?!\p{M})/gu, "KC"], [/KC ಸಂಸ್ಥೆಯ(?!\p{L}|\p{M})/gu, "KC ಯ"], [/KC ಸಂಸ್ಥೆ(?!\p{L}|\p{M})/gu, "KC"], [/KC (?:സ്ഥാപനത്തിന്റെ|കമ്പനിയുടെ)/g, "KC-യുടെ"], [/KC (?:സ്ഥാപനം|കമ്പനി)(?!\p{L}|\p{M})/gu, "KC"], [/KC કંપની(?=ન)/g, "KC "], [/KC કંપની(?!\p{L}|\p{M})/gu, "KC"], [/KC कंपनी(?=[चनल])/g, "KC "], [/KC (?:कंपनी|कम्पनी)(?!\p{M})/gu, "KC"],
  [/KC įmonė(?:s|je|i)?(?!\p{L})/gu, "KC"], [/KC kompaniyasi(ning|ga|ni|dan|da)?(?!\p{L})/g, "KC$1"], [/KC şirkəti(?:nin)(?!\p{L})/g, "KC-nin"], [/KC şirkəti(?!\p{L})/g, "KC"], [/KC[ -]회사/g, "KC"], [/KC(?: vállalat| cég|-yritys)(?!\p{L})/gu, "KC"],
];
/* what is left of it after that: the text is turned away */
const COMPANY = /(?:\bfirm|compan|компани|кампані|spole[čc]nos|spoločnos|podjetj|tvrtk|kompani|شرکت|חברת|bedrijf|aziend|empresa|công ty|syarikat|kumpany|kampuni|บริษัท|uzņēmum|ettevõt|företag|maatskappy|εταιρ)\S*\s*KC\b|\bKC\S*\s+(?:įmon|vállalat|cég|şirk|kompaniya|நிறுவன|సంస్థ|కంపెనీ|ಸಂಸ್ಥೆ|ಕಂಪನಿ|കമ്പനി|സ്ഥാപന|કંપની|સંસ્થા|कंपनी|कम्पनी|회사)/iu;
const UZ = { а: "a", б: "b", в: "v", г: "g", ғ: "g\u2018", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ў: "o\u2018", ф: "f", х: "x", ҳ: "h", ц: "ts", ч: "ch", ш: "sh", ъ: "\u2019", э: "e", ю: "yu", я: "ya" };
/* spelling slips the model makes again and again in one language: "Melk aan" is "milk on", it means "Meld aan" (sign in) */
const SLIP = { sq: [[/(?<!\p{L})Kriju(?!\p{L})/gu, "Krijo"], [/(?<!\p{L})kriju(?!\p{L})/gu, "krijo"], [/fjalëkalë(?!\p{L})/gu, "fjalëkalim"], [/([Pp])agesoni/g, "$1aguani"], [/([Hh])yyni/g, "$1yni"], [/(?<!\p{L})kriuar/gu, "krijuar"], [/(?<!\p{L})kriera(?!\p{L})/gu, "krijuara"], [/([Çç])els(at|ave)(?!\p{L})/gu, "$1elës$2"], [/çaktivuar/g, "çaktivizuar"], [/([Zz])gjeg(ni|oni)(?!\p{L})/gu, "$1gjidhni"], [/([Dd])izajm(?!\p{L})/gu, "$1izajn"], [/([Ss])hkrini(?!\p{L})/gu, "$1hkruani"], [/([Pp])rekuni(?!\p{L})/gu, "$1rekni"], [/([Pp])araprekturë/gu, "$1amje paraprake"], [/rinovizohet/g, "rinovohet"], [/ripristron?i/gi, "rikthe"], [/(?<!\p{L})([Ff])ajll?[jl]?eve(?!\p{L})/gu, (_, f) => (f === "F" ? "S" : "s") + "kedarëve"], [/(?<!\p{L})([Ff])aj(?:lljet|ljet|llet|jet)(?!\p{L})/gu, (_, f) => (f === "F" ? "S" : "s") + "kedarët"], [/(?<!\p{L})([Ff])ajlle(?!\p{L})/gu, (_, f) => (f === "F" ? "S" : "s") + "kedarë"], [/(?<!\p{L})([Ff])ajll(in|it|i)?(?!\p{L})/gu, (_, f, e) => (f === "F" ? "S" : "s") + "kedar" + (e || "")]], ms: [[/(?<!\p{L})agen(?!\p{L})/gu, "ejen"], [/(?<!\p{L})Agen(?!\p{L})/gu, "Ejen"]], mr: [[/'?केसी'? \(KC\)/g, "KC"], [/(?<!\p{L})के\.?\s?सी(?:\.(?=\s)|(?=[चनलमकश]|\P{L}|$))/gu, "KC"]], el: [[/(?<!\p{L})[ΗΟ] KC(?!\p{L})/gu, "Το KC"], [/(?<!\p{L})(?:[ηο]|την?|τον) KC(?!\p{L})/gu, "το KC"], [/(?<!\p{L})της KC(?!\p{L})/gu, "του KC"], [/(?<!\p{L})στ(?:ην?|ον) KC(?!\p{L})/gu, "στο KC"], [/([.!?;]\s+)([τσ])((?:ο|ου|το) KC)(?!\p{L})/gu, (_, a, b, c) => a + b.toUpperCase() + c]], bs: [[/obnovljuje/g, "obnavlja"], [/umesto/g, "umjesto"], [/Vještačka inteligencija/g, "Umjetna inteligencija"]], gl: [[/(?<!\p{L})([Uu])nha contrasinal(?!\p{L})/gu, "$1n contrasinal"], [/(?<!\p{L})([Ee]s[ts]?)a contrasinal(?!\p{L})/gu, "$1e contrasinal"], [/(?<!\p{L})a súa (nova )?contrasinal(?!\p{L})/gu, (_, n) => "o seu " + (n ? "novo " : "") + "contrasinal"], [/(?<!\p{L})A súa (nova )?contrasinal(?!\p{L})/gu, (_, n) => "O seu " + (n ? "novo " : "") + "contrasinal"], [/(?<!\p{L})a (nova )?contrasinal(?!\p{L})/gu, (_, n) => "o " + (n ? "novo " : "") + "contrasinal"], [/(?<!\p{L})A (nova )?contrasinal(?!\p{L})/gu, (_, n) => "O " + (n ? "novo " : "") + "contrasinal"], [/(?<!\p{L})túa contrasinal(?!\p{L})/gu, "teu contrasinal"], [/(?<!\p{L})Nova contrasinal(?!\p{L})/gu, "Novo contrasinal"], [/(?<!\p{L})nova contrasinal(?!\p{L})/gu, "novo contrasinal"], [/([Cc])ontratuña/g, "$1ontrasinal"], [/([Cc])ontraseña/g, "$1ontrasinal"], [/(^|[^a-zñ])chave/g, "$1clave"], [/dishañadas/g, "deseñadas"], [/Orçamento/g, "Orzamento"], [/renovase/g, "renóvase"], [/utilízalo/g, "utilízao"], [/Envíameme/g, "Envíame"], [/probá-lo/g, "probalo"]], mk: [[/([Фф])ормуляр/g, "$1ормулар"], [/уредувачката/g, "уредот"], [/на друго уредувајќи го тоа сами/g, "на друг уред, рачно"], [/вашето уредувачко средство/g, "вашиот уред"], [/([Оо])в(?:а|ој|ото) уредува(?:чка|чко|ње)/g, "$1вој уред"], [/вашето уредувачка/g, "вашиот уред"], [/во претставите на интернет/g, "во прелистувач"], [/во претставите/g, "во прелистувачот"], [/кутијата подолу/g, "кутијата погоре"]], be: [[/([Кк])од увайсці/g, "$1од для ўваходу"], [/([Гг])эта(?:га|е|й) прыладзе/g, "$1этай прыладзе"], [/([Гг])этым прыладзе/g, "$1этай прыладзе"], [/([Гг])этае прылада/g, "$1этая прылада"], [/([Гг])этае праграма/g, "$1этая праграма"], [/Защита паролем/g, "Абарона паролем"]], af: [[/\bMelk (aan|jou|af)\b/g, "Meld $1"], [/\bmelk (aan|jou|af)\b/g, "meld $1"], [/([Bb])akkerij/g, "$1akkery"], [/\buitvo\b/g, "uitvoer"], [/lewenslop\b/g, "lewensloop"], [/Slag asseblief (?:aan via 'n ander metode|op 'n ander manier in)/g, "Meld asseblief op 'n ander manier aan"]] };
const MONEY = /\{\d\}\s*(?:원|บาท|രൂപ|రూపాయ|ரூபா|ರೂಪಾಯ|રૂપિય|रुप|रू|تومان|ریال|ریال|ש[״"]ח|₪|₩|₱|€|\$|(?:eur(?:[aeiouy]\w*)?|usd|gbp|inr|eiro|euro|dollar\w*|ringgit|rupiah|z[lł]ot\w*|kč|korun\w*|ft|forint\w*|lei|lev[aа]|pesos?|kr|kronor|kroner|manat|so['‘’]m|đồng|đ|денар\w*|динар\w*|гривень|гривн\w*|лева?|рубл\w*)(?![\p{L}\p{M}]))|(?:₪|₩|₱|€|\$|\bRM|\bTsh\.?|\bPhp)\s*\{\d\}/iu;
const NUM = { "1": /\b(?:a|an|one|once|single)\b/i, "2": /\b(?:two|twice)\b/i, "3": /\bthree\b/i, "4": /\bfour\b/i, "5": /\bfive\b/i, "6": /\bsix\b/i, "7": /\bseven(?:th)?\b/i, "8": /\beight\b/i, "9": /\bnine\b/i, "10": /\bten\b/i };
/* "a minute" may become "1 minute": extra numbers are fine when the English says them in words */
const LINK = /https?:\/\/\w\S*|(?:^|\s)\/[a-z]{3,}\b|#[a-z]{3,}/g;
const sameNumbers = (e, v, back) => { if (/\b9 to 5\b/.test(e)) v = v.replace(/\b(9|17|5)[:.]00/g, "$1").replace(/\b17\b/, "5"); const a = digits(e).split("|").filter(Boolean), b = digits(v).split("|").filter(Boolean); for (const n of a) { const i = b.indexOf(n); if (i < 0) { if (NUM[n] && NUM[n].test(back)) continue; return false; } b.splice(i, 1); } return b.every(n => NUM[n] && NUM[n].test(e)); };
function repair(code, e, v) {
  if (/[(（]/.test(v) && !/[(]/.test(e)) v = v.replace(/\s*[(（][^()（）]*[)）]/g, "").replace(/\s+([,.!?:;…،؟।])/g, "$1");
  if (code === "th") v = v.replace(/\s*(?:นะ)?(?:ค่ะ|คะ|ครับ)\/(?:นะ)?(?:ค่ะ|คะ|ครับ)/g, ""); /* "ma'am/sir" at the end of Thai sentences: an app speaks without it */
  if (code === "uz") v = v.replace(/\u02bb/g, "\u2018").replace(/\u02bc/g, "\u2019").replace(/[\u0400-\u04ff]/g, c => { const l = UZ[c.toLowerCase()]; return l === undefined ? c : c === c.toLowerCase() ? l : l[0].toUpperCase() + l.slice(1); }); /* Uzbek is written in Latin letters; the model slips into its older Cyrillic spelling, and each letter has one Latin partner */
  for (const [re, by] of SLIP[code] || []) v = v.replace(re, by);
  /* KC's own models keep their names: the word after "KC 1" written out in the local alphabet */
  if (/\bKC 1\b/.test(e)) { v = v.replace(/KC १/g, "KC 1"); for (const [n, w] of [["Max", "மேக்ஸ்|మాక్స్|ಮ್ಯಾಕ್ಸ್|മാക്സ്|मैक्स|म्याक्स|मॅक्स"], ["Mini", "مینی|મીની|מיני|ಮಿನಿ|미니|മിനി|मिनी|மினி|మినీ"]]) if (e.includes("KC 1 " + n)) v = v.replace(new RegExp("(?<=KC 1 )(?:" + w + ")", "g"), n); }
  if (SPELT[code] && /\bKC\b/.test(e + " " + (CLEAR[e] || "")) && !/\bKC\b/.test(v)) v = v.replace(SPELT[code], "KC");
  if (PRO.test(e) && !PRO.test(v) && PLAN[code]) v = v.replace(PLAN[code], "Pro");
  if (PRO.test(e) && !PRO.test(v) && KIND[code]) v = v.replace(KIND[code], (m, w) => (m[0] !== m[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w) + " Pro");
  for (const n in SPELL[code] || {}) if (new RegExp("\\b" + n + "\\b").test(e) && !v.includes(n)) v = v.replace(new RegExp("(?<![\\p{L}\\p{M}])" + SPELL[code][n] + "(?!\\p{M})[\\u200c\\u200d]?(?=(\\p{L}?))", "gu"), (m, x) => n + (x ? ({ ne: " ", mr: " ", kn: " ", ml: "-", ta: "-", fa: " " })[code] || "" : "")); /* the name of the plan stays Pro in every language */
  if (/\bKC\b/.test(e) && !/company/i.test(e)) for (const [re, by] of CO) v = v.replace(re, by);
  return v;
}
/* back: what the text means, in English again. It proves a number that the language writes as a word ("una volta al giorno" = once a day) */
export function check(code, k, raw, back = "") {
  let e = k.trim(), v = repair(code, e, String(raw || "").trim()); if (!v) return ["", "empty"];
  if (/^\S+(?: \S+)?$/.test(e) && /[\n;]/.test(v)) v = v.split(/\s*[\n;]\s*/)[0]; /* one word or two: the model lists several, the usual one first */
  v = v.replace(/\.\.\.$/, "…").replace(/\s?\.{2,}…$/, "…"); if (!/["“«„]/.test(e)) v = v.replace(/(\p{L}?)["“”„«»]+(\p{L}?)/gu, (m, x, y) => x && y ? m : x + y); /* the model likes to put quotes and full stops */
  if (!/[.!?:…]$/.test(e)) v = v.replace(/[.。।։።၊။៖]+$/, ""); if (/:$/.test(e) && !/[:：፦]$/.test(v)) v += ":"; if (/…$/.test(e) && !/…$/.test(v)) v += "…"; v = v.trim(); v = v.replace(/[.。।](?=[:：…]$)/, "");
  if (v.includes("\n") && !e.includes("\n")) return [v, "more lines"];
  if (list(e, /\{\d\}/g) !== list(v, /\{\d\}/g)) return [v, "placeholder"];
  if (list(e, /<\/?[a-z][^>]*>/gi) !== list(v, /<\/?[a-z][^>]*>/gi)) return [v, "tag"];
  if (list(e, LINK) !== list(v, LINK)) return [v, "link"];
  if (!sameNumbers(e, v, back)) return [v, "number"];
  for (const n of new Set(e.match(HARD) || [])) if (!v.includes(n)) return [v, "name " + n];
  if (PRO.test(e) && !PRO.test(v)) return [v, "name Pro"];
  if (/\bKC\b/.test(e) && !/company/i.test(e) && COMPANY.test(v)) return [v, "company"];
  if (!/dollar|euro|rupee|pound|[$€£₹]/i.test(e) && MONEY.test(v)) return [v, "currency"]; /* {1} already carries its own sign: "$5 won" is a wrong price */
  if (/[(]/.test(v) && !/[(]/.test(e)) return [v, "note"];
  /* two answers instead of one: "Retreat / withdrawal", "failed; not successful", "accepted/a" (in Greek ; is the question mark) */
  if ((/\//.test(v) && !/\//.test(e)) || (/;/.test(v) && !/[;,.]/.test(e) && code !== "el")) return [v, "choice"];
  const letters = v.replace(/<[^>]*>/g, "").replace(KEEP, "").replace(/\{\d\}/g, "").replace(/\p{Script=Latin}{3,}/gu, x => S[code] && e.includes(x) ? "" : x).match(/\p{L}/gu) || [], words = e.replace(KEEP, "").match(/[A-Za-z]{2,}/g) || [];
  if (S[code]) { const own = letters.filter(c => new RegExp("[" + S[code] + "]").test(c)).length; if (words.length && (!own || (letters.length > 2 && own / letters.length < .6))) return [v, "alphabet"]; const odd = letters.filter(c => !new RegExp("[" + S[code] + "]").test(c) && !/\p{Script=Latin}/u.test(c)); if (odd.length) return [v, "alphabet"]; /* a piece of English stuck to a word of the language ("മോഡലുകൾswering"): only whole words of the English text may be there */ if ((v.match(/(?<=[^\P{L}\p{Script=Latin}]\p{M}*)[a-z]{2,}|[A-Za-z]{2,}(?=[^\P{L}\p{Script=Latin}])/gu) || []).some(w => !new RegExp("(?<![A-Za-z])" + w + "(?![a-z])", "i").test(e + " " + (CLEAR[k] || "")))) return [v, "alphabet"]; }
  /* a German or Spanish word in the middle of an Amharic sentence: only Latin words that the English has too, or that everybody writes this way */
  if (S[code]) { const el = e.toLowerCase(); if ((v.match(/\p{Script=Latin}{2,}/gu) || []).some(x => !el.includes(x.toLowerCase()) && !EVERYWHERE.has(x.toLowerCase()))) return [v, "foreign"]; }
  else { if (letters.some(c => !/\p{Script=Latin}/u.test(c))) return [v, "alphabet"]; if (v === e && words.length > 2) return [v, "not translated"]; }
  const cjk = /ko|zh|ja/.test(code) ? .18 : .34; if (e.length > 12 && v.length < e.length * cjk) return [v, "too short"]; if (v.length > Math.max(e.length, (CLEAR[k] || "").length) * 2.6 + 14) return [v, "too long"];
  const w = v.toLowerCase().split(/\s+/), g = {}; for (let i = 0; i + 2 < w.length; i++) { const t = w.slice(i, i + 3).join(" "); if ((g[t] = (g[t] || 0) + 1) > 2) return [v, "repeats"]; } if (/(.)\1{5,}/u.test(v)) return [v, "repeats"];
  const lead = /^\s*/.exec(k)[0], tail = /\s*$/.exec(k)[0]; return [lead + v + tail, ""];
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = phrases(), quick = new Set(JSON.parse(fs.readFileSync(path.join(here, "hand", "words.json"), "utf8")));
  for (const { code } of LIST) { if (codes.length && !codes.includes(code)) continue;
    const H = hand(code), rf = path.join(here, "raw", code + ".json"), raw = fs.existsSync(rf) ? JSON.parse(fs.readFileSync(rf, "utf8")) : {}, bf = path.join(here, "raw", code + ".back.json"), back = fs.existsSync(bf) ? JSON.parse(fs.readFileSync(bf, "utf8")) : {}, out = {}, no = {}; let bad = 0;
    for (const k of quick) if (H[k]) out[k] = H[k]; Object.assign(out, FIX[code] || {});
    if (!ONLY.includes(code)) for (const k of all) { if (out[k] || raw[k] == null || CLEAR[k] === null) continue; const [v, why] = check(code, k, raw[k], back[k] && back[k][0] === raw[k] ? back[k][1] : ""); if (why) { bad++; no[why.split(" ")[0]] = (no[why.split(" ")[0]] || 0) + 1; if (show) console.log("  " + why + " | " + k + " | " + v); } else out[k] = v; }
    /* a text that is in the app already stays until something better replaces it: raw files are thrown away after use */
    if (!ONLY.includes(code)) { const was = load(code); for (const k of all) if (!out[k] && was[k] && CLEAR[k] !== null) { const [v, why] = check(code, k, was[k]); out[k] = why ? was[k] : v; } }
    const body = Object.keys(out).map(k => JSON.stringify(k) + ":" + JSON.stringify(out[k])).join(",\n");
    fs.writeFileSync(path.join(root, "lang", code + ".js"), "/* KC in one more language. The " + Object.keys(H).length + " words people see most were written one by one by an AI; the others come from scripts/translate and passed its checks. */\nwindow.kcLang=window.kcLang||{};kcLang." + code + "={\n" + body + "\n};\nif(window.kcI18n)kcI18n.ready(\"" + code + "\");\n");
    console.log(code, "words", Object.keys(out).length + "/" + all.length, "turned away", bad, JSON.stringify(no));
  }
}
