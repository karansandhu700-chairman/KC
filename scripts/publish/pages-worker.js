/* Runs on Cloudflare only for addresses that end in .html (see _routes.json in build.mjs). */
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let res = await env.ASSETS.fetch(req);
    for (let i = 0; i < 3 && [301, 302, 307, 308].includes(res.status); i++) {
      const to = new URL(res.headers.get("Location"), url);
      if (to.origin !== url.origin || to.pathname !== url.pathname.replace(/(index)?\.html$/, "")) break;
      res = await env.ASSETS.fetch(new Request(to, req));
    }
    return res;
  },
};
