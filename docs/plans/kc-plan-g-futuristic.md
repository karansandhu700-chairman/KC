# Plan G: futuristic features (deeper GitHub search)

Checked 16 December 2026. Stars, licence and last push from the GitHub search API
that day; repos judged from descriptions and READMEs, not code. Every pick is
open source with a licence that allows a paid app, and uses official services only.

| # | Feature | What the user sees | Built from (stars, licence) | Money |
|---|---|---|---|---|
| 1 | **Living answers** (generative UI) | Ask "compare these 3 phones" or "plan my trip" and the answer arrives as a small working app: sliders, tables, buttons, a booking card, not just text | a2ui-project/a2ui (19.8k, Apache-2.0), thesysdev/openui (24k, MIT), CopilotKit (39.3k, MIT) | Makes Free feel premium; Pro gets saved and shareable widgets |
| 2 | **AI concierge inside every site KC builds** | A visitor to a shop's site says "book a table for 4 at 8" and the site fills its own form and books | alibaba/page-agent (29.8k, MIT), in-page JavaScript | Paid add-on per site per month |
| 3 | **Hands-free KC** | Say "open my CV, make it shorter, send it as PDF" and KC taps through itself | Same page-agent idea, inside KC | Pro; also accessibility |
| 4 | **Publish into ChatGPT** | A tool built in KC can become an app inside ChatGPT, where people already are | MCP Apps: modelcontextprotocol/ext-apps (official), mcp-use (11k, MIT), alpic-ai/skybridge (2.2k, MIT). OpenAI accepts app submissions ([OpenAI](https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/)) | Pro/Business; KC itself listed there as a funnel |
| 5 | **Long jobs in the background** | "Research the 20 best suppliers and make a sheet" runs for an hour; the phone gets a notification when done | bytedance/deer-flow (86.5k, MIT) ideas; trigger.dev (17k, Apache-2.0) | Credits per long job |
| 6 | **AI customer tests your app** | Before publishing, an AI "customer" uses the site like a person and reports what confused it, with screenshots | web-infra-dev/midscene (16k, MIT) + page-agent | Part of Safe-to-publish (Plan F) |
| 7 | **3D and "see it in your room" for shops** | Photo of a product → 3D model that spins on the shop's site | microsoft/TRELLIS (14.6k, MIT, needs a GPU), playcanvas/engine (17.5k, MIT), playcanvas/supersplat (10.8k, MIT), google/xrblocks (Apache-2.0) | Credits (GPU cost). iPhone browsers handle AR differently, so test on real phones |
| 8 | **Game maker** | "Make a cricket game with my friends' names" → a playable game link to share | A browser game engine such as Phaser or playcanvas; text-to-game repos are tiny today (VoxaGame, 17 stars), so this is an open gap | Viral among young users; Pro for publishing |

## Looked at and rejected

- **Agent crypto payments (x402)**: mostly crypto wallets; a poor fit for KC's
  users and rules.
- **"Reverse engineer anything" style repos** (e.g. morluto/rea): against KC's
  rule of no reverse engineering.
- **"35B model on a phone" claims** (Edge0): not verifiable from here.
- **Provider proxies** (opencodex, 9router): reuse other companies' subscriptions.

## Suggested order (my judgement)

1. Living answers. Every chat gets better, so every user feels it.
2. AI customer test, as part of Safe-to-publish.
3. Concierge inside built sites, a new paid add-on.
4. Background jobs with notifications.
5. Publish into ChatGPT.
6. Hands-free KC, 3D for shops, game maker.
