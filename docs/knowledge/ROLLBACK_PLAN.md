# The way back

| What | How | How long |
|---|---|---|
| Server | `npx wrangler rollback <version>` in `server/cloudflare`. Live on 25 December: `ca67b8be-8f49-4ab6-838e-846f8db3b5cd`; the one before: `55b20b26-9561-4934-878c-743db83ecb4a` | Seconds |
| Website | Cloudflare, Workers & Pages, kc-app, Deployments, "Rollback to this deployment" | Seconds |
| Database | Steps 0004 to 0008 only add tables. Leave them; the old server does not look at them | None |
| App on people's devices | They get the older files at the next opening, because every file carries its version | Next opening |
| One feature | Owner: Account, Parts of KC, switch it off | A minute |
| Card payments | Owner: Account, Card payments, Switch off. Running subscriptions stay at Stripe | A minute |
| Repository made private by mistake | GitHub, Settings, General, Change visibility | A minute |

A database copy for the last 30 days (7 on the free plan) can be brought back with `npx wrangler d1 time-travel`.
