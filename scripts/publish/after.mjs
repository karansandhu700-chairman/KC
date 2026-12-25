/* After publishing: is the new version really online, and is nothing private in it?
     node scripts/publish/after.mjs main|staging */
import { execFileSync } from "child_process";
const main = process.argv[2] === "main",
  SITE = main ? "https://kc-app.pages.dev" : "https://staging.kc-app.pages.dev",
  SERVER = main ? "https://kc-accounts.kc-84c38e03.workers.dev" : "https://kc-accounts-staging.kc-84c38e03.workers.dev";
let bad = 0;
const ok = (c, t, more) => {
  if (!c) bad++;
  console.log((c ? "ok   " : "FAIL ") + t + (c || more === undefined ? "" : ": " + String(more).slice(0, 200)));
};
const get = (u, o) => fetch(u, { signal: AbortSignal.timeout(15000), ...o }).then(async (r) => ({ s: r.status, type: r.headers.get("content-type") || "", t: await r.text() })).catch((e) => ({ s: 0, type: "", t: e.message }));
const post = (path, body) => get(SERVER + path, { method: "POST", headers: { Origin: SITE }, body: JSON.stringify(body) });
const want = execFileSync("node", [new URL("../../server/cloudflare/version.mjs", import.meta.url).pathname], { encoding: "utf8" }).trim();
let home, health;
for (let i = 0; i < 12; i++) {
  [home, health] = await Promise.all([get(SITE + "/"), get(SERVER + "/")]);
  if (home.t.includes("All rights reserved") && health.t.includes(want)) break;
  await new Promise((r) => setTimeout(r, 5000));
}
ok(home.s === 200 && home.t.includes("All rights reserved"), "the squeezed site is online", home.s);
ok(health.t.includes(want), "the server runs this code (" + want + ")", health.t);
for (const f of ["/account.js", "/sw.js", "/lang/es.js", "/examples/en.json", "/manifest.webmanifest", "/legacy.html", "/terms.html", "/.well-known/assetlinks.json"]) {
  const r = await get(SITE + f);
  ok(r.s === 200 && r.t.length > 50, "online: " + f, r.s);
}
for (const f of ["/server/cloudflare/worker.js", "/DECISIONS.md", "/scripts/publish/build.mjs", "/docs/GET-PAID.md", "/.github/decisions-guard.cjs", "/mobile/app.json", "/package.json"]) {
  const r = await get(SITE + f);
  ok(r.s === 404, "private: " + f, r.s);
}
ok(/"ok":true/.test((await post("/errors", { errors: [] })).t), "the server takes error reports");
ok(/Unknown action/.test((await post("/", { action: "nope" })).t), "the server answers the app");
ok((await get(SERVER + "/", { method: "POST", headers: { Origin: "https://free-ai.stolen.example" }, body: "{}" })).s === 403, "the server refuses other sites");
if (main) {
  const r = await post("/ai", { provider: "kc", body: { messages: [{ role: "user", content: "hi" }] } });
  ok(r.s === 200 || r.s === 429, "KC's own AI answers, or today's free tries are used up", r.s + " " + r.t);
}
console.log(bad ? bad + " FAILED" : "ALL PASS");
process.exit(bad ? 1 : 0);
