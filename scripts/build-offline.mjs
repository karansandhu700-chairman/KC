/* The two sentences the phone app shows when there is no internet, in every language KC has them in. They come from lang/*.js.
   Run after those change: node scripts/build-offline.mjs  (writes mobile/src/offline.json) */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const root = path.join(import.meta.dirname, ".."),
  SAY = "You're offline. Connect to the internet and try again.",
  AGAIN = "Try again",
  out = { en: [SAY, AGAIN] };
for (const f of fs
  .readdirSync(path.join(root, "lang"))
  .filter((f) => f.endsWith(".js"))
  .sort()) {
  const box = { kcLang: {} };
  box.window = box;
  vm.runInNewContext(fs.readFileSync(path.join(root, "lang", f), "utf8"), box);
  for (const [l, w] of Object.entries(box.kcLang)) if (w[SAY] && w[AGAIN]) out[l] = [w[SAY], w[AGAIN]];
}
fs.writeFileSync(path.join(root, "mobile/src/offline.json"), JSON.stringify(out, null, 1) + "\n");
console.log(Object.keys(out).length + " languages");
