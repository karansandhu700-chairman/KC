# Where the work stands, 28 December 2026

**Two lines of work joined, 31 December 2026 (branch, not live):** nine commits of 28 December (`claude/upbeat-cerf-r3xgac`: finished tools behind every form, quotations and receipts, sums as formulas, live rates, honest CVs, My business, four reasons to pay) were never published and were missing on the branch with the KC engine. They are now in it. Where both had the same thing: a new invoice opens My invoices (it remembers who still owes money), quotations and receipts are laid out in the chat (`kc-bill.js`), and My business fills in both. The answer rules are the ones measured on 20 real questions. My business stands in Settings, General, because the first page holds at most 11 lines. "Match your CV to a job" had lost its translation in all 75 languages; it is back.
**Rule for every new text:** 75 languages, not 15. The 15 by hand, then the workflow "KC languages" for the others, `node scripts/translate/build.mjs`, and `back.mjs` read before it is committed.

**Live now, since 28 Dec 2026, 10:57 UTC:** app `b33e957` (`keychat-v192-love`), server `87cd0c2dd6c0` (Cloudflare version 79ee36f2-5e6d-43d8-acc2-1133aef3094b, no new migration). Checked on the live site: 32 checks on phone and computer, 81 changed files are the tested ones, a phone with 191 gets 192, a new customer's walk through sign-in, and three real questions to the AI. To go back: app `5eab0eb`, server version 50122923-a636-45ba-8b41-dc63cef47e72.

**Before that, since 28 Dec 2026, 08:43 UTC:** app `5eab0eb` (`keychat-v191-calm`), the server as before. Checked on the live site, phone and computer: few choices, every line of Settings opens its screen, the open chat stays, a phone with 190 gets 191, the live files are the tested files, one real answer. The iOS 16 job of "Old iPhone check" stopped once on main ("Target closed" while opening an Excel file; first time in 40 runs) and passed when started again on the same code; if it comes back, look at `kcFiles.xlsxText` in that engine.

**Before that, since 28 Dec 2026, 05:47 UTC:** app `65df8cc` (`keychat-v190-models`), server `ffb7d95d14e5` (Cloudflare version `50122923-a636-45ba-8b41-dc63cef47e72`), database steps 0001 to 0010 (no new one). Every GitHub check passed on that version before it went live. Checked on the live site, phone and computer: the button is gone, a saved model of that kind is taken out and KC 1 answers, the live files are the tested files, the sign-in screens, one real answer. **To go back:** app `7d3281f` (version 189), server Cloudflare version `0afccb9c-84eb-430e-b05d-90b544cecc0e`.

**Version 189, what is new:** a press during the dark and light change is never lost (measured in Chrome's engine: 18 of 90 lost before, 0 of 199 now; Safari's engine lost none, but opens the box sooner now).

Languages: the newest texts were translated again from clearer English in 42 languages, every one was turned back into English to find changed meanings, and 9,019 texts in 45 languages were corrected or written by hand (`scripts/translate/hand/fix.json`). All 1,828 texts are there in the 14 hand-written languages and traditional Chinese; the machine languages have nearly all. Icelandic, Uzbek and Azerbaijani keep only hand-written words, because the model gets more than one text in ten wrong there; the rest shows in English. The build refuses a currency the English does not have, KC called a company, a lost {1}, a mixed alphabet and names that were never in the English. The plan is called Pro everywhere. The older machine texts, about 1,400 in each language, were read only in part.

So that longer words fit: the tabs of the CV builder, the model buttons and the set-up buttons wrap or shrink; the headings and job states in the CV builder follow the language.

Three faults in the code, found while reading the languages and mended: KC told people to type a word for "undo" that it did not understand in 42 languages (it now takes whatever word it shows); ordinary questions were taken for an order ("the best credit cards" in Spanish gave flashcards, "is it safe to eat raw eggs" gave a scam check), because one word counted anywhere in the sentence; and an example nobody touched could stay in the list on a slow phone. `.github/meaning.json` holds 196 such questions and the real orders; `lang-check.cjs` asks them all. The server does not change.

**Version 190, what is new:** the button "Add uncensored models" is gone (owner, 28 December 2026), with its four models in saved settings and old backups, and three entries in the link and skill lists. On the server: while customers pay every month through one Stripe account, a key of another Stripe account is refused, because KC would lose sight of their payments (`guard-test.mjs`).

**Version 191, LIVE since 28 December 2026, 08:43 UTC (commit 5eab0eb, the owner said yes):** the owner (28 December 2026): "It's too many options, anyone can confuse." Measured with the same signed-in free person on a 390 by 844 phone, version 190 against 191: menu 8 lines, now 3 (KC agent, Projects, Scheduled; the owner also sees the owner panel); first page of Settings 23 lines, now 11, and it fits on one screen; start screen 7 pictures, now 3 with the last chat and "More ideas"; icons under an answer 9, now 5 with the rest behind More. Models, keys, skills and Studio are under Advanced. Nothing was taken away: `centres.js` (a second "What KC can do" page) is gone, its privacy switch "Local-only mode" is now in Settings, Security and login. The rules and the limits are in `docs/DESIGN.md`, "Few choices"; `keychat-check.cjs` counts the lines. Also mended: tapping a project (live since long) or a line in Settings closed the chat that was open, because everything marked `data-open` was taken for a chat. App only, the server does not change. **To go back from 191:** app `65df8cc`.

**Version 192, LIVE since 28 December 2026, 10:57 UTC (commit b33e957, the owner said yes):** the owner wants an app people love to use again and again. The plan, the research and what KC never does are in `docs/COME-BACK.md`. New: the start screen follows the hour and has four tabs with everyday questions; "Your work" shows everything a person made, with pictures; lists can be ticked and wait on the start screen; a finished file says "Done in 12 sec" and offers a change; next steps about the person's own subject; "My morning", only for people who switch it on; the owner sees how many people really came back. The server has one change (two more counters in `STEPS`), no new database step. The privacy page says what the device remembers for that count. The iOS 16 check stopped now and then (4 of 20 runs, also on the live version). Read from its crash file: the Linux build of that engine frees a web font twice (cairo); iPhones do not use that code, so this one check now runs without web fonts (40 of 40 passed). Card titles get their size at once, so a long word is never broken, not even for one frame (75 languages, 7 sizes measured). Found with real questions to KC's own AI: 45 of 101 everyday questions got a wrong hidden instruction from the skill library ("Give me a packing list" got "Interview Me", "clean a coffee machine" got "Clean Code"), and "more clients for my salon" got links to VPN programs. Now 0 of 112 (`.github/skills-pick-test.cjs`); the library is only for questions about software or when a skill is asked for. To put it live: the server first, then main. Way back: app `5eab0eb`, server version `50122923-a636-45ba-8b41-dc63cef47e72`.

**Still open, less urgent:** the texts of the Skills page (under Advanced) are English in every language; the check of the older machine texts (workflow "translate", what = live); words on built websites that fall back to English in languages with Latin letters.

**On hold, by the owner (28 December 2026):** everything about getting paid. No new payment company is connected or written to until the owner says so. `docs/GET-PAID.md` has the facts.

**Not taken:** pull request #100 (React Native 0.89), it breaks the Android and the iPhone build; #98 (TypeScript 7) is only for checking and can wait.

A notice has travelled through Mozilla; Google and Apple are not tried.

## Next, in this order

1. The GitHub secret `CLOUDFLARE_API_TOKEN` (owner), then the protected copy of the site.
2. Then the repository private, and a small public one that sends old visitors on.

## Waiting for the owner

Permission to sell, Revolut Pro, postal address for the legal pages, store accounts, Google Search Console.

## Not decided

Old files nobody uses (`Key-Chat-Platinum-*.zip`, `kc-mark.png`, `scrolltest.html`): delete or keep.
