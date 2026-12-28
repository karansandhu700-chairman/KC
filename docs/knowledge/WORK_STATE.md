# Where the work stands, 27 December 2026

**Live since 27 Dec 2026, 16:39 UTC:** app `7d3281f` (`keychat-v189-press`), server `2f68106a4342` (not changed), database steps 0001 to 0010. Every GitHub check passed on that version before it went live. Checked on the live site: 149 presses during the light change, 0 lost; "undo" in every language; 121 ordinary questions, none misread; sign-in screens on phone and computer; one real answer. **To go back:** app `040a444` (version 188).

**Version 189, what is new:** a press during the dark and light change is never lost (measured in Chrome's engine: 18 of 90 lost before, 0 of 199 now; Safari's engine lost none, but opens the box sooner now).

Languages: the newest texts were translated again from clearer English in 42 languages, every one was turned back into English to find changed meanings, and 9,019 texts in 45 languages were corrected or written by hand (`scripts/translate/hand/fix.json`). All 1,828 texts are there in the 14 hand-written languages and traditional Chinese; the machine languages have nearly all. Icelandic, Uzbek and Azerbaijani keep only hand-written words, because the model gets more than one text in ten wrong there; the rest shows in English. The build refuses a currency the English does not have, KC called a company, a lost {1}, a mixed alphabet and names that were never in the English. The plan is called Pro everywhere. The older machine texts, about 1,400 in each language, were read only in part.

So that longer words fit: the tabs of the CV builder, the model buttons and the set-up buttons wrap or shrink; the headings and job states in the CV builder follow the language.

Three faults in the code, found while reading the languages and mended: KC told people to type a word for "undo" that it did not understand in 42 languages (it now takes whatever word it shows); ordinary questions were taken for an order ("the best credit cards" in Spanish gave flashcards, "is it safe to eat raw eggs" gave a scam check), because one word counted anywhere in the sentence; and an example nobody touched could stay in the list on a slow phone. `.github/meaning.json` holds 196 such questions and the real orders; `lang-check.cjs` asks them all. The server does not change.

**Version 190, tested on the work branch, not live:** the button "Add uncensored models" is gone (owner, 28 December 2026), with its four models in saved settings and old backups, and three entries in the link and skill lists. On the server: while customers pay every month through one Stripe account, a key of another Stripe account is refused, because KC would lose sight of their payments (`guard-test.mjs`).

**For version 191:** the check of the older machine texts (workflow "translate", what = live); 16 texts on the Models screen that are still English in every language; words on built websites that fall back to English in languages with Latin letters.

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
