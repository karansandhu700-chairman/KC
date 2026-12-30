/* Fails when a decision in DECISIONS.md is broken. Run: node .github/decisions-guard.cjs */
const fs = require("fs"); let fail = 0;
const ok = (name, cond, why) => { if (cond) console.log("PASS", name); else { fail++; console.log("FAIL", name, why ? "- " + why : ""); } };
const html = fs.readFileSync("index.html", "utf8");
const worker = fs.readFileSync("server/cloudflare/worker.js", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const manifest = fs.readFileSync("manifest.webmanifest", "utf8");

ok("name: no 'Key Chat' / 'Key AI' / 'Keylyra' in the page", !/Key Chat|Key AI|Keylyra/i.test(html));
ok("name: manifest says KC", /"short_name":\s*"KC"/.test(manifest));
ok("name: no link to keychat.app", !/keychat\.app/i.test(html));
ok("models: KC offers no models without safety rules (owner, 28 December 2026)", !/uncensored|abliterated/i.test(html));
ok("lock: no forced password, the app opens straight", /const must=\(\)=>false/.test(html));
ok("lock: no automatic re-lock after time away", !/Date\.now\(\)-hidAt>60000/.test(html));
ok("accounts: sign-in scripts are loaded by the page", /src="kc-config\.js/.test(html) && /src="account\.js/.test(html));
ok("accounts: no 'No signup' / 'No account needed' wording (every customer signs up)", !/no sign-?up|no account needed/i.test(html) && !/no sign-?up/i.test(manifest));
ok("errors: the error reporter is loaded right after kc-config.js", /src="kc-config\.js[^"]*"><\/script>\s*<script src="kc-errors\.js/.test(html));
ok("errors: a report carries the release number of sw.js (data-build in index.html)", (/data-build="(\d+)"/.exec(html) || [])[1] === (/CACHE\s*=\s*"keychat-v(\d+)/.exec(sw) || [])[1]);
ok("errors: the server keeps an error list and the live robot runs every day", /app_errors/.test(fs.readFileSync("server/cloudflare/schema.sql","utf8")) && fs.existsSync(".github/workflows/live-robot.yml"));
const claim = (worker.match(/async claimPayment\([\s\S]*?\n  },/) || [""])[0];
{ const acc = fs.readFileSync("account.js", "utf8");
  ok("owner: the menu line is made only for the signed-in owner, and hidden menu lines are really hidden", /if\(boss\(\)\) navBtn\("ownerNav"/.test(acc) && /\.navitem\[hidden\]\{display:none!important\}/.test(fs.readFileSync("kc-design.css", "utf8")));
  ok("owner: no daily limit in the app and on the server", /function limitLeft\(kind\)\{ if\(pro\(\)\) return/.test(fs.readFileSync("plans.js", "utf8")) && /const pro=\(\)=>D\.pro\|\|boss\(\);/.test(fs.readFileSync("plans.js", "utf8")) && /isOwner\(env, who\) \? \[\[who, NO_LIMIT\]\]/.test(worker)); }
ok("payments: claimPayment exists", claim.length > 50);
ok("payments: a claim records a pending check for the owner", /'pending'/.test(claim));
ok("payments: a claim gives a short provisional licence (automatic)", /PROVISIONAL_DAYS/.test(claim) || /PROVISIONAL_DAYS/.test(fs.readFileSync("server/cloudflare/worker.js","utf8")));
ok("payments: the app claims by itself when the customer returns, no button", /action:"claimPayment"/.test(fs.readFileSync("plans.js","utf8")) && !/I.?ve paid|I have paid/i.test(fs.readFileSync("plans.js","utf8")));
ok("old phones: service worker has a CORE list and installs only that", /const CORE=\[/.test(sw) && /addAll\(CORE\.map/.test(sw));
ok("old phones: core install is under 2 MB", (() => { const m = sw.match(/const CORE=(\[.*?\]);/s); if (!m) return false; let b = 0; for (const f of JSON.parse(m[1])) { try { b += fs.statSync(f).size; } catch (e) { return false; } } return b < 2 * 1024 * 1024; })());
if (fs.existsSync("legacy.html")) {
  ok("old phones: legacy copy is up to date with index.html (run: node scripts/build-legacy.mjs)", (() => { try { const crypto = require("crypto"); const h = crypto.createHash("sha256"); h.update(html); const srcs = [...html.matchAll(/<script src="([^"?]+\.js)(\?[^"]*)?"/g)].map(m => m[1]).filter(x => !x.includes("/") && fs.existsSync(x)); const later = c => [...c.matchAll(/load(?:Script|Again)\("(kc-[^"?\/]+\.js)/g)].map(m => m[1]); for (const x of srcs.concat([...new Set(later(html).concat(...srcs.map(x => later(fs.readFileSync(x, "utf8")))))])) h.update(fs.readFileSync(x, "utf8")); return h.digest("hex") === fs.readFileSync("legacy/.src-hash", "utf8").trim(); } catch (e) { return false; } })());
  let acorn = null; try { acorn = require("acorn"); } catch (e) {}
  const lh = fs.readFileSync("legacy.html", "utf8");
  ok("old phones: legacy.html has no ?. or ?? in inline scripts", !/[A-Za-z0-9_\])]\?\.[A-Za-z_$\[(]|\?\?[^?]/.test([...lh.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n").replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "")));
  if (acorn) { let bad = 0; for (const f of fs.readdirSync("legacy").filter(x => x.endsWith(".js"))) { try { let n = 0; acorn.parse(fs.readFileSync("legacy/" + f, "utf8"), { ecmaVersion: 2020, onToken: t => { if (t.type.label === "?." || t.type.label === "??") n++; } }); if (n) bad++; } catch (e) { bad++; } } ok("old phones: every legacy script parses with no ?. or ??", bad === 0, bad + " bad"); }
}
console.log(fail ? "\n" + fail + " decision(s) broken" : "\nAll decisions hold");
process.exit(fail ? 1 : 0);
