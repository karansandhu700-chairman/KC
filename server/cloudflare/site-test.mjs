// Run: node server/cloudflare/site-test.mjs  (Node 22+). What kc-app.pages.dev adds to KC's files: how long they are kept, the
// safety headers, "no change" answers, the page for a wrong address, and the test site that shows the work branch.
const W = (await import(new URL("./site/_worker.js", import.meta.url))).default;
let fails = 0;
const ok = (c, l) => {
  if (!c) fails++;
  console.log((c ? "PASS " : "FAIL ") + l);
};
const GIT = "https://karansandhu700-chairman.github.io/KC",
  files = {
    "/": ["text/html; charset=utf-8", '<a href="' + GIT + '/plans.html">x</a>'],
    "/account.js": ["application/javascript", "let a"],
    "/art/a.webp": ["image/webp", "pic"],
    "/404.html": ["text/html", "Lost? " + GIT + "/"],
  };
let asked = [];
globalThis.fetch = async (u) => {
  asked.push(String(u));
  const raw = String(u).startsWith("https://raw.githubusercontent.com/");
  let path = raw ? String(u).split("r3xgac")[1] : new URL(u).pathname.slice(3);
  if (path === "/down") throw new Error("no connection");
  if (raw && path === "/busy.js") return new Response("slow down", { status: 429 });
  if (raw && path === "/index.html")
    return new Response("<title>KC</title> https://kc-accounts.kc-84c38e03.workers.dev", {
      headers: { "Content-Type": "text/plain", "Content-Security-Policy": "sandbox" },
    });
  const f = files[path];
  return f
    ? new Response(f[1], {
        headers: {
          "Content-Type": raw ? "text/plain" : f[0],
          ETag: '"abc-1"',
          "Last-Modified": "Fri, 25 Dec 2026 11:44:41 GMT",
          "Cache-Control": "max-age=600",
          "x-timer": "1",
        },
      })
    : new Response("gone", { status: 404 });
};
const go = (path, o, host = "kc-app.pages.dev") => W.fetch(new Request("https://" + host + path, o));
let r = await go("/"),
  t = await r.text();
ok(r.status === 200 && t.includes("https://kc-app.pages.dev/plans.html"), "links point to KC's own address");
ok(r.headers.get("Cache-Control") === "public, max-age=600", "a page is kept ten minutes, so an update shows up quickly");
ok(
  r.headers.get("X-Content-Type-Options") === "nosniff" &&
    /strict-origin/.test(r.headers.get("Referrer-Policy")) &&
    /frame-ancestors 'self'/.test(r.headers.get("Content-Security-Policy")),
  "safety headers are there",
);
const date = r.headers.get("Last-Modified");
r = await go("/", { headers: { "If-Modified-Since": date } });
ok(date && r.status === 304 && (await r.text()) === "", "a phone that has the page downloads nothing again");
r = await go("/", { headers: { "If-Modified-Since": "Thu, 01 Jan 2026 00:00:00 GMT" } });
ok(r.status === 200 && (await r.text()).length > 2, "a phone with an older page gets the new one");
for (const [path, ask, now, old] of [
  ["/account.js?v=24", "If-Modified-Since", date, "Thu, 01 Jan 2026 00:00:00 GMT"],
  ["/art/a.webp", "If-None-Match", 'W/"abc-1"', '"old-1"'],
]) {
  r = await go(path, { headers: { [ask]: now } });
  ok(r.status === 304 && (await r.text()) === "" && r.headers.get("Cache-Control"), "nor the file it has: " + path);
  r = await go(path, { headers: { [ask]: old } });
  ok(r.status === 200 && (await r.text()).length > 2, "an older copy is replaced: " + path);
}
r = await go("/account.js?v=1a2b");
ok(
  /max-age=600, stale-while-revalidate=604800/.test(r.headers.get("Cache-Control")),
  "a file with a version opens at once for a week and is checked behind the scenes, so an old copy never gets stuck",
);
r = await go("/account.js");
ok(r.headers.get("Cache-Control") === "public, max-age=600", "the same file without a version is asked for again after ten minutes");
r = await go("/art/a.webp");
ok(/max-age=86400/.test(r.headers.get("Cache-Control")) && r.headers.get("X-Content-Type-Options"), "pictures are kept a day");
r = await go("/nope");
t = await r.text();
ok(r.status === 404 && /Lost\?/.test(t) && r.headers.get("Cache-Control") === "no-store", "a wrong address shows KC's own page and is not remembered");
r = await go("/key-chat/plans.html?a=1");
ok(r.status === 301 && r.headers.get("Location") === "https://kc-app.pages.dev/plans.html?a=1", "old links still work");
ok((await go("/", { method: "POST" })).status === 405, "nothing can be sent to it");
ok((await (await go("/.well-known/assetlinks.json")).json())[0].target.package_name === "com.keychat.kc", "the Android app is still recognised");
r = await go("/down", { headers: { Accept: "text/html,*/*" } });
t = await r.text();
ok(
  r.status === 503 && /back in a moment/.test(t) && !/https?:/.test(t) && r.headers.get("Retry-After"),
  "when KC's files can't be reached a person sees a calm page that needs no other file",
);
r = await go("/down");
ok(r.status === 503 && !/<html/.test(await r.text()), "a script gets a short answer instead of a page");
const S = "staging.kc-app.pages.dev";
asked = [];
r = await go("/", {}, S);
t = await r.text();
ok(
  asked[0].includes("/claude/upbeat-cerf-r3xgac/index.html") && /^text\/html/.test(r.headers.get("Content-Type")),
  "the test site shows the work branch as a real page",
);
ok(t.includes("kc-accounts-staging") && !t.includes("//kc-accounts.kc") && t.includes("<title>TEST KC"), "it talks to the test server only, and says TEST");
ok(
  /noindex/.test(r.headers.get("X-Robots-Tag")) && r.headers.get("Content-Security-Policy") === "frame-ancestors 'self'",
  "search engines leave it alone, and the page may run",
);
ok(/^image\/webp/.test((await go("/art/a.webp", {}, S)).headers.get("Content-Type")), "pictures have the right type there");
ok((await go("/nope", {}, S)).status === 404 && (await go("/busy.js", {}, S)).status === 503, "wrong addresses and a busy GitHub are answered properly");
console.log(fails ? "\n" + fails + " FAILED" : "\nALL PASS");
process.exit(fails ? 1 : 0);
