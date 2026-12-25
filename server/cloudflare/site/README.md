# KC at https://kc-app.pages.dev

Cloudflare Pages project `kc-app`. Two addresses: kc-app.pages.dev (customers) and staging.kc-app.pages.dev (the test site, with its own
server and an empty database of its own).

**How a change goes online.** GitHub does it (`.github/workflows/publish.yml`): a push to `main` goes to customers, a push to a `claude/`
branch goes to the test site. First the server, then the site, then a check of what is really online (`scripts/publish/after.mjs`).
It needs one secret in GitHub, `CLOUDFLARE_API_TOKEN` (GitHub, the KC repository, Settings, Secrets and variables, Actions, New repository
secret): a Cloudflare token that may edit "Cloudflare Pages", "Workers Scripts" and "D1". Without it nothing is published.

`publish.sh staging|main` does the same by hand on a computer with that token.

`scripts/publish/build.mjs` makes the folder that is uploaded: only the files a visitor needs, squeezed, with the owner's copyright line and
locked to KC's own address. Never upload the repository itself: it holds the server and the readable code.

`_worker.js` in this folder is the older way: it reads each file from the GitHub Pages copy of the public repository. It stops working on
the day the repository becomes private, so the new way has to be online first.
