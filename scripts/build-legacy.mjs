/* Builds the old-phone copy of KC (iPhone 6 / iOS 12 Safari): legacy.html + legacy/*.js.
   The same source, lowered with esbuild to what Safari 12 can parse. Run: node scripts/build-legacy.mjs
   (needs `npm i esbuild` somewhere on the module path, e.g. NODE_PATH=/tmp/legbuild/node_modules). */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const esbuild = require("esbuild");
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const T = { target: ["es2018"], logLevel: "silent" };
const out = path.join(root, "legacy"); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const lowerJs = (code, file) => { try { return esbuild.transformSync(code, { ...T, loader: "js" }).code; } catch (e) { throw new Error(file + ": " + (e.errors? e.errors.map(x=>x.text+" @"+(x.location?x.location.line+":"+x.location.lineText.slice(0,90):"")).join(" | ") : e.message)); } };
const lowerCss = css => esbuild.transformSync(css, { ...T, loader: "css" }).code.replace(/100dvh/g, "100vh").replace(/100dvw/g, "100vw").replace(/(\d+)dvh/g, "$1vh");
const hash = crypto.createHash("sha256");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8"); hash.update(html);
/* 1. every local script the page loads */
const srcs = [...html.matchAll(/<script src="([^"?]+\.js)(\?[^"]*)?"/g)].map(m => m[1]).filter(s => !s.includes("/") && fs.existsSync(path.join(root, s)));
const vendorLocal = [...html.matchAll(/<script src="(vendor\/[^"?]+\.js)(\?[^"]*)?"/g)].map(m => m[1]);
for (const s of srcs) { const code = fs.readFileSync(path.join(root, s), "utf8"); hash.update(code); fs.writeFileSync(path.join(out, s), lowerJs(code, s)); }
/* scripts of KC's own that load on first use (the website builder) */
const LATER_OWN = /(load(?:Script|Again))\("(kc-[^"?\/]+\.js)/g, later = code => [...code.matchAll(LATER_OWN)].map(m => m[2]);
const laterOwn = [...new Set(later(html).concat(...srcs.map(s => later(fs.readFileSync(path.join(root, s), "utf8")))))];
for (const s of laterOwn) { const code = fs.readFileSync(path.join(root, s), "utf8"); hash.update(code); fs.writeFileSync(path.join(out, s), lowerJs(code, s)); }
/* libraries the page loads at start: marked's own build uses syntax Safari 12 can't read, which left answers without any formatting */
fs.mkdirSync(path.join(out, "vendor"));
const vendorLater = ["vendor/pdf.min.js", "vendor/pdf.worker.min.js", "vendor/highlight.min.js", "vendor/pdf-lib/pdf-lib.min.js", "vendor/signature/signature_pad.min.js", "vendor/fsrs/ts-fsrs.umd.js"]; /* loaded when someone opens a PDF, with the first piece of code, or in the PDF tools */
for (const s of vendorLocal.concat(vendorLater)) fs.mkdirSync(path.dirname(path.join(out, s)), { recursive: true }), fs.writeFileSync(path.join(out, s), esbuild.transformSync(fs.readFileSync(path.join(root, s), "utf8"), { ...T, loader: "js", minify: true, legalComments: "inline" }).code);
html = html.replace(/<script src="(vendor\/[^"?]+\.js)/g, '<script src="legacy/$1');
html = html.replace(/<script src="([^"?]+\.js)(\?[^"]*)?"/g, (m, s, q) => srcs.includes(s) ? `<script src="legacy/${s}${q || ""}"` : m);
html = html.replace(LATER_OWN, '$1("legacy/$2');
for (const s of srcs) { const f = path.join(out, s), code = fs.readFileSync(f, "utf8"); if (later(code).length) fs.writeFileSync(f, code.replace(LATER_OWN, '$1("legacy/$2')); }
/* 2. inline scripts and styles */
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => "<script>" + lowerJs(code, "inline script") + "</script>");
for (const s of vendorLater) html = html.split('"' + s + '"').join('"legacy/' + s + '"');
html = html.replace(/<style>([\s\S]*?)<\/style>/g, (m, css) => "<style>" + lowerCss(css) + "</style>");
/* 3. old-Safari helpers first, no redirect loop, no service worker (its file needs a newer Safari) */
html = html.replace(/<script>\s*try\s*\{\s*new Function\("var a;a\?\.b"\)[\s\S]*?<\/script>/, "");
html = html.replace(/<head>/, '<head><script src="legacy/polyfills.js"></script>');
html = html.replace(/navigator\.serviceWorker\.register\("sw\.js"\)\.catch\(\(\)=>\{\}\)/, "void 0").replace(/navigator\.serviceWorker\.register\("sw\.js"\)\.catch\(function\(\)\{\}\)/, "void 0");
fs.writeFileSync(path.join(out, "polyfills.js"), fs.readFileSync(path.join(root, "scripts/legacy-polyfills.js"), "utf8"));
fs.writeFileSync(path.join(root, "legacy.html"), html);
fs.writeFileSync(path.join(out, ".src-hash"), hash.digest("hex"));
console.log("legacy build:", srcs.length + laterOwn.length, "scripts + inline, legacy.html", Math.round(html.length / 1024) + "KB");
