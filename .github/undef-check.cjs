/* Finds names the app uses but never defines, such as a helper that was renamed or lost in a merge.
   One of those once showed "imageNote is not defined" under every picture KC made, so this runs on every push.
   All classic scripts share one global scope, so they are joined in page order and checked as one. */
const fs = require("fs"), path = require("path");
const { Linter } = require("eslint");
const globals = require("globals");
const R = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(R, "index.html"), "utf8");
const parts = [];
for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
  const at = m[1], body = m[2];
  if (/type="module"|application\/ld/.test(at)) continue;
  const src = /src="([^"?]+)/.exec(at);
  if (src) {
    if (/^(vendor|https?:)/.test(src[1])) continue;
    const p = path.join(R, src[1]);
    if (fs.existsSync(p)) parts.push({ name: src[1], code: fs.readFileSync(p, "utf8") });
  } else parts.push({ name: "index.html inline", code: body });
}
const all = parts.map(p => p.code).join("\n;\n");
/* names set on window or globalThis anywhere (in the page's scripts or ones it loads later) count as defined */
const own = {};
const later = fs.readdirSync(R).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(R, f), "utf8")).join("\n");
for (const m of later.matchAll(/\b(?:window|globalThis|root)\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) own[m[1]] = "writable";
for (const m of all.matchAll(/\b(?:window|globalThis|self|root)\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) own[m[1]] = "writable";
for (const m of all.matchAll(/\b(?:window|globalThis)\[\s*["']([A-Za-z_$][\w$]*)["']\s*\]\s*=(?!=)/g)) own[m[1]] = "writable";
/* libraries loaded from vendor/ or a CDN */
/* module: the CommonJS guard in kc-tools.js. CENTRES: centres.js, loaded on demand (checked with typeof).
   renderMathInElement: KaTeX auto-render. google, AppleID: the sign-in scripts of Google and Apple. */
const libs = ["module", "CENTRES", "renderMathInElement", "google", "AppleID", "pdfjsLib", "mammoth", "XLSX", "JSZip", "puter", "marked", "DOMPurify", "hljs", "katex", "Tesseract", "QRCode"];
for (const l of libs) own[l] = "readonly";
const linter = new Linter({ configType: "flat" });
const msgs = linter.verify(all, [{
  languageOptions: { ecmaVersion: 2024, sourceType: "script", globals: { ...globals.browser, ...own } },
  rules: { "no-undef": "error" }
}]);
/* map a line back to its file */
const starts = []; let line = 1;
for (const p of parts) { starts.push({ name: p.name, from: line }); line += p.code.split("\n").length + 1; }
const where = l => { let s = starts[0]; for (const x of starts) if (x.from <= l) s = x; return `${s.name}:${l - s.from + 1}`; };
const fatal = msgs.filter(m => m.fatal);
const undef = msgs.filter(m => m.ruleId === "no-undef");
for (const m of [...fatal, ...undef]) console.log(`FAIL ${where(m.line)}  ${m.message}`);
console.log(`${parts.length} scripts checked, ${undef.length} undefined names, ${fatal.length} parse errors`);
process.exit(undef.length || fatal.length ? 1 : 0);
