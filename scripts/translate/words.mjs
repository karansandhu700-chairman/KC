/* The words on KC's screens. A phrase counts when at least three of the five hand-made languages below have it. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..", "..");
export function load(code) { const f = path.join(root, "lang", code + ".js"); if (!fs.existsSync(f)) return {}; const window = {}; new Function("window", "kcLang", fs.readFileSync(f, "utf8").replace("window.kcLang=window.kcLang||{};", ""))(window, window.kcLang = {}); return window.kcLang[code] || {}; }
export function phrases() { const n = {}; for (const l of ["de", "es", "fr", "ru", "hi"]) for (const k in load(l)) n[k] = (n[k] || 0) + 1; return Object.keys(n).filter(k => n[k] >= 3); }
/* hand/words.json is the list of the most seen words; hand/<code>.txt has one line for each, written one by one by an AI, not by the translation model */
export function hand(code) { const f = path.join(here, "hand", code + ".txt"); if (!fs.existsSync(f)) return {}; const K = JSON.parse(fs.readFileSync(path.join(here, "hand", "words.json"), "utf8")), L = fs.readFileSync(f, "utf8").replace(/\n+$/, "").split("\n"); if (L.length !== K.length) throw new Error(code + ": " + L.length + " lines, " + K.length + " words"); return Object.fromEntries(K.map((k, i) => [k, L[i].trim()])); }
export function have(code) { return Object.assign({}, load(code), hand(code)); }
