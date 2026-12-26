# Test results, 26 December 2026

Run on the work branch, on this computer, with a real browser and made-up customers. Where the real AI or the real Stripe answered, the line says so.

| What | Result |
|---|---|
| Server: accounts, licences, payments, agent, limits, withdrawal, push, limits per day (21 files, `npm test`) | all passed |
| Faults found by the independent check, played again (`found-test.mjs`) | 25 of 25 |
| Chat files and backups made to attack KC (`import-safe-check`) | 316 attacks on each way in, nothing ran |
| Backup, chat file and publishing (`backup-check`) | all passed |
| Made files and changes to them (`files-check`) | 31 of 31 |
| Real Stripe in test mode: buy, renew, refund, cancel (`real-stripe.mjs`) | 13 of 13 |
| Buying in the app: accept, pay, receipt, withdraw (`buyer-check`) | 40 of 40 |
| Owner's pages (`owner-check`) | 50 of 50 |
| Sign-in, voice, styles, logos, files, examples, links | all passed |
| Code section (`code-check`), website builder (`site-builder-check`) | 51 of 51, 65 of 65 |
| Files, sums and languages of the tools (`kc-tools-test`) | 547 of 547 |
| Real AI, new app with new server code, 26 Dec: KC 1, KC 1 Max, KC 1 Code, the last helper, agent in the app and on the server, quote and change of it, offer letter, budget, form, scam check, office letter, study, podcast, explainer video, photo look | all worked. Found and fixed: old dates in documents |
| KC agent: logic and screens | 58 and 49 passed |
| "Only KC's own AI" (`own-only-check`) | passed |
| Nine sizes, 320 to 1920 pixels, light and dark, 35 screens each | 630 screens, nothing cut off, nothing slides sideways |
| Reading aids and contrast (axe), 140 screens | one point left: the input is partly covered while the + menu is open |
| Published copy: lock, private files, copyright (`copy-lock-check`) | passed |
| Every button on the desktop version: 650 pressed on 157 screens | 0 problems |
| Types, code rules, formatting, owner's decisions | clean |

## Two tests that were wrong themselves

- The size test never closed the sign-in screen, so 630 good results meant nothing. Now it does, and a fault put in on purpose was found on two sizes.
- The "only own AI" test loaded the page again before the setting was saved.

## Not tested

- How good KC 1 Max is over many hard questions: only two were asked.
- Real phones, real blind users, more than a few people at once.
- Live card payments, store builds on a real phone.
