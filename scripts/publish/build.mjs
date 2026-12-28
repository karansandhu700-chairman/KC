/* Makes the copy of KC that visitors get, from this (private) folder:
     node scripts/publish/build.mjs <folder> [live|staging]
   - only the files a visitor needs. Server code, tests, plans, notes and the phone app's source never leave this folder;
   - KC's own code is squeezed: no comments, short inner names;
   - every file carries the owner's copyright line, and the app runs only at KC's own address (home-lock.js);
   - staging talks to the test server and is hidden from search engines.
   Stops with an error when a file the app asks for would be missing. Needs esbuild (KC_TOOLS=folder with node_modules). */
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { createRequire } from "module";
const [out, to = "live"] = process.argv.slice(2);
if (!out || !/^(live|staging)$/.test(to)) {
  console.log("Use: node scripts/publish/build.mjs <folder> [live|staging]");
  process.exit(2);
}
const root = path.resolve(import.meta.dirname, "../.."),
  need = createRequire(path.join(process.env.KC_TOOLS || root, "x.js")),
  esbuild = need("esbuild");
const LIVE = "https://kc-app.pages.dev",
  GITHUB = "https://karansandhu700-chairman.github.io/KC",
  HERE = to === "live" ? LIVE : "https://staging.kc-app.pages.dev",
  SERVER = "https://kc-accounts.kc-84c38e03.workers.dev",
  TEST_SERVER = "https://kc-accounts-staging.kc-84c38e03.workers.dev",
  server = to === "live" ? SERVER : TEST_SERVER;
const NOTICE = "KC (c) 2026 Karandeep Singh Sandhu. All rights reserved. No copying, hosting or reselling: " + LIVE + "/terms.html";

/* ---- 1. which files ---- */
const all = execFileSync("git", ["ls-files", "-z"], { cwd: root, maxBuffer: 1e8 }).toString().split("\0").filter(Boolean);
const FOLDERS = /^(art|demo|download|examples|fonts|lang|legacy|licences|logo|old-iphone|ready|shots|skills|vendor)\//,
  PRIVATE = /^(\.|android|docs|marketing|mobile|models|scripts|server|site)(\/|$)|(^|\/)\.[^/]+$|^(scrolltest\.html|package(-lock)?\.json|eslint\.config\.mjs|LICENSE)$/,
  ROOT = /\.(html|js|css|json|webmanifest|png|webp|jpg|ico|svg|xml|txt)$/;
const tops = new Set(all.filter((f) => /^[^/]+\/index\.html$/.test(f)).map((f) => f.split("/")[0]));
const ship = all.filter((f) => !PRIVATE.test(f) && (f.includes("/") ? FOLDERS.test(f) || tops.has(f.split("/")[0]) : ROOT.test(f)) && !/\.zip$/.test(f) && !(f.endsWith(".md") && !f.startsWith("skills/lib/")));

/* ---- 2. the lock ---- */
const LOCK = fs.readFileSync(path.join(import.meta.dirname, "home-lock.js"), "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, "").replace("__SERVER__", server);
const LOCKED = { "kc-config.js": 0, "account.js": 4000, "kc-tools.js": 9000, "kc-brain.js": 14000, "kc-links.js": 21000, "kc-agent-core.js": 2500, "kc-site-work.js": 3500, "kc-cards.js": 1500, "plans.js": 6000 };
/* "*.name": one level below it, for example the previews of kc-app.pages.dev. translate.goog: Google's page translator */
const OWN = ["kc-app.pages.dev", "*.kc-app.pages.dev", "localhost", "127.0.0.1", "kc--app-pages-dev.translate.goog"];
const num = (s, salt) => { let h = salt; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const lockFor = (name) => {
  const salt = num("kc:" + name, 2166136261) & 0x7fffffff, base = path.basename(name);
  return LOCK.replace("__SALT__", salt).replace("__OWN__", JSON.stringify(OWN.map((h) => num(h, salt)).sort())).replace("__WAIT__", LOCKED[base] ?? 0);
};

/* ---- 3. squeezing ---- */
const small = (code, loader, target, name) => {
  const r = esbuild.transformSync(code, { loader, target, minify: true, legalComments: "none", charset: "utf8", sourcefile: name });
  return r.code.replace(/\n$/, "");
};
/* the oldest JavaScript a script is written in: squeezing must never make it newer than that */
const acorn = need("acorn");
const oldest = (code) => { for (const [v, t] of [[5, "es5"], [2015, "es2015"], [2017, "es2017"], [2019, "es2019"], [2020, "es2020"]]) try { acorn.parse(code, { ecmaVersion: v, sourceType: "script", allowReturnOutsideFunction: false }); return t; } catch (_) { /* newer */ } return "es2022"; };
const js = (code, name) => small(code, "js", name.startsWith("legacy") ? "es2019" : oldest(code), name);
const address = (s) => { s = s.split(GITHUB + "/").join(HERE + "/").split(GITHUB + '"').join(HERE + '"'); return to === "live" ? s : s.split(LIVE).join(HERE).split(SERVER).join(TEST_SERVER); };
function html(s, name) {
  const keep = [], hold = (t) => "\u0001" + (keep.push(t) - 1) + "\u0002";
  s = s.replace(/<(script|style|textarea|pre)\b([^>]*)>([\s\S]*?)<\/\1>/gi, (all, tag, at, body) => {
    if (/^script$/i.test(tag) && body.trim() && !/\bsrc=/.test(at)) {
      if (/type=["']?application\/(ld\+)?json/i.test(at)) body = JSON.stringify(JSON.parse(body));
      else if (!/type=/i.test(at) || /type=["']?(module|text\/javascript)/i.test(at)) body = /type=["']?module/i.test(at) ? small(body, "js", "es2022", name) : js(body, name);
    } else if (/^style$/i.test(tag) && body.trim()) body = small(body, "css", undefined, name);
    return hold("<" + tag + at + ">" + body + "</" + tag + ">");
  });
  s = s.replace(/<!--(?!\[if)[\s\S]*?-->/g, "").replace(/[ \t]*\n\s*/g, "\n");
  s = s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
  return s.replace(/^(<!doctype[^>]*>)/i, (m) => m + "\n<!-- " + NOTICE + " -->");
}

/* ---- 4. writing ---- */
fs.rmSync(out, { recursive: true, force: true });
let before = 0, after = 0;
const text = {};
for (const f of ship) {
  const from = path.join(root, f), dest = path.join(out, f), vendor = /^(legacy\/)?vendor\/|^skills\/|^demo\//.test(f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (vendor || !/\.(js|css|html|json|webmanifest|xml|txt)$/.test(f)) { fs.copyFileSync(from, dest); continue; }
  const raw = fs.readFileSync(from, "utf8");
  let s = address(raw);
  try {
    if (/\.js$/.test(f)) {
      if (path.basename(f) in LOCKED) s = s + "\n;" + lockFor(f); /* after the code: in front it would switch off "use strict" */
      s = "/*! " + NOTICE + " */\n" + js(s, f) + "\n";
    } else if (/\.css$/.test(f)) s = "/*! " + NOTICE + " */\n" + small(s, "css", undefined, f) + "\n";
    else if (/\.html$/.test(f)) s = html(s, f);
    else if (/\.(json|webmanifest)$/.test(f)) s = JSON.stringify(JSON.parse(s));
  } catch (e) { console.log("could not squeeze " + f + ": " + e.message.split("\n").slice(0, 3).join(" ")); process.exit(1); }
  if (to === "staging" && f === "index.html") s = s.replace("<title>", "<title>TEST ");
  before += Buffer.byteLength(raw); after += Buffer.byteLength(s);
  fs.writeFileSync(dest, s); text[f] = s;
}
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), s); };

/* ---- 5. how Cloudflare serves it ---- */
put(".well-known/assetlinks.json", fs.readFileSync(path.join(import.meta.dirname, "assetlinks.json"), "utf8"));
const PICTURE = "public, max-age=86400, stale-while-revalidate=604800", FILE = "public, max-age=600, stale-while-revalidate=604800";
put("_headers", ["/*", "  X-Content-Type-Options: nosniff", "  Referrer-Policy: strict-origin-when-cross-origin", "  Content-Security-Policy: frame-ancestors 'self'", ...(to === "staging" ? ["  X-Robots-Tag: noindex, nofollow"] : []),
  ...["woff2", "webp", "png", "jpg", "svg", "ico"].flatMap((x) => ["/*." + x, "  Cache-Control: " + PICTURE]), ...["js", "css", "json", "wasm"].flatMap((x) => ["/*." + x, "  Cache-Control: " + FILE]),
  "/download/*", "  Content-Type: application/vnd.android.package-archive"].join("\n") + "\n");
put("_redirects", "/key-chat/* /:splat 301\n/KC/* /:splat 301\n");
/* Cloudflare turns /index.html into / with a redirect, and a page kept for offline use may not be a redirect. So the .html addresses
   go through these few lines; every other file is served straight from Cloudflare, which is free without a limit. */
put("_worker.js", fs.readFileSync(path.join(import.meta.dirname, "pages-worker.js"), "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
put("_routes.json", JSON.stringify({ version: 1, include: ["/index.html", "/*.html"], exclude: [] }));
if (to === "staging") put("robots.txt", "User-agent: *\nDisallow: /\n");
else put("robots.txt", "User-agent: *\nAllow: /\nDisallow: /vendor/\nDisallow: /skills/\n\nSitemap: " + LIVE + "/sitemap.xml\n");

/* ---- 6. checks ---- */
let bad = 0;
const problem = (t) => { bad++; console.log("PROBLEM " + t); };
const have = new Set(ship), hidden = all.filter((f) => !have.has(f) && /\.(js|css|html|json|png|webp|jpg|svg|wasm|txt|mp4)$/.test(f));
for (const [f, s] of Object.entries(text)) for (const h of hidden) if (h.includes("/") && !/^(\.|scripts\/|server\/|docs\/)/.test(h) && s.includes('"' + h)) problem(f + " asks for " + h + ", which stays private");
for (const f of ship) if (fs.statSync(path.join(out, f)).size > 25 * 1024 * 1024) problem(f + " is over 25 MB");
for (const f of Object.keys(text)) { if (/BEGIN [A-Z ]*PRIVATE KEY|[sr]k_live_[A-Za-z0-9]{8}|whsec_[A-Za-z0-9]{12}/.test(text[f])) problem(f + " holds a secret"); }
for (const f of Object.keys(LOCKED)) if (!text[f] || !/\/copy/.test(text[f])) problem(f + " has no lock");
if (/\/\* |<!-- (?!KC \(c\))/.test(text["index.html"].replace(/`(?:\\.|[^`\\])*`/g, "").slice(0, 60000))) console.log("note: some comments are left in index.html");
console.log(`${ship.length} files for visitors, ${all.length - ship.length} stay private. KC's own code: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
process.exit(bad ? 1 : 0);
