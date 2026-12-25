/* Runs every test of KC's server at the same time and shows only what failed. Each test has its own database in memory. */
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const folder = fileURLToPath(new URL("../server/cloudflare/", import.meta.url));
const run = (file) =>
  new Promise((done) => {
    const p = spawn(process.execPath, [folder + file], { env: process.env });
    let text = "";
    p.stdout.on("data", (d) => (text += d));
    p.stderr.on("data", (d) => (text += d));
    p.on("close", (code) => done({ file, code, text }));
  });
const all = await Promise.all(
  readdirSync(folder)
    .filter((f) => /(^|-)test\.mjs$/.test(f))
    .map(run),
);
let failed = 0;
for (const { file, code, text } of all) {
  const bad = text.split("\n").filter((l) => /^FAIL/.test(l));
  const good = text.split("\n").filter((l) => /^PASS/.test(l)).length;
  console.log(`${bad.length || code ? "FAIL" : "PASS"} ${file}: ${good} checks passed${bad.length ? `, ${bad.length} failed` : ""}`);
  if (bad.length || code) {
    failed++;
    console.log(bad.join("\n") || text.slice(-1500));
  }
}
console.log(failed ? `\n${failed} test files FAILED` : `\nALL ${all.length} test files pass`);
process.exit(failed ? 1 : 0);
