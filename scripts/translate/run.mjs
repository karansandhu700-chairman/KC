/* Turns KC's screen words into one more language with TranslateGemma 12B, a free open model that runs on the build machine:
   no key, no cost, nothing is sent anywhere. Usage: node run.mjs <model file> <code> <English name of the language> <minutes>
   It only translates what lang/<code>.js and hand/<code>.txt do not have yet, and writes raw/<code>.json.
   build.mjs checks that file (names, numbers, placeholders, alphabet) before any of it reaches the app. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { phrases, have } from "./words.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)); const [, , file, code, name, minutes = "300"] = process.argv;
const { getLlama, LlamaCompletion } = await import("node-llama-cpp");
const done = have(code); const rawFile = path.join(here, "raw", code + ".json"); fs.mkdirSync(path.dirname(rawFile), { recursive: true });
const raw = fs.existsSync(rawFile) ? JSON.parse(fs.readFileSync(rawFile, "utf8")) : {};
const read = f => JSON.parse(fs.readFileSync(path.join(here, f), "utf8")); const byHand = new Set(read("hand/words.json")), clear = read("clear.json"); /* clear.json: the same label said so that it can only mean one thing; null: stays English. When a wording changes, take the phrase out of raw/ so it is done again */
const todo = phrases().filter(k => !done[k] && !raw[k] && !byHand.has(k) && clear[k] !== null); console.log(code, "phrases to do:", todo.length);
const llama = await getLlama({ gpu: false, build: "never", logLevel: "error" }); const model = await llama.loadModel({ modelPath: file });
const ctx = await model.createContext({ contextSize: 1536, threads: 4, swaFullCache: true }); const c = new LlamaCompletion({ contextSequence: ctx.getSequence() });
/* the wording the model was trained on */
const ask = t => `<start_of_turn>user\nYou are a professional English (en) to ${name} (${code}) translator. Your goal is to accurately convey the meaning and nuances of the original English text while adhering to ${name} grammar, vocabulary, and cultural sensitivities.\nProduce only the ${name} translation, without any additional explanations or commentary. Please translate the following English text into ${name}:\n\n\n${t}<end_of_turn>\n<start_of_turn>model\n`;
const start = Date.now(); let n = 0;
for (const k of todo) {
  if (Date.now() - start > minutes * 60000) { console.log("time is up"); break; }
  const r = await c.generateCompletion(model.tokenize(ask((clear[k] || k).trim()), true), { maxTokens: 60 + k.length, temperature: 0, customStopTriggers: ["<end_of_turn>"] });
  raw[k] = r.trim(); if (++n % 50 === 0) { fs.writeFileSync(rawFile, JSON.stringify(raw, null, 0)); console.log(n, ((Date.now() - start) / n / 1000).toFixed(1) + " s each"); }
}
fs.writeFileSync(rawFile, JSON.stringify(raw, null, 0)); console.log("done", n); process.exit(0);
