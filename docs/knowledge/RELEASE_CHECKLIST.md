# Before anything goes live

- [ ] The owner said yes to this release, in words
- [ ] `npm test`, `npm run check` and the checks on GitHub are green
- [ ] KC 1 Max, KC 1 and KC 1 Code answered with the real AI
- [ ] One real agent job ran on the test server
- [ ] The database steps that are missing on the live server are known: `npx wrangler d1 migrations list DB --remote`. On 25 December: 0004 to 0008
- [ ] The number of the live server version is written down for the way back
- [ ] The owner saved the secret `CLOUDFLARE_API_TOKEN` in GitHub (needed for the protected site)

## In this order

1. Server with its database steps. All of them only add tables, so the old server keeps working with them.
2. Test site, then the live site.
3. `node scripts/publish/after.mjs main` looks at the live site from outside.
4. Only when the new site is online: make the repository private. Then the small public one that sends old visitors on.
