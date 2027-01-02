# The owner's GitHub list, looked at for KC (30 December 2026)

A shortlist, not an installation. 42 packages were looked up in the npm and PyPI registries (version, date, licence) and 14 project pages were read. The rest of the list was sorted by name and section only: its links, licences and claims are **not** checked.

KC is a web app without a build step plus a Cloudflare Worker. Anything that needs its own server, Python, React or a graphics card does not fit as it is.

## Worth trying, in this order

| What | For KC | Licence | Known | Not known |
|---|---|---|---|---|
| Qwen3.8-27B on Cloudflare | Possible stronger model for Pro (KC 1 Max) | Apache-2.0 on the project page; weights have their own file | Not on Cloudflare's list of models that need paid billing. Costs 4.5 times (input) and 10.7 times (output) as much as KC's everyday Gemma 4 26B | Whether its answers are better in KC's languages: run `scripts/real-answers.mjs` with both |
| ricky0123/vad with Silero | Voice talks that notice better when someone has finished speaking | ISC, model MIT | 0.0.31 of 12 September 2026, runs in the browser | Size on the phone, iPhone behaviour |
| Kokoro | A more natural reading voice without a provider | Apache-2.0 | Page lists English, Spanish, French, Hindi, Italian, Japanese, Portuguese, Chinese. No Arabic, German or Punjabi | Which of these the browser version (last release May 2025) speaks; download size |
| f/prompts.chat | Ideas for everyday skills | Prompts CC0, code MIT | Free to reuse | Quality of each prompt |

## Ideas to build ourselves

- **Hermes Agent** (MIT) turns finished work into a skill and improves it. For KC: "Do it this way next time", which keeps the person's own way of working, on their device, seen and editable. Free: 3 ways; Pro: more. Not built or decided.
- **OpenClaw** (MIT) answers where people already chat. For KC: a daily message only when the person asks for one. Not built or decided.

## Not now

| What | Why |
|---|---|
| promptfoo | MIT and good; now part of OpenAI. `scripts/real-answers.mjs` already tests the whole app, which promptfoo would not do by itself |
| Open WebUI | Its name may not be removed above 50 users in 30 days without permission |
| LibreChat, assistant-ui | MIT; a whole other app, or React. Useful to compare features with |
| Lago | AGPL-3.0 and an own server |
| MinerU, Docling, Crawl4AI, browser-use, LiteLLM, Graphiti | Python and an own server. MinerU also asks that online services name it |
| mem0 | Needs a server or a paid AI by default; KC keeps memory on the device |
| Remotion | Own licence, to be read before any paid use |
| PDF.js, WebLLM, on-device text reading, Whisper, Stripe, RevenueCat, passkeys | KC already has these |

## Built from the lists, 30 December 2026

| Part | What it took |
|---|---|
| PDF tools | The idea of Stirling-PDF and pdfcpu. Inside KC: @cantoo/pdf-lib and signature_pad (MIT) |
| My papers | The idea of paperless-ngx; no code |
| My invoices | The idea of Invoice Ninja; no code |
| Translator for two | Whisper and Silero, already in KC |
| Flashcards | ts-fsrs 6.0.1 (MIT); found while searching, not on the lists |

`docs/KC-ENGINE.md` describes each part, `docs/knowledge/LICENSE_INVENTORY.md` holds the licences.

Sources: the project pages on github.com, registry.npmjs.org, pypi.org and Cloudflare's Workers AI pricing and model pages, read on 30 December 2026.
