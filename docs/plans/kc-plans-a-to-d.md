# KC Plans A–D (waiting for the owner's "do it")

Saved 16 December 2026 from the planning conversation of 15–16 December.
Before this file existed the plans lived only in a chat session and would have
been lost. Repo stars and licences were checked on GitHub on 15–16 December
2026 from descriptions only, not code. Rule: read these projects and write our
own code; never copy AGPL code into the paid app.

## Status of Stage 1 (automatic error system)

- Commits `9751faf` and `57f2cc0` are on `main`; GitHub Pages deployed them.
- The server deploy (`deploy-server.yml`) **fails** at "Check the token is
  present": no Cloudflare token secret exists in the repository. Until the
  owner adds `CLOUDFLARE_API_TOKEN` under Settings > Secrets and variables >
  Actions, the server-side error collector and its database tables are not live.

## Plan A: gaps found on GitHub

| Gap | Repo idea (licence) |
|---|---|
| Run code on the phone | rivet-dev/agentos (Apache-2.0) |
| Own model on old phones without WebGPU | ngxson/wllama (MIT) |
| Never "all models busy" | 9router (MIT), vllm semantic-router (Apache-2.0) |
| Cost per message | prompt compression: headroom (Apache-2.0), leanctx (MIT) |
| Proof against top models | promptfoo (MIT), opencompass (Apache-2.0) |
| Where buyers drop off | umami (MIT) |
| Promo video per app | hyperframes (Apache-2.0), brag (MIT) |

## Plan B: profit

1. Router + compression: cheap model for easy questions, strong model for hard.
2. Top-up credits on top of the monthly plan.
3. Publish-and-host add-on with custom domain (recurring).
4. Auto promo video (Pro only).
5. Analytics, public scoreboard, old-phone model for price-sensitive markets.
6. YouTube / app-store workflow, every post owner-approved.

## Plan C: features the big assistants have

Reliable image create/edit (FLUX.2 on Cloudflare), circle-to-edit, live voice
with camera, audio upload → transcript + summary (whisper.cpp), slides
(presentation-ai), sheets (Univer), notebooks with sources (SurfSense), memory
(mem0 / mempalace), import memory from other AI apps, KC on WhatsApp/Telegram
(LangBot), scheduled tasks (trigger.dev), music (ACE-Step-1.5, credits only),
video (credits only), talking avatar (TalkingHead, in-browser), per-chat lock.

Coding draws: run + test on phone, fix-it-yourself loop with "tested ✓",
one-tap publish, screenshot to app (screenshot-to-code, MIT), voice coding,
up-to-date docs (context7 idea), explain-my-code map (graphify), review before
publish, design taste skills, templates (open-saas), GitHub import
(isomorphic-git, check licence), Capacitor native app later.

Tiers: Free = chat, images, voice. Pro = slides, docs, notebooks, live camera,
WhatsApp. Credits = music, video, avatars.

## Plan D: upgrade what KC already has + stop errors

Error system (Stage 1, built): error reporter, owner "App errors" screen,
hourly live robot (Playwright). Still to add: plain-English tests (midscene),
session replay (rrweb), Lighthouse CI speed gate, status page (Gatus).

Upgrades: CV maker → Reactive Resume / Resume-Matcher ideas; document reading →
docling / marker; read-aloud → supertonic; charts → ECharts; code colouring →
highlight.js; deep thinking → mixture-of-agents with review.

Rule: no feature ships without its own robot test.

## Build order after "do it"

1. Add the Cloudflare token so Stage 1's server half goes live (owner action).
2. Router + fallback and compression (reliability and margin).
3. Image creation that always works, CV maker, document reading.
4. Credits + publish-and-host add-on.
5. Fix-it-yourself, one-tap publish, templates, screenshot to app.
6. Analytics, scoreboard, then the rest of Plan C.
