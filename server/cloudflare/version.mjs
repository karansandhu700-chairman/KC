/* The server's version is a fingerprint of worker.js, so GitHub can tell whether the live server runs this code.
   After changing worker.js:  node server/cloudflare/version.mjs   (the server tests fail if it was forgotten) */
import { readFileSync, writeFileSync } from "node:fs"; import { createHash } from "node:crypto"; import { fileURLToPath } from "node:url";
const file = fileURLToPath(new URL("./worker.js", import.meta.url)), LINE = /const KC_VERSION = "([^"]*)";/;
export function versions() { const s = readFileSync(file, "utf8"); return { is: (LINE.exec(s) || [])[1], should: createHash("sha256").update(s.replace(LINE, "")).digest("hex").slice(0, 12) }; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const v = versions(); if (v.is !== v.should) writeFileSync(file, readFileSync(file, "utf8").replace(LINE, `const KC_VERSION = "${v.should}";`)); console.log(v.should); }
