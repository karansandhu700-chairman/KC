# The 48-point production checklist, checked against KC

Done on 25 December 2026. "Was" is what the audit found, "Now" is what is live.

KC's stack: plain HTML, CSS and JavaScript for the app, a Cloudflare Worker with a D1 database for the server, and an Expo (TypeScript) phone app in `mobile/`. Where the list names a tool that does not fit that stack, the closest one was used and the reason is given.

Run everything at once: `npm ci`, then `npm run check`.

## Part 1

| # | Point | Was | Now | Where | How to test |
|---|---|---|---|---|---|
| 1 | Folder structure | Present | Written down for new people | `README.md` | Read the table |
| 2 | `.env` with example | Partial | Every name listed, no values; `.env` files can't be committed | `.env.example`, `.gitignore`, `scripts/secret-check.mjs` | Try to commit a file named `.env.local`: it is refused |
| 3 | ESLint, Prettier, Husky | Missing | All three. The dense hand-written app files are linted but not reformatted | `eslint.config.mjs`, `.prettierrc.json`, `.husky/pre-commit` | `npm run lint`, `npm run format:check` |
| 4 | TypeScript strict | Partial | Phone app is strict. The server is plain JavaScript, type-checked without the strict option | `server/cloudflare/tsconfig.json` | `npm run typecheck` |
| 5 | API error handling | Partial | One handler: people see plain words, the details go to App errors | `server/cloudflare/worker.js` | `npm test` |
| 6 | Database schema with migrations | Partial | Numbered steps, applied to the live database | `server/cloudflare/migrations/` | `npx wrangler d1 migrations list DB --remote` |
| 7 | JWT sessions | Present | Signed sessions that can be ended at once (a plain JWT can't be) | `worker.js` | Sign out: the session stops working |
| 8 | bcrypt | Other way | PBKDF2 with a server secret and a lockout. See "Honest notes" | `worker.js` | `npm test` |
| 9 | Roles | Present | Owner actions are refused for everyone else | `worker.js` | `npm test` |
| 10 | Zod or Yup | Partial | One central check: every field must be a word, a number or yes/no. No library, so nothing extra to load | `worker.js` | `npm test` sends rubbish to every action |
| 11 | REST status codes | Partial | 400, 401, 403, 409, 429, 500 and 503 used properly | `worker.js` | `npm test` |
| 12 | Rate limits | Present | Unchanged | `worker.js` | `npm test` |
| 13 | CORS | Present | Unchanged: only KC's own addresses | `worker.js` | `npm test` |
| 14 | Request log | Missing | Time, action, answer and duration. No names, addresses or messages | `worker.js`, `wrangler.toml` | Cloudflare, Workers, `kc-accounts`, Logs |
| 15 | Pages for long lists | Partial | 100 at a time with "Show more" | `worker.js`, `account.js` | Owner: Account, App errors |
| 16 | Responsive (Tailwind) | Other way | KC's own design system instead of Tailwind; tested from 320 px to 1440 px | `kc-design.css` | `node .github/store-rules-check.cjs` |
| 17 | Loading states | Present | Unchanged | `kc-design.js` | Ask something |
| 18 | Empty states | Present | Unchanged | `index.html` | Open Projects in a new account |
| 19 | 404 and 500 pages | Missing | Both, in KC's design | `404.html`, `server/cloudflare/site/_worker.js` | kc-app.pages.dev/any-wrong-word |
| 20 | Icon and meta tags | Present | Added to the seven pages that had none | `privacy.html` and others | Look at the browser tab |
| 21 | Pictures made small | Present | Unchanged | `art/` | |
| 22 | Lazy loading | Present | The QR maker loads only when needed | `kc-qr.js` | |
| 23 | Bundle size | Other way | No bundler: 799 KB on the first visit | | |
| 24 | Cache headers | Partial | A second visit downloads 1 KB | `server/cloudflare/site/_worker.js` | Open KC twice |
| 25 | Unit tests | Present | 15 server test files run together in seconds | `scripts/test-server.mjs` | `npm test` |
| 26 | API tests | Present | 62 more checks at the server's front door | `server/cloudflare/front-test.mjs` | `npm test` |
| 27 | Component tests | Present | Every button pressed on phone and computer | `.github/press-all-check.cjs` | Runs on GitHub |
| 28 | Test database | Present | An in-memory database for every test run | `server/cloudflare/*-test.mjs` | `npm test` |
| 29 | GitHub Actions | Present | New "KC code quality" check | `.github/workflows/quality.yml` | GitHub, Actions |
| 30 | Settings on the host | Present | Unchanged | Cloudflare | |
| 31 | Domain and SSL | Partial | SSL is on. An own domain costs money every year | | |
| 32 | Uptime check | Present | KC's server opens the site every hour and writes a failure into App errors; the robot walks through the app four times a day | `siteWatch` in `worker.js`, `.github/live-robot.cjs` | KC, Account, App errors |

## Part 2

| Point | Was | Now | Where |
|---|---|---|---|
| CDN | Present | Cloudflare | |
| Database indexes | Present | In the numbered steps | `migrations/` |
| Code splitting | Present | Files load when first used | `index.html` |
| Connection pooling | Other way | D1 needs none | |
| Dark mode, toasts, form errors, undo | Present | Unchanged | |
| Two-step sign-in | Missing | Account, Two-step sign-in, with any free authenticator app | `account.js`, `kc-qr.js`, `worker.js` |
| Row level security | Partial | D1 has none, so every query is tied to the signed-in person, and tests try to read other people's data | `worker.js` |
| Webhooks verified | Present | Unchanged | `worker.js` |
| Dependency updates | Missing | Once a month, grouped | `.github/dependabot.yml` |
| Error tracking | Present | Also catches server errors | `worker.js` |
| Feature flags | Partial | Owner: Account, Parts of KC | `account.js` |
| Health check | Partial | `/health` | `worker.js` |
| Staging site | Missing | staging.kc-app.pages.dev with its own server and database | `.github/workflows/publish.yml`, `wrangler.toml` |

## Honest notes

- **Passwords.** The usual advice for PBKDF2 is 600,000 rounds. KC uses 20,000, because Cloudflare's free plan stops a request that computes longer. A server secret and a lockout after wrong tries make up for part of that. Moving to Cloudflare's paid plan removes the limit.
- **Phone app.** Three moderate warnings come from Expo's own parts and need Expo to fix them.
- **Test site.** Its AI is off on purpose, so testing never uses up the free AI that customers need.
- **Not in the list, but found on the way:** a payment claim broke on an odd currency (fixed), the home tiles were 5 pixels too tall on small laptops in three languages (fixed), and the New Year photo card kept adding animals (removed).
