/* KC on Cloudflare Pages: serves the app at the root of its own address.
   Every request is read from the GitHub Pages copy (karansandhu700-chairman.github.io/KC),
   so each push to main is live here too, with nothing to redeploy.
   It also answers /.well-known/assetlinks.json, which lets the Android app open full screen.

   staging.kc-app.pages.dev is the test site: the same code, but showing the work branch and talking to a test server with its
   own empty database, so nothing tried there touches a customer. Publish both with server/cloudflare/site/publish.sh. */
const ORIGIN = "https://karansandhu700-chairman.github.io";
const BASE = "/KC";
const OLD = "/key-chat"; /* the repo's name before the rename: those links are redirected, not served */
const ASSETLINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "com.keychat.kc",
      sha256_cert_fingerprints: ["C9:67:84:AA:2B:4D:3A:BB:30:85:5E:CB:34:58:1A:BA:98:96:25:D0:C4:24:12:22:E6:02:05:88:82:3B:AE:3E"],
    },
  },
];
const TEXT = /^(text\/|application\/(javascript|json|manifest\+json|xml|rss\+xml)|image\/svg)/;
const SERVER = "https://kc-accounts.kc-84c38e03.workers.dev",
  TEST_SERVER = "https://kc-accounts-staging.kc-84c38e03.workers.dev";
const WORK = "https://raw.githubusercontent.com/karansandhu700-chairman/KC/refs/heads/claude/upbeat-cerf-r3xgac";
const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
  webmanifest: "application/manifest+json",
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  ico: "image/x-icon",
  woff2: "font/woff2",
  wasm: "application/wasm",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  txt: "text/plain; charset=utf-8",
  xml: "application/xml",
  pdf: "application/pdf",
  apk: "application/vnd.android.package-archive",
};
/* no guessing of file types, no showing KC inside somebody else's page, no full addresses given away to other sites */
const SAFE = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Content-Security-Policy": "frame-ancestors 'self'" };
/* Pictures and fonts hardly ever change: a day. A file asked for with ?v=: used at once for a week while the phone checks in the
   background. Not simply "keep it", because GitHub's cache ignores the ?v= and right after an update may still hand out the old
   file under the new number, which would then be stuck on that phone. Pages: ten minutes, so an update shows up quickly. */
const PICTURE = "public, max-age=86400, stale-while-revalidate=604800",
  FILE = "public, max-age=600, stale-while-revalidate=604800",
  PAGE = "public, max-age=600";
const keepFor = (url) => (/\.(?:woff2|webp|png|jpg|svg|ico)$/.test(url.pathname) ? PICTURE : url.searchParams.has("v") ? FILE : PAGE);

export default {
  async fetch(req) {
    const url = new URL(req.url),
      test = url.hostname.startsWith("staging.");
    let res = await (test ? staging(req, url) : live(req, url)).catch(
      () => new Response("KC can't be reached right now. Please try again in a minute.", { status: 503 }),
    );
    if (res.status >= 500 && /text\/html/.test(req.headers.get("Accept") || ""))
      res = new Response(BROKEN, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "60" } });
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SAFE)) out.headers.set(k, v);
    if (test) out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  },
};
/* shown when the place KC's files live in does not answer. It needs no other file, because none can be had at that moment. */
const BROKEN = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KC will be back in a moment</title><meta name="robots" content="noindex">
<style>:root{color-scheme:dark light;--g:#0f1115;--t:#f1ebdd;--s:#a9a392}@media (prefers-color-scheme:light){:root{--g:#f6f5f2;--t:#17161a;--s:#65625a}}body{margin:0;min-height:100vh;display:flex;align-items:center;background:var(--g);color:var(--t);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:560px;margin:0 auto;padding:24px}h1{font-size:34px;line-height:1.1;letter-spacing:-.025em;margin:0 0 12px}p{color:var(--s);margin:0 0 24px}button{min-height:48px;padding:0 24px;border:0;border-radius:12px;background:#cda650;color:#14110a;font:inherit;font-weight:700;cursor:pointer}</style></head>
<body><main><h1>KC will be back in a moment</h1><p>The place that keeps KC's files is not answering. Nothing is lost: your chats are on your own phone. This page tries again by itself every minute.</p><button onclick="location.reload()">Try again now</button></main><script>setTimeout(function(){location.reload()},60000)</script></body></html>`;
const notAllowed = (req) => (req.method === "GET" || req.method === "HEAD" ? null : new Response("Method not allowed", { status: 405 }));

async function live(req, url) {
  if (url.pathname === "/.well-known/assetlinks.json")
    return new Response(JSON.stringify(ASSETLINKS), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
  const no = notAllowed(req);
  if (no) return no;
  if (url.pathname === OLD || url.pathname.startsWith(OLD + "/"))
    /* old /key-chat/... links */
    return Response.redirect(url.origin + (url.pathname.slice(OLD.length) || "/") + url.search, 301);
  const up = await fetch(ORIGIN + BASE + url.pathname + url.search, { method: req.method, redirect: "manual", cf: { cacheTtl: 120, cacheEverything: true } });
  const h = new Headers(up.headers);
  ["x-github-request-id", "x-fastly-request-id", "x-served-by", "x-cache", "x-cache-hits", "x-timer", "via", "x-proxy-cache"].forEach((k) => h.delete(k));
  const loc = h.get("Location");
  if (loc) h.set("Location", loc.replace(ORIGIN + BASE, url.origin).replace(new RegExp("^" + BASE), ""));
  if (up.status === 404) {
    const nf = await fetch(ORIGIN + BASE + "/404.html");
    if (nf.ok)
      return new Response(fix(await nf.text(), url.origin), {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
      });
  }
  if (up.ok) h.set("Cache-Control", keepFor(url));
  /* a phone that still has the newest copy is told "no change" and downloads nothing: by the mark, or by the date, because Cloudflare
     takes the mark off pages on the way out */
  const text = TEXT.test(h.get("Content-Type") || ""),
    tag = h.get("ETag"),
    date = h.get("Last-Modified");
  if (text) h.delete("ETag"); /* the words are changed a little below, so GitHub's mark is not right for them */
  if (text) h.delete("Content-Length");
  if (req.method === "GET" && up.ok) {
    const mark = req.headers.get("If-None-Match") || "";
    if (mark ? !text && tag && mark.includes(tag.replace(/^W\//, "")) : date && req.headers.get("If-Modified-Since") === date) {
      h.delete("Content-Length");
      if (up.body) await up.body.cancel();
      return new Response(null, { status: 304, headers: h });
    }
    if (text) return new Response(fix(await up.text(), url.origin), { status: up.status, headers: h });
  }
  return new Response(up.body, { status: up.status, headers: h });
}
async function staging(req, url) {
  const no = notAllowed(req);
  if (no) return no;
  if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n");
  const get = (path) => fetch(WORK + path + url.search, { cf: { cacheTtl: 60, cacheEverything: true } });
  let path = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname,
    up = await get(path),
    status = 200;
  if (!up.ok && up.status !== 404) return new Response("The test site is busy. Try again in a minute.", { status: 503 });
  if (!up.ok) ((status = 404), (path = "/404.html"), (up = await get(path)));
  if (!up.ok) return new Response("Not found", { status: 404 });
  const type = TYPES[path.split(".").pop()] || "application/octet-stream",
    h = { "Content-Type": type, "Cache-Control": "no-cache" };
  if (!TEXT.test(type)) return new Response(up.body, { status, headers: h });
  return new Response(
    fix(await up.text(), url.origin)
      .split(SERVER)
      .join(TEST_SERVER)
      .replace("<title>", "<title>TEST "),
    { status, headers: h },
  );
}
/* Absolute links to the GitHub copy point here instead, so the app, its share links and SEO tags use this address. */
const fix = (s, here) =>
  s
    .split(ORIGIN + BASE + "/")
    .join(here + "/")
    .split(ORIGIN + BASE + '"')
    .join(here + '"');
