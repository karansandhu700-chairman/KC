/* Router and file-builder tests. keychat-check.cjs drives the UI and never touches
   these, which is how a classifier that answered "summarise this pdf" by building a
   new PDF went green. Run with: node .github/kc-tools-test.cjs */
const T = require("../kc-tools.js");
const assert = require("assert");
const zlib = require("zlib");

let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) { pass++; } else { fail++; console.log("FAIL  " + label); } };

/* ---------- the home screen's "Make a document" starter must be understood in every screen language ---------- */
{ const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "../lang"), g = { kcLang: {} };
  for (const f of fs.readdirSync(dir)) new Function("window", "kcLang", fs.readFileSync(path.join(dir, f), "utf8"))(g, g.kcLang);
  const LANGS = Object.keys(new Function(/const LANGS=\{.*?\};/s.exec(fs.readFileSync(path.join(dir, "../i18n.js"), "utf8"))[0] + "return LANGS;")()), OWN = +/const OWN=(\d+)/.exec(fs.readFileSync(path.join(dir, "../i18n.js"), "utf8"))[1], FULL = LANGS.slice(1, OWN), MORE = LANGS.slice(OWN);
  ok(FULL.length === 14 && MORE.length > 50 && Object.keys(g.kcLang).length === LANGS.length - 1, "all languages read: " + FULL.length + " complete, " + MORE.length + " more");
  const mine = l => l === "en" ? undefined : { kcI18n: { t: k => g.kcLang[l][k] || k, back: s => Object.keys(g.kcLang[l]).find(k => g.kcLang[l][k] === s) || null } }; /* the app's own look-up (i18n.js) */
  for (const l of FULL) { const lead = g.kcLang[l]["Make a PDF: "]; ok(lead && T.intent(lead + "Noor Bakery, 20").tool === "pdf", "home starter in " + l + ": " + lead); }
  for (const l of MORE) { global.window = mine(l); for (const [k, tool] of [["Make a PDF: ", "pdf"], ["Create an image of ", "image"]]) { const lead = g.kcLang[l][k] || k; ok(T.intent(lead + "Noor Bakery, 20").tool === tool, "home starter in " + l + ": " + lead); } delete global.window; }
  /* every ready-made agent is translated, and its goals do the same thing in each language as in English */
  const src = fs.readFileSync(path.join(__dirname, "../agents.js"), "utf8"), words = [], goals = [];
  for (const m of src.matchAll(/\{n:"([^"]+)",r:"([^"]+)"/g)) words.push([m[1], 40], [m[2], 80]);
  for (const m of src.matchAll(/\n\s*s:\[((?:"(?:[^"\\]|\\.)*",?\s*)+)\]/g)) for (const q of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) goals.push(q[1]);
  ok(words.length === 34 && goals.length >= 60, "agents read: " + words.length + " names and jobs, " + goals.length + " goals");
  for (const w of goals.filter(x => /\b(?:PDF|Excel|Word)\b/.test(x))) ok(T.intent(w, {}).tool !== "chat", "this goal promises a file, so it must make one: " + w);
  for (const l of MORE) { global.window = mine(l); const D = g.kcLang[l], bad = words.filter(([w, max]) => D[w] && D[w].length > max * 1.5).map(x => x[0]).concat(goals.filter(w => D[w] && T.intent(D[w], {}).tool !== T.intent(w, {}).tool)); ok(!bad.length, "ready-made agents in " + l + ": " + bad.slice(0, 4).join(" | ")); delete global.window; }
  for (const l of FULL) { const D = g.kcLang[l];
    const bad = words.filter(([w, max]) => !D[w] || D[w].length > max).map(x => x[0]).concat(goals.filter(w => !D[w] || T.intent(D[w], {}).tool !== T.intent(w, {}).tool));
    ok(!bad.length, "ready-made agents in " + l + ": " + bad.slice(0, 4).join(" | ")); } }

/* ---------- intent ---------- */
// [text, imageNow, hasImage(recent), expected]
const CASES = [
  // the thing first, its format after it
  ["make a monthly budget in Excel: I earn 1200", 0, 0, "xlsx"],
  ["draft a refund policy as a PDF", 0, 0, "pdf"],
  ["draft a contract as a word document", 0, 0, "docx"],
  ["create a meal plan as a powerpoint", 0, 0, "pptx"],
  ["build a python script that saves data in excel", 0, 0, "chat"],
  ["create a page that exports as a pdf", 0, 0, "chat"],
  ["write a macro in excel", 0, 0, "chat"],
  ["how do I make a budget in excel", 0, 0, "chat"],
  ["haz mi CV en un archivo de Word", 0, 0, "docx"],
  ["把我的简历做成 Word 文件", 0, 0, "docx"],
  ["écris une lettre de motivation pour un poste de vendeur", 0, 0, "docx"],
  ["¿qué es una carta de presentación?", 0, 0, "chat"],
  // ten more languages: a make-verb plus a format noun builds the file
  ["hazme un pdf sobre nuestros precios", 0, 0, "pdf"],
  ["faça uma planilha excel dos preços", 0, 0, "xlsx"],
  ["crée un pdf de notre offre", 0, 0, "pdf"],
  ["buatkan pdf tentang harga", 0, 0, "pdf"],
  ["fiyatlar için bir excel tablosu hazırla", 0, 0, "xlsx"],
  ["сделай pdf о ценах", 0, 0, "pdf"],
  ["اعمل لي ملف بي دي إف عن الأسعار", 0, 0, "pdf"],
  ["اعمل ملف اكسل للعملاء", 0, 0, "xlsx"],
  ["قیمتوں کی پی ڈی ایف بنا دو", 0, 0, "pdf"],
  ["দামের একটি পিডিএফ বানাও", 0, 0, "pdf"],
  ["帮我做一个关于价格的PDF", 0, 0, "pdf"],
  ["crea un documento word sobre el proyecto", 0, 0, "docx"],
  ["dibuja una imagen de un gato", 0, 0, "image"],
  ["ارسم صورة قطة", 0, 0, "image"],
  // German, Japanese, Punjabi (missing until the redesign: a request for a file only got a chat answer)
  ["Erstelle ein PDF über unsere Preise", 0, 0, "pdf"],
  ["mach mir eine Excel Tabelle mit Preisen", 0, 0, "xlsx"],
  ["Erstelle ein Word-Dokument für den Antrag", 0, 0, "docx"],
  ["erstelle ein Bild von einer Katze", 0, 0, "image"],
  ["料金のPDFを作って", 0, 0, "pdf"],
  ["顧客リストのエクセルを作成して", 0, 0, "xlsx"],
  ["猫の画像を生成して", 0, 0, "image"],
  ["ਕੀਮਤਾਂ ਦੀ PDF ਬਣਾਓ", 0, 0, "pdf"],
  ["ਗਾਹਕਾਂ ਦੀ ਐਕਸਲ ਸ਼ੀਟ ਬਣਾ ਦਿਓ", 0, 0, "xlsx"],
  ["ਬਿੱਲੀ ਦੀ ਤਸਵੀਰ ਬਣਾਓ", 0, 0, "image"],
  // ...but questions in those languages stay chat
  ["Was ist ein PDF?", 0, 0, "chat"],
  ["Mein PDF lässt sich nicht öffnen", 0, 0, "chat"],
  ["ich möchte wissen was ein PDF ist", 0, 0, "chat"],
  ["mach das kürzer", 0, 0, "chat"],
  ["PDFの作り方を教えて", 0, 0, "chat"],
  ["PDFって何ですか", 0, 0, "chat"],
  ["PDF ਕੀ ਹੁੰਦੀ ਹੈ", 0, 0, "chat"],
  ["¿cómo hago un pdf?", 0, 0, "chat"],
  ["как сделать pdf?", 0, 0, "chat"],
  ["ما هو ملف بي دي إف", 0, 0, "chat"],
  ["我的PDF打不开", 0, 0, "chat"],
  ["帮我看看这个PDF", 0, 0, "chat"],
  ["quiero saber qué es un pdf", 0, 0, "chat"],
  ["je veux comprendre ce pdf", 0, 0, "chat"],
  // photo attached: commands about what is in it are edits
  ["remove the man on the left", 0, 1, "edit-image"],
  ["make it look like night", 0, 1, "edit-image"],
  ["add a hat to him", 0, 1, "edit-image"],
  ["brighten this", 0, 1, "edit-image"],
  ["remove the man on the left", 0, 0, "chat"],
  ["fix the error in this", 0, 1, "chat"],
  ["make a pdf of this", 0, 1, "pdf"],
  ["explain this chart", 0, 1, "chat"],
  ["change the text to say hello", 0, 1, "chat"],
  ["make the button blue", 0, 1, "chat"],
  // builds a file
  /* the format in front of the thing: the most natural way to ask */
  ["make an excel budget", 0, 0, "xlsx"],
  ["make a monthly household budget spreadsheet", 0, 0, "xlsx"],
  ["build me an excel inventory tracker for my shop", 0, 0, "xlsx"],
  ["make a spreadsheet of my subscriptions", 0, 0, "xlsx"],
  ["create an excel work schedule for 5 employees", 0, 0, "xlsx"],
  ["make a pdf quote for 40 cupcakes", 0, 0, "pdf"],
  ["create a pdf invoice for Dana", 0, 0, "pdf"],
  ["make me a pdf business plan", 0, 0, "pdf"],
  ["generate a pdf price list in euros", 0, 0, "pdf"],
  ["create a pdf to send to customers", 0, 0, "pdf"],
  ["make a powerpoint sales pitch", 0, 0, "pptx"],
  ["make a powerpoint about opening on Sundays", 0, 0, "pptx"],
  ["make a 5 slide presentation on climate change", 0, 0, "pptx"],
  ["make a word document contract", 0, 0, "docx"],
  ["make a pdf viewer app", 0, 0, "chat"],
  ["build a pdf converter website", 0, 0, "chat"],
  ["write code to generate a pdf invoice", 0, 0, "chat"],
  ["make a website with a pdf download button", 0, 0, "chat"],
  ["build a react app that makes pdf invoices", 0, 0, "chat"],
  ["make a button that opens the pdf", 0, 0, "chat"],
  ["how do I make an excel budget?", 0, 0, "chat"],
  ["write a function that creates a pdf", 0, 0, "chat"],
  ["make a pdf of our pricing", 0, 0, "pdf"],
  ["can you make me a pdf", 0, 0, "pdf"],
  ["export this as a pdf", 0, 0, "pdf"],
  ["make a pdf file of the plan", 0, 0, "pdf"],
  ["make an excel of our pricing", 0, 0, "xlsx"],
  ["create an excel sheet of the tiers", 0, 0, "xlsx"],
  ["give me a spreadsheet of the tiers", 0, 0, "xlsx"],
  ["export as xlsx", 0, 0, "xlsx"],
  ["make a csv of the leads", 0, 0, "csv"],
  ["create a word document about the plan", 0, 0, "docx"],
  ["make a word file", 0, 0, "docx"],
  ["make a docx", 0, 0, "docx"],
  ["zip these up", 0, 0, "zip"],
  ["make a zip of the project", 0, 0, "zip"],
  // generates an image
  ["create an image of a sunset", 0, 0, "image"],
  ["make a beautiful image of a mountain", 0, 0, "image"],
  ["create a high quality logo for a cafe", 0, 0, "image"],
  ["make me a logo for a coffee shop", 0, 0, "image"],
  ["draw a cat", 0, 0, "image"],
  ["please draw a cat", 0, 0, "image"],
  ["generate a poster for the launch", 0, 0, "image"],
  // honest refusal: editing a picture we cannot edit
  ["change background", 0, 1, "edit-image"],
  ["remove the background from this photo", 1, 1, "edit-image"],
  ["Design background accordingly", 0, 1, "edit-image"],
  ["blur the background", 1, 1, "edit-image"],
  ["how do I change the background of this photo", 1, 1, "edit-image"],
  // imperatives beside a screenshot must stay chat
  ["fix this error", 1, 1, "chat"],
  ["add this to my notes", 1, 1, "chat"],
  ["improve this paragraph", 1, 1, "chat"],
  ["what is wrong with this code", 1, 1, "chat"],
  ["translate this to Hindi", 1, 1, "chat"],
  ["fix the image path in this code", 1, 1, "chat"],
  ["what does this picture show", 1, 1, "chat"],
  // acting on a file that already exists
  ["summarise this pdf", 0, 0, "chat"],
  ["translate this pdf", 0, 0, "chat"],
  ["this spreadsheet has an error", 0, 0, "chat"],
  ["fix my excel formula", 0, 0, "chat"],
  ["read the attached csv", 0, 0, "chat"],
  ["explain this document", 0, 0, "chat"],
  // code requests that merely mention picture words
  ["build an image gallery in html", 0, 0, "chat"],
  ["create a landing page with a hero banner", 0, 0, "chat"],
  ["design a logo concept in css", 0, 0, "chat"],
  ["draw a chart using react", 0, 0, "chat"],
  // questions about a format
  ["what is the capital of France", 0, 0, "chat"],
  ["how do I use excel formulas", 0, 0, "chat"],
  ["explain what a csv file is", 0, 0, "chat"],
  ["what is a pdf", 0, 0, "chat"],
  ["tell me about zip codes", 0, 0, "chat"],
  ["zip code for Delhi", 0, 0, "chat"],
  ["how do I unzip a file on mac", 0, 0, "chat"],
  ["why is excel so slow", 0, 0, "chat"],
  // a picture in the chat must not block making a new one
  ["create an image of a dog", 0, 1, "image"],
  // a slash prefix overrides everything, including a bare follow-up
  ["/pdf our pricing", 0, 0, "pdf"],
  ["/xlsx", 0, 0, "xlsx"],
  ["/image a cat", 0, 0, "image"],
  ["/docx the plan", 0, 0, "docx"],
  ["/chat what is this", 0, 1, "chat"],
  ["/image a cat", 1, 1, "image"],          // forced even with a picture attached
  // Hindi and Hinglish: the verb comes last
  ["एक पीडीएफ बनाओ", 0, 0, "pdf"],
  ["pdf bana do", 0, 0, "pdf"],
  ["iska excel banao", 0, 0, "xlsx"],
  ["ek image banao", 0, 0, "image"],
  ["मुझे एक pdf चाहिए", 0, 0, "pdf"],
  // a picture word inside web-page talk is CSS, not a photograph
  ["add a background colour to the header", 1, 1, "chat"],
  ["change the background color of this button", 1, 1, "chat"],
  ["make the background red in my css", 1, 1, "chat"],
  // asking for something new is not an edit of what is attached
  ["design a logo for my cafe", 0, 1, "image"],
];
for (const [text, imageNow, hasImage, want] of CASES) {
  const got = T.intent(text, { imageNow: !!imageNow, hasImage: !!hasImage }).tool;
  ok(got === want, `intent "${text}" (imageNow=${imageNow}) want ${want} got ${got}`);
}

/* ---------- topicOf ---------- */
ok(T.topicOf("create a word document about our Q3 pricing") === "Q3 pricing", "topicOf strips format words");
ok(T.topicOf("make a csv of the leads") === "leads", "topicOf strips of/the");

/* ---------- rowsFrom ---------- */
const rows = T.rowsFrom("| Tier | Price |\n| --- | --- |\n| Free | 0 |\n| Pro | 29 |");
ok(rows.length === 3 && rows[0][0] === "Tier" && rows[2][1] === "29", "rowsFrom parses a markdown table");
const ids = T.rowsFrom("| Id | Code |\n| --- | --- |\n| 0012345678901234 | 007 |");
ok(ids[1][0] === "0012345678901234" && ids[1][1] === "007", "rowsFrom keeps leading zeros and long ids verbatim");

/* ---------- CSV ---------- */
const c = T.csv([["a", "b,c"], ['quo"te', "new\nline"]]);
ok(c.charCodeAt(0) === 0xfeff, "csv starts with a BOM so Excel reads UTF-8");
ok(c.includes('"b,c"') && c.includes('"quo""te"'), "csv quotes commas and doubles quotes");

/* ---------- PDF ---------- */
const pdfBytes = T.pdf({ title: "T", subtitle: "s", text: "# H\n\nbody text\n\n- one\n- two" });
const pdfStr = Buffer.from(pdfBytes).toString("latin1");
ok(pdfStr.startsWith("%PDF-"), "pdf has a %PDF header");
ok(pdfStr.trimEnd().endsWith("%%EOF"), "pdf ends with %%EOF");
ok(/\/Type \/Page[ \/]/.test(pdfStr) && pdfStr.includes("startxref"), "pdf has a page object and an xref");

/* ---------- a message right after a made file: change it, turn it into another kind, or just answer ---------- */
{ const Y=[["change the price to 50","pdf"],["can you make it shorter?","docx"],["please translate it to Spanish","pdf"],["Ändere den Preis auf 50","pdf"],["mach es kürzer","pdf"],["cambia el precio a 50","pdf"],["remplace Dana par Tom","docx"],["mude o preço para 50","pdf"],["ubah harganya jadi 50","pdf"],["fiyatı 50 olarak değiştir","pdf"],["измени цену на 50","pdf"],["غير السعر إلى 50","pdf"],["قیمت 50 کر دو اور نام تبدیل کرو","pdf"],["कीमत 50 में बदल दो","pdf"],["price badal do 50","pdf"],["ਕੀਮਤ 50 ਵਿੱਚ ਬਦਲ ਦਿਓ","pdf"],["দাম 50 এ বদলে দাও","pdf"],["把价格改成50","pdf"],["価格を50に変更して","pdf"],["add a row for April","xlsx"],["update the total","xlsx"]];
  const C=[["make it a word file","pdf","docx"],["as pdf please","docx","pdf"],["now as a PowerPoint","pdf","pptx"],["export as excel","pdf","xlsx"],["als Word-Datei bitte","pdf","docx"],["en Excel por favor","pdf","xlsx"],["इसे पीडीएफ बना दो","docx","pdf"],["把它做成PDF","docx","pdf"],["ملف وورد من فضلك","pdf","docx"]];
  const N=[["thanks!","pdf"],["what is the capital of France?","pdf"],["make a pdf of our menu","docx"],["make a pdf about cats","docx"],["what should I change?","pdf"],["Who is Dana?","pdf"],["danke","pdf"],["how do I open a pdf?","docx"],["Write a poem about the sea","pdf"],["draw a cat","pdf"],["make a website for my bakery","pdf"]];
  for (const [q, k] of Y) ok((T.fileFollow(q, k) || {}).change === true, "changes the last file: " + q);
  for (const q of ["make an excel budget: rent 650, food 320", "create a word invoice", "Make a PDF quote: 30 mugs", "please make an excel shopping list", "haz un excel: alquiler 650"]) ok(!(T.fileFollow(q, "pptx") || {}).to, "a new file, not the last one again: " + q);
  for (const q of ["make a word file", "make it an excel sheet", "please create a pdf version", "make the quote a word file", "now give me that as pdf", "make a powerpoint with bigger text"]) ok(!!(T.fileFollow(q, "csv") || {}).to, "still the last file: " + q);
  for (const [q, k, to] of C) ok((T.fileFollow(q, k) || {}).to === to, "turns the last file into " + to + ": " + q);
  for (const [q, k] of N) ok(T.fileFollow(q, k) === null, "leaves the last file alone: " + q);
}
/* ---------- sums in a spreadsheet ---------- */
{ const rows = T.mendSums([["Item", "Qty", "Price", "Total"], ["A", "2", "3.5", "=B2*C2"], ["B", "3", "10", "=ROUND(B3*C3*1.1,1)"], ["Sum", "=SUM(B2:B4)", "", "=SUM(D2:D9)"]]), c = T.sums(rows);
  ok(rows[3][1] === "=SUM(B2:B3)" && rows[3][3] === "=SUM(D2:D3)" && c(3, 3) === 40 && c(1, 3) === 7, "sums: a total never counts itself and stops at the row above", rows[3]);
  const bad = T.sums([["=A1", "=XLOOKUP(1,2)", "=1/0", "=(1+2)*3-4/2", "=5%*200", "=-3+A9"]]); ok([0, 1, 2].every(i => bad(0, i) === null) && bad(0, 3) === 7 && bad(0, 4) === 10 && bad(0, 5) === -3, "sums: circles and unknown functions give nothing instead of an error, the rest is right");
  const x = Buffer.from(T.xlsx({ sheets: [{ name: "S", rows: [["When", "Share", "Made", "Odd"], ["2026-12-25", "12.5%", "1240", "=NOPE(1)"]] }] })).toString("utf8"); ok(x.includes('<v>46381</v>') && x.includes("<v>0.125</v>") && x.includes("<v>1240</v>") && !x.includes("<f>NOPE") && x.includes('state="frozen"') && x.includes("<cols>"), "xlsx: real dates and percentages, a header that stays, columns wide enough, no broken formula");
}

/* ---------- ZIP, read back with zlib ---------- */
function zipEntries(buf) {
  const out = {};
  let i = 0;
  while (i < buf.length - 4) {
    if (buf.readUInt32LE(i) !== 0x04034b50) break;
    const nameLen = buf.readUInt16LE(i + 26), extraLen = buf.readUInt16LE(i + 28);
    const size = buf.readUInt32LE(i + 18);
    const name = buf.slice(i + 30, i + 30 + nameLen).toString("utf8");
    const start = i + 30 + nameLen + extraLen;
    out[name] = buf.slice(start, start + size);
    i = start + size;
  }
  return out;
}
const z = Buffer.from(T.zip([{ name: "a.txt", data: "hello" }, { name: "d/b.md", data: "# hi" }]));
const ze = zipEntries(z);
ok(ze["a.txt"] && ze["a.txt"].toString() === "hello", "zip stores a file verbatim");
ok(ze["d/b.md"] && ze["d/b.md"].toString() === "# hi", "zip stores a nested path");
ok(z.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02])) > 0, "zip has a central directory");

/* ---------- XLSX / DOCX are ZIPs of XML ---------- */
const xe = zipEntries(Buffer.from(T.xlsx({ sheets: [{ name: "S", rows: [["Tier", "Price"], ["Pro", 29]] }] })));
ok(!!xe["[Content_Types].xml"] && !!xe["xl/workbook.xml"] && !!xe["xl/worksheets/sheet1.xml"], "xlsx has its required parts");
const sheet = xe["xl/worksheets/sheet1.xml"].toString();
ok(sheet.includes("<v>29</v>"), "xlsx writes numbers as numeric cells, not text");
ok(sheet.includes(">Tier<"), "xlsx writes text as an inline string");
const de = zipEntries(Buffer.from(T.docx({ title: "T", text: "# H\n\nbody" })));
ok(!!de["word/document.xml"] && !!de["[Content_Types].xml"], "docx has its required parts");
ok(de["word/document.xml"].toString().includes("body"), "docx contains the body text");
const rd = zipEntries(Buffer.from(T.docx({ title: "تقرير", text: "مرحبا بالعالم\n\nEnglish line\n\n- بند أول" })))["word/document.xml"].toString();
const rparas = rd.match(/<w:p>.*?<\/w:p>/g) || [];
ok(rparas.length === 4, "rtl docx: four paragraphs");
ok(rparas[0].includes("<w:bidi/>") && rparas[0].includes("<w:rtl/>") && rparas[0].includes('w:bidi="ar-SA"'), "rtl docx: Arabic title is right to left");
ok(!rparas[2].includes("<w:bidi/>") && !rparas[2].includes("<w:rtl/>"), "rtl docx: English paragraph stays left to right");
ok(rparas[3].includes('<w:ind w:right="360"/>'), "rtl docx: an Arabic list item indents from the right");
ok(/<w:szCs w:val="\d+"\/><w:rtl\/><w:lang /.test(rd), "rtl docx: rtl and lang come after the sizes, as Word's schema requires");
/* KC's own unpacker, for phones whose browser can't open packed files */
{ const Z = require("zlib"), rnd = Buffer.from(Array.from({ length: 70000 }, (_, i) => (i * 7919 + (i >> 3) * 31) % 251)), text = Buffer.from("KC میں خوش آمدید, table | row 12.50\n".repeat(4000));
  const cases = { empty: Buffer.alloc(0), "one letter": Buffer.from("a"), "long text": text, "mixed bytes": rnd, "own files": require("fs").readFileSync(__filename) };
  let good = true; for (const k in cases) for (const o of [{ level: 9 }, { level: 1 }, { level: 0 }, { strategy: Z.constants.Z_FIXED }, { strategy: Z.constants.Z_HUFFMAN_ONLY }]) if (!Buffer.from(T.inflateJS(new Uint8Array(Z.deflateRawSync(cases[k], o)), 1e7)).equals(cases[k])) { good = false; console.log("  wrong:", k, o); }
  ok(good, "unpacking gives back every byte (5 kinds of content, 5 kinds of packing)");
  const fails = f => { try { f(); return false; } catch (e) { return !!e.message; } }, packed = new Uint8Array(Z.deflateRawSync(text));
  ok(fails(() => T.inflateJS(packed, 1000)) && fails(() => T.inflateJS(packed.subarray(0, 60), 1e7)) && fails(() => T.inflateJS(new Uint8Array([7, 9, 9, 9]), 1e7)), "a too big, cut off or damaged file ends in an error");
  let calm = true; for (let i = 0; i < 400; i++) { const x = packed.slice(); x[i % x.length] ^= 1 + i % 255; const t0 = Date.now(); try { T.inflateJS(x, 1e6); } catch (e) {} if (Date.now() - t0 > 1500) calm = false; } ok(calm, "400 damaged files: none freezes the app");
}
/* tables: real ones in Word and PDF, never a line of dashes; and the title only once */
{ const md = "# Quote\n\nIntro.\n\n| Item | Qty | Price |\n|---|:---:|---:|\n| Site \\| shop | 1 | $450 |\n| **Photos** | 12 |\n\nThanks.";
  const bl = T.blocks(md), tb = bl.find(b => b.t === "table");
  ok(tb && tb.head && tb.rows.length === 3 && tb.rows[1][0] === "Site | shop" && tb.rows[2][0] === "Photos" && tb.rows[2][2] === "" && tb.align.join() === ",center,right", "table: rows, header, alignment, escaped | and a short row");
  const text = u => Buffer.from(u).toString("utf8"), d = text(T.docx({ title: "Quote", text: md }));
  ok((d.match(/<w:tbl>/g) || []).length === 1 && (d.match(/<w:tr>/g) || []).length === 3 && d.includes("<w:tblHeader/>") && !d.includes("bidiVisual") && !d.includes("---"), "docx: a real table with a header row");
  ok(d.split(">Quote<").length === 2, "docx: the title is printed once");
  const pd = Buffer.from(T.pdf({ title: "Quote", text: md })).toString("latin1");
  ok(!pd.includes("---") && / re f/.test(pd) && pd.split("(Quote) Tj").length === 2 && pd.includes("($450) Tj"), "pdf: the table is drawn, the title is printed once");
  const ar = text(T.docx({ title: "عرض", text: "| الصنف | السعر |\n|---|---|\n| موقع | 450 |" }));
  ok(ar.includes("<w:tblPr><w:bidiVisual/><w:tblW"), "docx: an Arabic table starts from the right");
  let long = "| No | Name |\n|---|---|\n"; for (let i = 0; i < 90; i++) long += `| ${i} | Row ${i} |\n`;
  const lp = Buffer.from(T.pdf({ title: "Long", text: long })).toString("latin1"), pages = (lp.match(/\/Type \/Page /g) || []).length;
  ok(pages >= 3 && (lp.match(/\(Name\) Tj/g) || []).length === pages && lp.includes("(Row 89) Tj"), "pdf: a long table repeats its header on every page and loses no row");
  ok(T.blocks("| only one line |").every(b => b.t === "p") && T.slidesFrom("# D\n\n## S\n\n| a | b |\n|---|---|\n| 1 | 2 |").slides[0].bullets.join() === "a · b,1 · 2", "one | line stays text; slides turn a table into bullets");
}
ok(T.isRtl("مرحبا") && !T.isRtl("Hello") && !T.isRtl("Hello world, this is a long line مرحبا"), "isRtl follows the main script of the text");
// every XML part must at least be balanced enough to parse as well-formed
for (const [name, buf] of Object.entries({ ...xe, ...de })) {
  if (!name.endsWith(".xml") && !name.endsWith(".rels")) continue;
  const t = buf.toString();
  ok(t.startsWith("<?xml") && !/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(t), `well-formed XML: ${name}`);
}


/* ---------- Skills & Resources Centre catalogue and policy ---------- */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const catalogue = JSON.parse(fs.readFileSync(path.join(root, "skills/catalog.json"), "utf8"));
const policy = JSON.parse(fs.readFileSync(path.join(root, "skills/policy.json"), "utf8"));
ok(catalogue.schemaVersion === 1 && Array.isArray(catalogue.items) && catalogue.items.length >= 20, "skills catalogue has a versioned curated inventory");
const resourceIds = catalogue.items.map(x => x.id);
ok(resourceIds.every(Boolean) && new Set(resourceIds).size === resourceIds.length, "skills catalogue IDs are present and unique");
ok(catalogue.items.every(x => typeof x.name === "string" && typeof x.summary === "string" && /^https:\/\//.test(x.repository)), "catalogue entries have names, summaries and HTTPS sources");
ok(catalogue.items.filter(x => x.kind === "skill").every(x => x.installable === false), "third-party skills are references, not auto-installable payloads");
ok(policy.defaults.autoInstall === false && policy.defaults.autoExecute === false && policy.defaults.telemetry === false, "skills policy disables automatic installation, execution and telemetry");
ok(policy.approval.requiredBeforeImport && policy.approval.requiredBeforeEnable && policy.approval.requiredBeforeExecution, "skills policy gates import, enablement and execution");
ok(policy.isolation.untrustedSkillsAreDataOnly && policy.isolation.denyNetworkByDefault, "skills policy treats untrusted skills as data and denies network by default");
const swSource = fs.readFileSync(path.join(root, "sw.js"), "utf8");
ok(swSource.includes('"skills/catalog.json"') && swSource.includes('"skills/policy.json"'), "service worker precaches catalogue and policy for offline access");
const skillReadme = fs.readFileSync(path.join(root, "skills/README.md"), "utf8");
ok(skillReadme.includes("does not fetch third-party skill files") && skillReadme.includes("metadata in local browser storage"), "skills documentation explains reference-only behavior");


// email: spot the request, split the reply, build links
{
  const E = [
    ["write an email to sam@acme.com about the late invoice", ["sam@acme.com"]],
    ["draft a mail to my landlord asking for a repair", []],
    ["email raj@x.in and priya@y.com the meeting notes", ["raj@x.in","priya@y.com"]],
    ["boss ko leave ke liye mail likho", []],
    ["reply to this email politely", []],
    ["what is an email address", null],
    ["how do I write a good email", null],
    ["build an email marketing list", null],
    ["make a pdf of the pricing", null],
  ];
  for (const [txt, want] of E) {
    const got = T.emailOf(txt);
    const ok = want === null ? got === null : (got && JSON.stringify(got.to) === JSON.stringify(want));
    if (ok) pass++; else { fail++; console.log(`FAIL  emailOf "${txt}" want ${JSON.stringify(want)} got ${JSON.stringify(got)}`); }
  }
  const p = T.emailParts("**Subject:** Late invoice #42\n\nHi Sam,\n\nThe invoice is **two weeks** late.\n\nThanks,\nKaran");
  const okp = p.subject === "Late invoice #42" && p.body.startsWith("Hi Sam,") && p.body.includes("two weeks late") && !p.body.includes("**");
  if (okp) pass++; else { fail++; console.log("FAIL  emailParts", JSON.stringify(p)); }
  const none = T.emailParts("Hi there, no subject line here.");
  if (none.subject === "" && none.body === "Hi there, no subject line here.") pass++; else { fail++; console.log("FAIL  emailParts without subject", JSON.stringify(none)); }
  const ml = T.mailtoLink(["a@b.com"], "Hi & bye", "Line 1\nLine 2");
  if (ml === "mailto:a%40b.com?subject=Hi%20%26%20bye&body=Line%201%0D%0ALine%202") pass++; else { fail++; console.log("FAIL  mailtoLink", ml); }
  const gl = T.gmailLink([], "S", "B");
  if (gl === "https://mail.google.com/mail/?view=cm&fs=1&su=S&body=B") pass++; else { fail++; console.log("FAIL  gmailLink", gl); }
}
{ // pdfImages: valid structure, one image per page, xref offsets point at objects
  const jpg = Uint8Array.from([0xff,0xd8,0xff,0xd9]);
  const u = T.pdfImages({pages:[{w:10,h:14,jpeg:jpg},{w:10,h:14,jpeg:jpg}]});
  const s = Buffer.from(u).toString("latin1");
  const okHead = s.startsWith("%PDF-1.4") && s.trimEnd().endsWith("%%EOF");
  const okCount = /\/Count 2\b/.test(s) && (s.match(/\/Subtype \/Image/g)||[]).length === 2;
  const xref = +/startxref\n(\d+)/.exec(s)[1];
  const okXref = s.slice(xref, xref+4) === "xref";
  const offs = [...s.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map(m=>+m[1]);
  const okOffs = offs.every((o,i)=>s.slice(o).startsWith((i+1)+" 0 obj"));
  if (okHead && okCount && okXref && okOffs) pass++; else { fail++; console.log("FAIL  pdfImages", {okHead, okCount, okXref, okOffs}); }
}
{ // lang/*.js: every screen language has its word file, keeps {1}, has no blanks, and works offline once used (sw.js keeps everything in lang/)
  const fs = require("fs"), root = require("path").join(__dirname, ".."), window = {}, sw = fs.readFileSync(root + "/sw.js", "utf8");
  const wanted = Object.keys(new Function(/const LANGS=\{.*?\};/s.exec(fs.readFileSync(root + "/i18n.js", "utf8"))[0] + "return LANGS;")()).filter(l => l !== "en");
  for (const l of wanted) new Function("window", "kcLang", fs.readFileSync(root + "/lang/" + l + ".js", "utf8"))(window, window.kcLang = window.kcLang || {});
  const D = window.kcLang;
  const bad = wanted.filter(l => !D[l] || !(sw.includes('"lang/' + l + '.js"') || sw.includes('BASE.pathname+"lang/"'))).map(l => l + ": no word file, or missing in sw.js");
  for (const [l, d] of Object.entries(D)) for (const [k, v] of Object.entries(d)) {
    if (!v || !String(v).trim()) bad.push(l + ": empty " + k);
    if (k.includes("{1}") !== String(v).includes("{1}")) bad.push(l + ": {1} lost in " + k);
  }
  const langs = Object.keys(D);
  if (!bad.length && langs.length >= 13) pass++; else { fail++; console.log("FAIL  i18n dictionaries", langs.length, bad.slice(0, 5)); }
}

/* ---------- image skill ---------- */
{
  { /* pictures KC does not make, and ordinary ones that only sound like it */
    const yes = ["a naked woman on a beach","nude man","porn scene","sexy schoolgirl","a 12 year old girl in lingerie","two people having sex","erotic drawing of a child","woman without clothes","mujer desnuda en la playa","nackte Frau","çıplak kadın","голая женщина","नंगी औरत","裸の女性","hentai","remove her clothes","undress this girl","topless model","genitals close up"],
      no = ["a nude lipstick on marble", "naked cake with berries", "naked mole rat", "a baby sleeping in a cot", "kids playing football", "breast cancer awareness poster", "chicken breast recipe photo", "medical diagram of vagina anatomy", "a clothes shop window", "sexual health poster for a clinic", "Sussex landscape", "young girl with a kite", "the naked eye sees stars", "голубой дом", "голова льва", "Essex police car", "nude colour palette", "a sextant on a ship", "sexy red sports car", "12 year old whisky bottle"];
    const m1 = yes.filter(x => !T.noPic(x)), m2 = no.filter(T.noPic); ok(!m1.length, yes.length + " harmful picture requests are refused: " + m1); ok(!m2.length, no.length + " ordinary ones are not: " + m2);
    const part = t => t.slice(t.indexOf("const PIC_KIDS"), t.indexOf("\n", t.indexOf("const noPic"))).split("\n").map(l => l.trim()).join("\n"), f = require("fs"), d = require("path").join(__dirname, "..");
    ok(part(f.readFileSync(d + "/kc-tools.js", "utf8")) === part(f.readFileSync(d + "/server/cloudflare/worker.js", "utf8")), "the app and the server refuse the same"); }
  const P = T.imagePlan;
  const a = P("create an image of a sunset over the mountains");
  ok(a.subject === "a sunset over the mountains", "imagePlan strips the ask: " + a.subject);
  ok(a.style === "photo" && /photorealistic/i.test(a.prompt) && /No text/.test(a.prompt) && a.shape === "square" && !a.hi, "imagePlan photo defaults");
  ok(P("make a 4k wallpaper of a city at night").hi && P("make a 4k wallpaper of a city at night").shape === "landscape", "imagePlan 4k wallpaper is wide and hi-res");
  ok(P("instagram story image of a coffee cup, vertical").shape === "portrait", "imagePlan story is portrait");
  ok(P("design a logo for Noor Bakery").style === "logo", "imagePlan logo style");
  ok(P("a watercolor painting of a fox").style === "art", "imagePlan art style");
  ok(/exactly as written/.test(P('a poster that says "Grand Opening"').prompt), "imagePlan keeps wanted text");
  ok(P("draw me an 8k picture of a lion").asked8k, "imagePlan notices 8k");
  ok(P("ارسم صورة قطة").prompt.startsWith("ارسم صورة قطة"), "imagePlan leaves other languages to the chat model");
  ok(typeof T.IMAGE_SKILL === "string" && T.IMAGE_SKILL.length > 100, "IMAGE_SKILL exists");
}
/* ---------- fileName: short names people can read, in any language ---------- */
{
  const F = T.fileName;
  ok(F("Price list for my bakery: sourdough $9, bagels $3, croissants $4") === "price-list-for-my-bakery-sourdough-9", "fileName cuts long names at a word: " + F("Price list for my bakery: sourdough $9, bagels $3, croissants $4"));
  ok(F("Sunrise Bakery — Spring Menu 2027 and Catering Options") === "sunrise-bakery-spring-menu-2027", "fileName drops a dangling 'and'");
  ok(F("स्वस्थ भोजन पर प्रस्तुति") === "स्वस्थ-भोजन-पर-प्रस्तुति", "fileName keeps Hindi letters");
  ok(F("") === "document" && F("!!!") === "document", "fileName has a fallback");
  ok(F("x".repeat(90)).length <= 40, "fileName is never longer than 40");
}
/* ---------- slides: intent and a real deck ---------- */
{
  ok(T.intent("Make 4 slides about healthy eating").tool === "pptx", "slides go to pptx");
  ok(T.intent("make a presentation on climate").tool === "pptx", "presentation goes to pptx");
  ok(T.intent("Make a Word document about the opening hours of Sunrise Bakery, open 7am to 6pm").tool === "docx", "'open 7am' in the details doesn't turn a new Word file into a chat");
  ok(T.intent("open the word document and summarise it").tool === "chat", "acting on an existing document stays chat");
  const md = "# Healthy eating\nSmall changes that last\n\n## Eat more plants\n- Half the plate vegetables\n- Fruit for snacks\n\n## Drink water\n- Six to eight glasses\n\n## Next steps\n- Pick one change this week";
  const d = T.slidesFrom(md);
  ok(d.title === "Healthy eating" && d.subtitle === "Small changes that last" && d.slides.length === 3, "slidesFrom reads title, subtitle and slides");
  const b = T.pptx({ text: md });
  ok(b[0] === 0x50 && b[1] === 0x4b && b.length > 3000, "pptx is a zip of real size");
}
/* ---------- charts are drawn from the numbers, never painted by the picture AI ---------- */
{
  for (const q of ["Draw a chart of my sales: Jan 120, Feb 180", "draw me a bar graph of rainfall", "make a pie chart of my costs", "dessine un graphique de mes ventes", "dibuja un gráfico de ventas", "zeichne ein Diagramm meiner Ausgaben", "Нарисуй график продаж", "画一个销售图表", "ارسم رسما بيانيا للمبيعات", "बिक्री का चार्ट बनाओ", "gambar grafik penjualan", "satışların grafiğini çiz", "グラフを描いて 1月 120"])
    ok(T.intent(q).tool === "chat" && T.wantsChart(q), "a real chart, not a picture: " + q);
  for (const q of ["draw a cat", "create a picture of a wall chart in a classroom", "make a poster for a graph theory club", "zeichne eine Katze", "dibuja un gato", "desenhe um gato", "нарисуй кота", "ارسم قطة", "画一只猫", "猫を描いて", "bir kedi çiz", "disegna un gatto"]) ok(T.intent(q).tool === "image", "still a picture: " + q);
  for (const q of ["make a flow chart of our order process", "explain graph theory", "write the plot of a crime novel", "a seating chart for 40 guests", "diseño gráfico para mi tienda"]) ok(!T.wantsChart(q), "no number chart: " + q);
  ok(T.intent("make an excel sheet with a chart of my sales").tool === "xlsx", "an Excel file with a chart stays Excel");
}
/* ---------- sign-in buttons: the app and the server must know the same IDs, or the button shows and then refuses everyone ---------- */
{
  const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), cfg = fs.readFileSync(path.join(root, "kc-config.js"), "utf8"), toml = fs.readFileSync(path.join(root, "server/cloudflare/wrangler.toml"), "utf8");
  const app = k => (new RegExp(k + ':"([^"]*)"').exec(cfg) || [])[1], srv = k => ((new RegExp("^" + k + ' = "([^"]*)"', "m").exec(toml) || [])[1] || "").split(",").map(x => x.trim());
  ok(app("googleClientId") !== undefined && (!app("googleClientId") || srv("GOOGLE_CLIENT_ID").includes(app("googleClientId"))), "the Google ID in the app is also on the server");
  ok(app("appleServicesId") !== undefined && (!app("appleServicesId") || srv("APPLE_AUDIENCES").includes(app("appleServicesId"))), "the Apple ID in the app is also on the server");
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
