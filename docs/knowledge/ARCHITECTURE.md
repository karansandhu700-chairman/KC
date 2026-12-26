# Architecture

| Part | What it is | Where |
|---|---|---|
| App | Plain HTML, CSS and JavaScript, no framework. Big parts load when first used | `index.html`, `*.js`, `kc-design.css` |
| Old phones | The same app rewritten for iOS 12 and up | `legacy.html`, `legacy/`, made by `scripts/build-legacy.mjs` |
| Offline | A service worker keeps the core files | `sw.js` |
| Server | One Cloudflare Worker: accounts, payments, KC's own AI, KC agent, notices, owner's pages | `server/cloudflare/worker.js` |
| Database | Cloudflare D1. Every change is a numbered step | `server/cloudflare/schema.sql`, `migrations/` |
| Phone apps | Expo with TypeScript around the web app | `mobile/` |
| Languages | English and 75 more. 14 written by hand, the rest by machine and marked so | `lang/`, `i18n.js` |
| Publishing | GitHub Actions: server and squeezed site; `main` is live, the work branch is the test site | `.github/workflows/publish.yml`, `scripts/publish/` |

## Where a message goes

1. The app checks the free limit on the device.
2. KC 1 answers on Cloudflare's own AI. If its free units run low, everyone gets a smaller share and Pro members keep going.
3. If it can't answer, the app tries the person's own keys, then other free providers.
4. In the Private profile and in local-only mode only models on the device are asked.

## Rules that never change

They are in `DECISIONS.md` and a check refuses a commit that breaks one.
