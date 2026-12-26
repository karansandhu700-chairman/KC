# KC plan and work log

> ALL saved plans (A–G) and the build order: see docs/plans/README.md
> Saved plans A–D (waiting for "do it"): see docs/plans/kc-plans-a-to-d.md
> Second opinion and corrections (Plan E): see docs/plans/kc-plan-e-second-opinion.md
> Device Studio and new ideas (Plan F): see docs/plans/kc-plan-f-device-studio-and-new-ideas.md
> Futuristic features (Plan G): see docs/plans/kc-plan-g-futuristic.md


The one file to read first. Updated at every step: what was done, an honest verdict, and what is next.
Older notes in NEXT.md are partly out of date; this file wins where they differ.

## Goal (Karan's words, kept)

- Monthly revenue from KC: a multi-model AI app with tools, chat and everyday work.
- Main selling point: coding from a phone, for people without a computer, with a live screen that changes as code is written.
- A global app for everyone, every language, not only India.
- Legitimate in every way: official services only, no scraping, no reverse engineering, no hacks.
- As good as ChatGPT at what people actually do, without copying ChatGPT's look.

## Fixed rules (never break)

1. Sign-up stays. Never remove it, never say "no account".
2. Pricing is a monthly (or yearly) subscription. Never lifetime or one-time.
3. Never send any email without Karan's explicit OK for that exact batch.
4. No new websites or dashboards unless a paying client needs one.
5. Test every step like a real user, with screenshots, and judge it honestly before reporting.
6. Never promise a feature that does not work.
7. Never ask users for keys or big downloads in the chat; those stay in Settings.
8. Don't send the same screenshot again; only send one when it shows something new.

## How each step is judged

- Does it move KC toward paying monthly users? If not, don't do it.
- Does it work for a real person on a phone, in their language?
- Is it legitimate and safe for their data?
- Was it tested end to end, and is anything untested said plainly?

## Log

Newest first. Verdict = honest judgement after testing.

| Date | Step | Verdict |
|---|---|---|
| 13 Dec | Temporary chat (kc-tempchat.js): dashed-bubble button on a new chat | 11/11 used like a person would: answers normally; memory not sent, nothing remembered; not listed; nothing stored on the phone; not synced; gone after closing KC or starting a new chat. Caught two of my own bugs while testing (answer text vanished; header button broke the layout). |
| 13 Dec | Started this plan file as the single log | Old NEXT.md points here now. |
| 13 Dec | Apps in the preview: saved data, downloads, clean exports (kc-apprun.js) | Fixed a hidden crash: every app that saved data died in the preview. 4 apps used like a person would, 9/9. Real AI app quality not tested here. |
| 13 Dec | Slides from chat: real .pptx in any language (KCTools.pptx) | Works in English and Hindi, checked with a PowerPoint reader and drawn. Real AI slide writing not tested here. Also fixed "make a PDF price list". |
| 13 Dec | Better images via Puter (GPT Image), old route as fallback | 7/7. Real Puter image quality not tested (blocked here). |
| 12 Dec | Code builder speaks the user's language; tidier Code chat | 6/6. Real AI language-following not tested. |
| 12 Dec | Code chat: code folded behind "Show code" | 7/7. |
| 12 Dec | One-tap Publish to name.puter.site | 5/5 with a Puter stand-in; real Puter not tested. |
| 12 Dec | Busy-time answers and photo editing via Puter (user-pays, no key) | 9/9 with a stand-in. |
| 12 Dec | KC's own backup AI on Cloudflare (server code + deploy workflow) | Built and tested (46 server tests) but NOT live: the GitHub secret CLOUDFLARE_API_TOKEN reaches the workflow empty. App only uses it once the server reports it. |
| 12 Dec | Plain-word errors and + menu in glass | Done. |
| 12 Dec | Free web search (GDELT, Wikipedia, Open-Meteo) with cited sources | Done. Headlines only, not full articles. |
| 26 Dec | Search starts by itself in 20 languages; exchange rates, gold and bitcoin (Frankfurter); studies with DOI (Crossref); the news of the day (Wikipedia); weather from MET Norway | Done. Open-Meteo is out: its free service is for non-commercial use, and KC sells Pro. |
| 12 Dec | Read Excel, PowerPoint, voice recordings; no raw bytes to the AI | Done. |
| 12 Dec | KC Glass design and gold logo | Done. |
| 2026-12-13 | Short video from a sentence ("make a video of…"), free through Puter, with Save video | video_check 8/8 | Good; real video quality must be judged on a phone |
| 2026-12-13 | Pro plan no longer promises KC Cloud AI or 500 requests a day (not live). Free lists what is free | test_four 29/29 | Honest now |
| 2026-12-13 | Settings in plain words: AI models, Speed or quality, AI on this phone (offline), Skill library, My skills, Your own AI keys (optional) | screenshot | Clearer |
| 2026-12-13 | New words in all 14 languages; Punjabi added (15 total); old pay-once lines deleted | lang_check pa/hi/ar/ja/es, no errors | Good; Punjabi covers main screens, not every sub-page yet |
| 2026-12-13 | Agents A–Z checked like a user (20 steps: open, templates, create, chat, run a goal, share link, import, edit, delete). Fixed: Agents was missing from the + menu; running a goal showed the whole instruction wall as your message; [[step done]] tags showed in answers; Instagram/YouTube 'data' tools would make up follower and view numbers (removed, old tags now do an honest web search); search error promised 'Pro includes Groq/Gemini' and gave key steps in chat (now plain); agent subtitle | agents_az 20/20, all suites pass | Good. Still weak: the agent writes before its web search returns, so results come after the posts |

## Next, in order
1. Agents: feed web-search results back so the agent writes with them (search first, then write).
2. Punjabi for remaining sub-pages.
3. Backup AI goes live once the Cloudflare token reaches GitHub Actions.

## Known problems, open

- Backup AI not live until the Cloudflare token reaches GitHub Actions (Repository secret, exact name CLOUDFLARE_API_TOKEN).
- Nothing touching real AI, Puter or the live site can be tested from the work environment (those hosts are blocked there); each such item needs a check on a phone.
- 4 follow-up sales emails sit unsent in Gmail by Karan's choice until KC can deliver.
