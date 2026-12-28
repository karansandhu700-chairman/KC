/* Traditional Chinese (Taiwan) from the hand-made Simplified Chinese, with OpenCC's Taiwan phrases (opencc-js, MIT).
   Usage: NODE_PATH=<where opencc-js is> node traditional.mjs */
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { load } from "./words.mjs";
const OpenCC = createRequire(import.meta.url)("opencc-js"), root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
/* words Taiwan says differently and OpenCC leaves alone */
const TW = [["人工智能", "人工智慧"], ["短信", "簡訊"], ["郵箱", "電子信箱"], ["打印", "列印"], ["鏈接", "連結"], ["激活", "啟用"], ["屏幕", "螢幕"], ["質量", "品質"], ["銀行卡", "信用卡"], ["應用商店", "應用程式商店"]];
const to = OpenCC.Converter({ from: "cn", to: "twp" }), zh = load("zh"), out = {};
for (const k in zh) { let v = to(zh[k]); for (const [a, b] of TW) v = v.split(a).join(b); out[k] = v; }
fs.writeFileSync(path.join(root, "lang", "zht.js"), "/* Traditional Chinese, made from lang/zh.js by scripts/translate/traditional.mjs. Change the words there, not here. */\nwindow.kcLang=window.kcLang||{};kcLang.zht={\n" + Object.keys(out).map(k => JSON.stringify(k) + ":" + JSON.stringify(out[k])).join(",\n") + "\n};\nif(window.kcI18n)kcI18n.ready(\"zht\");\n");
/* the words of the apps KC makes */
const apps = JSON.parse(fs.readFileSync(path.join(root, "ready", "words", "zh.json"), "utf8")); for (const k in apps) { let v = to(apps[k]); for (const [a, b] of TW) v = v.split(a).join(b); apps[k] = v; }
fs.writeFileSync(path.join(root, "ready", "words", "zht.json"), JSON.stringify(apps) + "\n");
console.log("zht", Object.keys(out).length);
