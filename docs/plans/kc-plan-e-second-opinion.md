# Plan E: second opinion on Plans A–D, and wider ideas

Checked 16 December 2026. GitHub stars, licence and last push come from the
GitHub search API on that day. Web facts link to their source. Repos were judged
from their READMEs and descriptions, not their code. Rule kept: read other
projects and write our own code; nothing AGPL or unofficial goes into KC.

## 1. Corrections to Plans A–D (do not build these as written)

| Plan item | Problem found | Replace with |
|---|---|---|
| 9router as the "never busy" router | Its README pools Claude Code / Codex / Copilot **subscriptions** through OAuth and round-robins **multiple accounts**. That breaks provider terms and KC's own rule "official services only". KC's README already quotes Anthropic saying third parties may not offer claude.ai login or rate limits. | Our own routing in the KC Cloud worker, using ideas from maximhq/bifrost (10.5k, Apache-2.0) or Portkey-AI/gateway (13.5k, MIT), and RouteLLM's (Apache-2.0) cheap-vs-strong routing idea |
| KC chatbot on WhatsApp | Meta bars general-purpose AI assistants from the WhatsApp Business Platform from 15 Jan 2026 ([TechCrunch](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform), [Meta pricing page](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)). Unofficial gateways (e.g. OpenWA, 17.9k, built on Baileys / whatsapp-web.js) carry ban risk by their own README. | KC on **Telegram** (grammY, MIT). WhatsApp only for **business bots KC builds for shops** (orders, support), which the policy still allows, via the official Cloud API (whatsapp-api-js, MIT) |
| FLUX.2 [dev] for free images | Cloudflare lists $0.00041 per 512² output tile per step; a 1024² image at 25 steps is about **$0.04** ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Too costly for a free tier. | FLUX.2 [klein] 4B for free users ($0.000287 per output tile, steps fixed at 4, [changelog](https://developers.cloudflare.com/changelog/post/2026-01-15-flux-2-klein-4b-workers-ai/)); FLUX.2 [dev] for Pro and edits |
| supertonic for read-aloud | Now under the `supertone-oss-archive` org, last push Sep 2026 | Kokoro (Apache-2.0) in the browser via kokoro-js; browser-whisper (MIT) for offline voice typing |
| "headroom 82k stars" compression | I could not find a repo matching that. | microsoft/LLMLingua (7k, MIT) for the server side |
| marker for documents | Code is Apache-2.0, but its model weights have their own terms | Check the weight terms before paid use; docling (72k, MIT) is the safer first choice |

## 2. Market facts that change priorities

- **ChatGPT Go** is ₹399/month in India with UPI, and was offered free for a year from 4 Nov 2025 ([Gulf News](https://gulfnews.com/technology/chatgpt-go-plan-launched-in-india-for-rs399-1.500237780), [India.com](https://www.india.com/technology/india-gets-chatgpt-go-for-free-but-does-it-offer-everything-the-paid-plans-do-8165755/)). KC cannot win on plain chat price in India. It must win on things Go does not do.
- **Why people pay:** higher usage limits was the top single reason (19%) in a PYMNTS survey; early features only 4% ([PYMNTS](https://www.pymnts.com/report/study/ai-users-hit-the-wall-and-reach-for-their-wallets/)). Pro must show its limits plainly.
- **Subscriptions plus credits** is the norm: of 44 AI-native web products, 84% sell subscriptions and 64% sell usage or extra credits ([a16z](https://a16z.com/100-gen-ai-apps-7/)).
- **Phone app builders already exist:** Vibecode, Rork, Bolt, Replit, Blink and others build mobile apps from a chat, mostly from $20/month, in English ([vibecodeapp](https://www.vibecodeapp.com/best/ai-app-builders), [catdoes](https://catdoes.com/blog/ai-mobile-app-builder)). These are vendor comparisons. KC's opening is price, local languages and voice.

## 3. Wider ideas, ranked by revenue impact (my judgement)

1. **Business pack, a higher-priced plan.** Shops pay more than students.
   - WhatsApp order/support bot built for the shop (allowed use, official API).
   - Receipt photo → expense sheet (bhimrazy/receipt-ocr, 773, MIT idea).
   - Quotes, invoices, Google-review replies, a menu or price-list page in one tap.
2. **Study mode that brings students back daily.**
   - Photo of a textbook page → lesson, quiz, then spaced revision (HKUDS/DeepTutor, 67.7k, Apache-2.0 ideas; ts-fsrs, MIT, for review timing).
   - In Hindi, Punjabi and the other 14 languages, with voice.
3. **Every creation is shareable.** Apps, images, CVs and slides get a link with "Made with KC, make your own". Referral: a free Pro week per friend who signs up, shared from the phone's share sheet. Evidence for this is vendor blogs only ([Cello](https://cello.so/blog/referral-programs-for-ai-tools/), [Andrew Chen](https://andrewchen.substack.com/p/braindump-on-viral-loops)); measure it with analytics.
4. **Plans built around limits.** Free with a daily count shown; Pro with clearly bigger limits; credits for images, video and music. Regional prices.
5. **Coding from the phone, done properly.**
   - Run code in the browser: Pyodide (15k, MPL-2.0) for Python; vivari (129, MIT, early) as a WebContainer-style option to watch.
   - Design presets from VoltAgent/awesome-design-md (141k, MIT).
   - "Turn my old website into an app" from open-lovable (29k, MIT) ideas, for sites the user owns.
6. **Telegram bot** linked to the same KC account (grammY, MIT).
7. **Offline on any phone:** transformers.js (16.5k, Apache-2.0) and wllama (MIT) as the fallback when WebGPU is missing.

## 4. Suggested order

1. Cloudflare token (owner), then our own router with Bifrost/Portkey ideas.
2. FLUX.2 klein images for free users, dev for Pro.
3. Share links and referral, plus analytics (umami, MIT) to measure them.
4. Study mode.
5. Business pack and the business WhatsApp bot.
6. Phone coding upgrades, then Telegram.
