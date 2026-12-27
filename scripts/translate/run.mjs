/* Turns KC's screen words into one more language with TranslateGemma 12B, a free open model that runs on the build machine:
   no key, no cost, nothing is sent anywhere. Usage: node run.mjs <model file> <code> <English name of the language> <minutes>
   It only translates what lang/<code>.js and hand/<code>.txt do not have yet, and writes raw/<code>.json.
   build.mjs checks that file (names, numbers, placeholders, alphabet) before any of it reaches the app.
   Then it turns every text back into English (raw/<code>.back.json), so that somebody who doesn't know the language sees when the meaning has changed: node back.mjs */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { phrases, have, hand, load } from "./words.mjs"; import { check } from "./build.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)); const [, , file, code, name, minutes = "300"] = process.argv;
const { getLlama, LlamaCompletion } = await import("node-llama-cpp");
const done = have(code); const rawFile = path.join(here, "raw", code + ".json"); fs.mkdirSync(path.dirname(rawFile), { recursive: true });
const raw = fs.existsSync(rawFile) ? JSON.parse(fs.readFileSync(rawFile, "utf8")) : {};
const read = f => JSON.parse(fs.readFileSync(path.join(here, f), "utf8")); const byHand = new Set(read("hand/words.json")), clear = read("clear.json"); /* clear.json: the same label said so that it can only mean one thing; null: stays English. When a wording changes, take the phrase out of raw/ so it is done again */
const fixed = read("hand/fix.json")[code] || {}; /* corrected by hand already */
/* a text in the app that breaks a rule made later is done again, and so is what redo.json names: {"English": ["ko", ...]} or {"English": "all"}. The old one stays in the app until the new one passes */
const redo = fs.existsSync(path.join(here, "redo.json")) ? read("redo.json") : {}, again = k => done[k] && clear[k] && (!["", "number"].includes(check(code, k, done[k])[1]) || [].concat(redo[k] || []).some(c => c === code || c === "all")); /* "number": it may be written as a word, and that was checked when it came in */ /* the same English would only give the same text again */
const todo = phrases().filter(k => (!done[k] || again(k)) && !raw[k] && !byHand.has(k) && !fixed[k] && clear[k] !== null); console.log(code, "phrases to do:", todo.length);
const llama = await getLlama({ gpu: false, build: "never", logLevel: "error" }); const model = await llama.loadModel({ modelPath: file });
const ctx = await model.createContext({ contextSize: 1536, threads: 4, swaFullCache: true }); const c = new LlamaCompletion({ contextSequence: ctx.getSequence() });
/* the wording the model was trained on */
const ask = (t, from = `English (en)`, to = name, id = `${name} (${code})`) => `<start_of_turn>user\nYou are a professional ${from} to ${id} translator. Your goal is to accurately convey the meaning and nuances of the original ${from.replace(/ \(.*/, "")} text while adhering to ${to} grammar, vocabulary, and cultural sensitivities.\nProduce only the ${to} translation, without any additional explanations or commentary. Please translate the following ${from.replace(/ \(.*/, "")} text into ${to}:\n\n\n${t}<end_of_turn>\n<start_of_turn>model\n`;
const start = Date.now(); let n = 0; const LIVE = process.env.WHAT === "live"; /* only turn the machine texts that are in the app already back into English: nothing new is written */
if (LIVE) { const own = new Set(Object.keys(hand(code))), now = load(code); for (const k in raw) delete raw[k]; for (const k of phrases()) if (now[k] && !own.has(k) && !fixed[k]) raw[k] = now[k]; }
else for (const k of todo) {
  if (Date.now() - start > minutes * 60000) { console.log("time is up"); break; }
  const r = await c.generateCompletion(model.tokenize(ask((clear[k] || k).trim()), true), { maxTokens: 60 + k.length, temperature: 0, customStopTriggers: ["<end_of_turn>"] });
  raw[k] = r.trim(); if (++n % 50 === 0) { fs.writeFileSync(rawFile, JSON.stringify(raw, null, 0)); console.log(n, ((Date.now() - start) / n / 1000).toFixed(1) + " s each"); }
}
if (!LIVE) fs.writeFileSync(rawFile, JSON.stringify(raw, null, 0)); console.log("done", n);
const backFile = path.join(here, "raw", code + (LIVE ? ".live.json" : ".back.json")), back = fs.existsSync(backFile) ? JSON.parse(fs.readFileSync(backFile, "utf8")) : {}; let m = 0;
for (const k in back) if (!raw[k]) delete back[k];
for (const k in raw) {
  if (Date.now() - start > minutes * 60000) { console.log("time is up"); break; }
  if (!raw[k] || (back[k] && back[k][0] === raw[k])) continue;
  const r = await c.generateCompletion(model.tokenize(ask(raw[k], `${name} (${code})`, "English", "English (en)"), true), { maxTokens: 60 + k.length, temperature: 0, customStopTriggers: ["<end_of_turn>"] });
  back[k] = [raw[k], r.trim()]; if (++m % 50 === 0) { fs.writeFileSync(backFile, JSON.stringify(back, null, 0)); console.log("back", m); }
}
fs.writeFileSync(backFile, JSON.stringify(back, null, 0)); console.log("back done", m); process.exit(0);
