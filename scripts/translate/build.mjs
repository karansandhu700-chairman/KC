/* Puts the hand-written words and the machine's texts of one language together in lang/<code>.js.
   A machine text only gets in when it passes every check below; one that fails stays English, because an
   English button is better than a wrong one. Usage: node build.mjs [code ...]   (no code: every language in list.json)
   --show prints what was turned away. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { phrases, hand } from "./words.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..", ".."); const args = process.argv.slice(2), show = args.includes("--show");
const LIST = JSON.parse(fs.readFileSync(path.join(here, "list.json"), "utf8")), codes = args.filter(a => !a.startsWith("-"));
/* the letters each language is written with; the others use Latin letters */
const S = { ko: "\\uac00-\\ud7af\\u1100-\\u11ff\\u3130-\\u318f", th: "\\u0e00-\\u0e7f", fa: "\\u0600-\\u06ff\\ufb50-\\ufeff", he: "\\u0590-\\u05ff", uk: "\\u0400-\\u04ff", bg: "\\u0400-\\u04ff", sr: "\\u0400-\\u04ff", mk: "\\u0400-\\u04ff", be: "\\u0400-\\u04ff", kk: "\\u0400-\\u04ff", mn: "\\u0400-\\u04ff", ta: "\\u0b80-\\u0bff", te: "\\u0c00-\\u0c7f", kn: "\\u0c80-\\u0cff", ml: "\\u0d00-\\u0d7f", gu: "\\u0a80-\\u0aff", mr: "\\u0900-\\u097f", ne: "\\u0900-\\u097f", el: "\\u0370-\\u03ff\\u1f00-\\u1fff", am: "\\u1200-\\u139f", my: "\\u1000-\\u109f", km: "\\u1780-\\u17ff", si: "\\u0d80-\\u0dff", ka: "\\u10a0-\\u10ff", hy: "\\u0530-\\u058f", lo: "\\u0e80-\\u0eff" };
const KEEP = /\b(?:KC|PDFs?|API|HTML|CSS|CSV|ZIP|JSON|URL|QR|AI|IP|ID|MB|GB|GitHub|Google|Apple|Excel|PowerPoint|WhatsApp|Revolut|Chrome|Safari|Firefox|iPhone|iPad|Android|Windows|Mac|Pro|Canvas|Groq|OpenAI|Anthropic|Claude|Gemini|Mistral|DeepSeek|OpenRouter|Ollama|Llama|Stripe|YouTube|Instagram|Telegram|Python|JavaScript|MCP|SVG|PNG|JPG|MP3|CV)\b/g;
const HARD = /\b(?:KC|PDF|API|HTML|CSV|ZIP|GitHub|WhatsApp|Revolut|MCP)\b/g;
const list = (s, re) => (s.match(re) || []).sort().join("|"), digits = s => (s.replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06f0-\u06f9]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[\u0966-\u096f]/g, c => c.charCodeAt(0) - 0x966).replace(/(\d)[.,\s\u00a0](?=\d{3}\b)/g, "$1").match(/\d+/g) || []).sort().join("|");
export function check(code, k, raw) {
  let v = String(raw || "").trim(), e = k.trim(); if (!v) return ["", "empty"];
  v = v.replace(/\.\.\.$/, "…"); if (!/["“«„]/.test(e)) v = v.replace(/^["“”«»„']+|["“”«»']+$/g, (m, at) => /['’]/.test(m) && /[a-z]/i.test(v) ? m : ""); /* the model likes to put quotes and full stops */
  if (!/[.!?:…]$/.test(e)) v = v.replace(/[.。।։።၊။៖]+$/, ""); if (/:$/.test(e) && !/[:：፦]$/.test(v)) v += ":"; if (/…$/.test(e) && !/…$/.test(v)) v += "…"; v = v.trim(); v = v.replace(/[.。।](?=[:：…]$)/, "");
  if (v.includes("\n") && !e.includes("\n")) return [v, "more lines"];
  if (list(e, /\{\d\}/g) !== list(v, /\{\d\}/g)) return [v, "placeholder"];
  if (list(e, /<\/?[a-z][^>]*>/gi) !== list(v, /<\/?[a-z][^>]*>/gi)) return [v, "tag"];
  if (list(e, /https?:\/\/\S+|\/[a-z]{3,}\b|#[a-z]{3,}/g) !== list(v, /https?:\/\/\S+|\/[a-z]{3,}\b|#[a-z]{3,}/g)) return [v, "link"];
  if (digits(e) !== digits(v)) return [v, "number"];
  for (const n of new Set(e.match(HARD) || [])) if (!v.includes(n)) return [v, "name " + n];
  if (/[(]/.test(v) && !/[(]/.test(e)) return [v, "note"];
  const letters = v.replace(KEEP, "").replace(/\{\d\}/g, "").match(/\p{L}/gu) || [], words = e.replace(KEEP, "").match(/[A-Za-z]{2,}/g) || [];
  if (S[code]) { const own = letters.filter(c => new RegExp("[" + S[code] + "]").test(c)).length; if (words.length && letters.length > 2 && own / letters.length < .6) return [v, "alphabet"]; const odd = letters.filter(c => !new RegExp("[" + S[code] + "]").test(c) && !/\p{Script=Latin}/u.test(c)); if (odd.length) return [v, "alphabet"]; }
  else { if (letters.some(c => !/\p{Script=Latin}/u.test(c))) return [v, "alphabet"]; if (v === e && words.length > 2) return [v, "not translated"]; }
  const cjk = /ko|zh|ja/.test(code) ? .18 : .34; if (e.length > 12 && v.length < e.length * cjk) return [v, "too short"]; if (v.length > e.length * 2.6 + 14) return [v, "too long"];
  const w = v.toLowerCase().split(/\s+/), g = {}; for (let i = 0; i + 2 < w.length; i++) { const t = w.slice(i, i + 3).join(" "); if ((g[t] = (g[t] || 0) + 1) > 2) return [v, "repeats"]; } if (/(.)\1{5,}/u.test(v)) return [v, "repeats"];
  const lead = /^\s*/.exec(k)[0], tail = /\s*$/.exec(k)[0]; return [lead + v + tail, ""];
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = phrases(), quick = new Set(JSON.parse(fs.readFileSync(path.join(here, "hand", "words.json"), "utf8")));
  for (const { code } of LIST) { if (codes.length && !codes.includes(code)) continue;
    const H = hand(code), rf = path.join(here, "raw", code + ".json"), raw = fs.existsSync(rf) ? JSON.parse(fs.readFileSync(rf, "utf8")) : {}, out = {}, no = {}; let bad = 0;
    for (const k of quick) if (H[k]) out[k] = H[k];
    for (const k of all) { if (out[k] || raw[k] == null) continue; const [v, why] = check(code, k, raw[k]); if (why) { bad++; no[why.split(" ")[0]] = (no[why.split(" ")[0]] || 0) + 1; if (show) console.log("  " + why + " | " + k + " | " + v); } else out[k] = v; }
    const body = Object.keys(out).map(k => JSON.stringify(k) + ":" + JSON.stringify(out[k])).join(",\n");
    fs.writeFileSync(path.join(root, "lang", code + ".js"), "/* KC in one more language. The " + Object.keys(H).length + " words people see most were written one by one by an AI; the others come from scripts/translate and passed its checks. */\nwindow.kcLang=window.kcLang||{};kcLang." + code + "={\n" + body + "\n};\nif(window.kcI18n)kcI18n.ready(\"" + code + "\");\n");
    console.log(code, "words", Object.keys(out).length + "/" + all.length, "turned away", bad, JSON.stringify(no));
  }
}
