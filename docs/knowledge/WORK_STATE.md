# Where the work stands, 27 December 2026

**Live since 27 Dec 2026, 07:37 UTC:** app `040a444` (`keychat-v188-stop`), server `2f68106a4342`, database steps 0001 to 0010. Checked on the live site as a new customer, on phone and computer, with a real PDF and with Stop. **To go back:** app `af49170` (version 187); the server did not change.

**Version 189, on the work branch, not live:** a press during the dark and light change is never lost (measured in Chrome's engine: 18 of 90 lost before, 0 of 199 now; Safari's engine lost none, but opens the box sooner now); 158 texts in 45 languages corrected by hand; 51 sentences the app no longer shows taken out of every language; the plan is called Pro everywhere; GitHub's build tools up to date. The machine is redoing the newest texts and turns each one back into English, so a changed meaning is found (`node scripts/translate/back.mjs`).

**After that:** the same check for the machine texts that are live already (workflow "translate", what = live).

**Not taken:** pull request #100 (React Native 0.89), it breaks the Android and the iPhone build; #98 (TypeScript 7) is only for checking and can wait.

A notice has travelled through Mozilla; Google and Apple are not tried.

## Next, in this order

1. The GitHub secret `CLOUDFLARE_API_TOKEN` (owner), then the protected copy of the site.
2. Then the repository private, and a small public one that sends old visitors on.

## Waiting for the owner

Permission to sell, Revolut Pro, postal address for the legal pages, store accounts, Google Search Console.

## Not decided

Old files nobody uses (`Key-Chat-Platinum-*.zip`, `kc-mark.png`, `scrolltest.html`): delete or keep.
