# KC plan and work log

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
| 12 Dec | Read Excel, PowerPoint, voice recordings; no raw bytes to the AI | Done. |
| 12 Dec | KC Glass design and gold logo | Done. |

## Next, in order

1. Video, if Puter's free allowance supports it; otherwise say so.
2. Pro plan: it promises "KC Cloud AI, 500 requests/day, no keys" but the server has no AI keys. Rewrite it to promise only what works.
3. Settings in plain words (no provider or model jargon up front).
4. Translations: every new string in all 14 languages, add Punjabi, remove stale "Pay once" lines from i18n.js.

## Known problems, open

- Backup AI not live until the Cloudflare token reaches GitHub Actions (Repository secret, exact name CLOUDFLARE_API_TOKEN).
- Nothing touching real AI, Puter or the live site can be tested from the work environment (those hosts are blocked there); each such item needs a check on a phone.
- 4 follow-up sales emails sit unsent in Gmail by Karan's choice until KC can deliver.
