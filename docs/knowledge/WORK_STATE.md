# Where the work stands, 27 December 2026

**Live since 27 Dec 2026, 07:37 UTC:** app `040a444` (`keychat-v188-stop`), server `2f68106a4342`, database steps 0001 to 0010. Checked on the live site as a new customer, on phone and computer, with a real PDF and with Stop. **To go back:** app `af49170` (version 187); the server did not change.

**Version 189, on the work branch, not live:** a press during the dark and light change is never lost (measured in Chrome's engine: 18 of 90 lost before, 0 of 199 now; Safari's engine lost none, but opens the box sooner now). Languages: the newest texts were translated again from clearer English, every one was turned back into English, and 1,451 texts in 45 languages were corrected by hand. The checks now also refuse a currency the English does not have, KC called a company, and names that were never in the English. Icelandic, Uzbek and Azerbaijani keep only hand-written words, because the model gets more than one text in ten wrong there; the rest shows in English. The plan is called Pro everywhere. GitHub's build tools are up to date. Three faults in the code, found while reading the languages and mended: KC told people to type a word for "undo" that it did not understand in 42 languages (it now takes whatever word it shows); ordinary questions were taken for an order ("the best credit cards" in Spanish gave flashcards, "is it safe to eat raw eggs" gave a scam check, "how do I file for divorce" in Russian too), because one word counted anywhere in the sentence; and an example nobody touched could stay in the list on a slow phone. `.github/meaning.json` holds 196 such questions and the real orders; `lang-check.cjs` asks them all. The server does not change. **To go back after it is live:** app `040a444`.

**Before it goes live:** `scripts/translate/redo.json` names the texts whose English became clearer after they were translated (the running job leaves them alone otherwise). The workflow "translate" does those and Marathi; then build, delete `raw/` and `redo.json`, run every check.

**After that:** the same check for the older machine texts that are live already, about 1,400 in each language (workflow "translate", what = live).

**Not taken:** pull request #100 (React Native 0.89), it breaks the Android and the iPhone build; #98 (TypeScript 7) is only for checking and can wait.

A notice has travelled through Mozilla; Google and Apple are not tried.

## Next, in this order

1. The GitHub secret `CLOUDFLARE_API_TOKEN` (owner), then the protected copy of the site.
2. Then the repository private, and a small public one that sends old visitors on.

## Waiting for the owner

Permission to sell, Revolut Pro, postal address for the legal pages, store accounts, Google Search Console.

## Not decided

Old files nobody uses (`Key-Chat-Platinum-*.zip`, `kc-mark.png`, `scrolltest.html`): delete or keep.
