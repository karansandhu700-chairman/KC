# Feature inventory

Status on 27 December 2026, on the work branch. "Verified" means a named check ran and passed; where the AI's words were recorded instead of live, it says so. The checks are in `.github/` and `server/cloudflare/`.

## Chat

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Chat with streaming answers, stop, edit, try again, several chats | IMPLEMENTED + VERIFIED | press-all-check, keychat-check; answers recorded, not live AI | KEEP EXISTING |
| KC 1 (everyday questions) | IMPLEMENTED + VERIFIED | real-ai.mjs with Cloudflare's real AI on 25 Dec; live site still runs the version before | KEEP EXISTING |
| KC 1 Max (Pro) | IMPLEMENTED + VERIFIED | real-ai.mjs on 26 Dec with Cloudflare's real AI: a price sum with waste, profit and VAT solved right in 13 s. Two questions, not a quality study | UPGRADE EXISTING |
| KC 1 Code | IMPLEMENTED + VERIFIED | real-ai.mjs on 26 Dec: a tip calculator in 18 s, no errors, right sum. One page only | UPGRADE EXISTING |
| KC 1 Mini, on the phone itself | IMPLEMENTED BUT UNVERIFIED | Loads and answers in a computer browser; not tried on a real phone | KEEP EXISTING |
| Spare helpers when KC 1 is busy, and the person's own keys | IMPLEMENTED + VERIFIED | kc-models-check, npm test | KEEP EXISTING |
| Fair share of the free AI | IMPLEMENTED + VERIFIED | npm test | ADD NEW CAPABILITY |
| Line "You are chatting with AI"; messages left always shown | IMPLEMENTED + VERIFIED | buyer-check | ADD NEW CAPABILITY |
| Bring chats from ChatGPT and Claude | IMPLEMENTED + VERIFIED | import-check, buyer-check with made-up exports; a real export of the owner was not tried | INDEPENDENTLY IMPLEMENT |
| Memory: only what the person said | IMPLEMENTED + VERIFIED | kc-brain-test, agent-test | UPGRADE EXISTING |
| Two tabs at once lose nothing | IMPLEMENTED + VERIFIED | tabs-check | ADD NEW CAPABILITY |

## Making things

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Websites and small apps with preview, styles and changes in plain words | IMPLEMENTED + VERIFIED | code-check, site-builder-check | KEEP EXISTING |
| Word, Excel, PowerPoint, PDF, CSV, ZIP | IMPLEMENTED + VERIFIED | kc-tools-test, files-check | KEEP EXISTING |
| Logos, charts, CV, quotations | IMPLEMENTED + VERIFIED | logo-check, cards-check, examples-check | KEEP EXISTING |
| Pictures from words; photo looks; background change | IMPLEMENTED + VERIFIED | look-test, img-test; one real photo on 26 Dec, 2 s | KEEP EXISTING |
| Hidden "made by AI" note in pictures | IMPLEMENTED + VERIFIED | mark-check | ADD NEW CAPABILITY |
| Studio for Pro: plan, build and spec | IMPLEMENTED + VERIFIED | store-rules-check | KEEP EXISTING |
| Publishing a made page at a link | IMPLEMENTED BUT UNVERIFIED | backup-check with a pretend Puter: link, taken name, update, Private profile. Never tried with a real Puter account | KEEP EXISTING |
| Video from pictures and notes | IMPLEMENTED BUT UNVERIFIED | Works in the browser test; quality never judged by people | KEEP EXISTING |

## KC agent

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Plans, works, checks its own result, learns | IMPLEMENTED + VERIFIED | agent-test, agent-screen-check (recorded AI); one real job on 26 Dec, 18 s | UPGRADE EXISTING |
| Jobs that repeat, also when KC is closed | IMPLEMENTED + VERIFIED | server agent-test; one real job through the new server code on 26 Dec, 4 s | UPGRADE EXISTING |
| Stop, carry on later, three tries, daily limits | IMPLEMENTED + VERIFIED | agent-test | UPGRADE EXISTING |
| "Your job is ready" on a phone or computer with KC closed | IMPLEMENTED + VERIFIED | real-push on 27 Dec: a notice signed by KC travelled through Mozilla in half a second, empty. notice-check: what the device then shows. Not tried through Google or Apple | ADD NEW CAPABILITY |
| Corrections, and what KC is told to forget, also reach the jobs on the server | IMPLEMENTED + VERIFIED | agent-test (server), agent-screen-check (app); live since 27 Dec | ADD NEW CAPABILITY |

## Voice and languages

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Talk mode, dictation, voice notes without a key | IMPLEMENTED + VERIFIED | voice-check, hear-test | KEEP EXISTING |
| 75 languages and right-to-left | IMPLEMENTED + VERIFIED | lang-check; 61 are machine-made and marked so, no native speaker has read them | KEEP EXISTING |

## Account and safety

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Email with password, passkey, GitHub button, two-step sign-in | IMPLEMENTED + VERIFIED | login-check, login-test | KEEP EXISTING |
| Google sign-in | OWNER APPROVAL GATED | Built; needs the owner's free Google client ID | INTEGRATE |
| Apple sign-in | OWNER APPROVAL GATED | Built for the phone app; needs Apple's paid account | INTEGRATE |
| Export and delete everything | IMPLEMENTED + VERIFIED | backup-check (chats, pictures and files come back the same), npm test (delete) | KEEP EXISTING |
| "Only KC's own AI": no other free service gets the words, the voice or the search | IMPLEMENTED + VERIFIED | own-only-check | ADD NEW CAPABILITY |
| Report an answer | IMPLEMENTED + VERIFIED | npm test, keychat-check | KEEP EXISTING |
| Block list for harmful pictures, in the app and on the server | IMPLEMENTED + VERIFIED | kc-tools-test, img-test. Words only, in 9 languages; a clever wording can get past it | ADD NEW CAPABILITY |
| Chat files from strangers cannot run code in KC | IMPLEMENTED + VERIFIED | import-safe-check | ADD NEW CAPABILITY |
| Nightly clean-up of old counts and errors | IMPLEMENTED + VERIFIED | push-test | ADD NEW CAPABILITY |

## Money

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Card, Apple Pay, Google Pay through Stripe | OWNER APPROVAL GATED | SANDBOX PAYMENT VERIFIED: bought, renewed, refunded and ended at the real Stripe in test mode. Live waits for the owner | KEEP EXISTING |
| Payment link with a claim the owner confirms | IMPLEMENTED + VERIFIED | pay-test | KEEP EXISTING |
| Withdraw within 14 days with a receipt; "Money back" list for the owner | IMPLEMENTED + VERIFIED | withdraw-test, buyer-check | ADD NEW CAPABILITY |
| Owner's money page with true numbers only | IMPLEMENTED + VERIFIED | money-test, owner-check | ADD NEW CAPABILITY |
| Purchases inside the phone apps | IMPLEMENTED BUT UNVERIFIED | Built with RevenueCat; can only be tried with store accounts | KEEP EXISTING |

## Stores and publishing

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Install from the website, no store | IMPLEMENTED + VERIFIED | pwa part of store-rules-check | KEEP EXISTING |
| Android and iPhone apps | PARTIALLY IMPLEMENTED | Android builds on GitHub; no iPhone build without Apple's account | KEEP EXISTING |
| Google Play, App Store, Microsoft Store | OWNER APPROVAL GATED | Texts, pictures and steps are ready in mobile/LAUNCH.md | KEEP EXISTING |
| Squeezed, host-locked site from GitHub Actions | OWNER APPROVAL GATED | Runs green for the test address without publishing; needs one secret from the owner | UPGRADE EXISTING |

## Not used any more

| Feature | Status | Evidence | Decision |
|---|---|---|---|
| Two old ZIP packages, scrolltest.html, kc-mark.png | SUPERSEDED | Nothing in the app points to them. The ZIPs hold old copies of the app in a public repository | REPLACE WITH APPROVAL |

## Count

- IMPLEMENTED + VERIFIED: 34
- IMPLEMENTED BUT UNVERIFIED: 4
- PARTIALLY IMPLEMENTED: 1
- MISSING: 0
- OWNER APPROVAL GATED: 5
- SUPERSEDED: 1
