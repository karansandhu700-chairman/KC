/* Stops a commit that holds a key or password by mistake. This project is public, so one slip would show it to everybody. */
import { execFileSync } from "node:child_process";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1e9 });
const KEYS = [
  [/\b[sr]k_live_[A-Za-z0-9]{16,}/, "a live Stripe key"],
  [/\bwhsec_[A-Za-z0-9]{24,}/, "a Stripe webhook secret"],
  [/\bsk-(?:ant-|proj-|or-)?[A-Za-z0-9_-]{32,}/, "an AI key"],
  [/\bgsk_[A-Za-z0-9]{40,}/, "a Groq key"],
  [/\bAIza[A-Za-z0-9_-]{35}\b/, "a Google key"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}/, "a GitHub token"],
  [/\bGOCSPX-[A-Za-z0-9_-]{20,}/, "a Google client secret"],
  [/-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{20,}/, "a private key"],
];
const bad = [];
for (const f of git("diff", "--cached", "--name-only", "--diff-filter=ACM").split("\n").filter(Boolean))
  if (/(^|\/)(\.env(?!\.example$)|\.dev\.vars|.*\.(?:secret|jks|keystore|p8|p12)$)/.test(f)) bad.push(f + " must stay on your computer");
let file = "";
for (const line of git("diff", "--cached", "--unified=0", "--no-color", "--", ".", ":!node_modules").split("\n")) {
  if (line.startsWith("+++ ")) file = line.slice(6);
  else if (line.startsWith("+") && line.length < 5e6) for (const [k, what] of KEYS) if (k.test(line)) bad.push(file + " holds " + what);
}
if (bad.length) {
  console.error("Not saved: " + [...new Set(bad)].join("; ") + ".");
  process.exit(1);
}
