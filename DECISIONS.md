# KC: decisions the owner has made

These are fixed. Any person or any AI session working on this repo reads this file first.
`node .github/decisions-guard.cjs` checks them and fails the build if one is broken.

1. **Name.** The app is called **KC** ("Kay-See"). The words "Key Chat", "Key AI" and "Keylyra" do not appear in anything the user sees. The app links only to its own site, never to another company's domain.
2. **No forced password.** The app opens straight, with no lock screen. Customers sign in with their own email account (never a shared password); the owner is recognised by the server. A password is optional and only if someone sets it in Settings.
3. **Sections.** Two sections only: Chat and Code. The Earn desk is owner-only (#owner).
4. **Payments are automatic.** The customer pays on the Revolut link and comes back; KC claims the payment for their signed-in account and Pro turns on by itself, with no "I have paid" button and no code to paste. The first licence is short (7 days). The owner's check (`approvePayment`) makes it the full month or year, and a rejected claim (`rejectPayment`) turns Pro off.
5. **Money and keys.** Never ask a user for an API key, password or secret in chat. The owner's UPI ID is never stored in the repo. Prices are not invented.
6. **AI.** KC's own server is the first model in the chain. Free shared models are the fallback, not the plan. KC's own models are the KC 1 family (KC 1, KC 1 Code, KC 1 Max, KC 1 Mini). The app always says what each one is built on, and never claims KC trained them.
7. **Old phones.** `legacy.html` (built by `node scripts/build-legacy.mjs`) is the copy for phones like the iPhone 6 (iOS 12). It must parse as ES2020 with no `?.` or `??`. The service worker installs only the CORE file list; heavy files are cached when first used.
8. **Safety.** Nothing is pushed live, sent, spent or deleted without the owner's yes.
9. **KC keeps itself up to date** (asked by the owner, 25 December 2026). New designs, colours and tools are looked up every week (`.github/workflows/scout.yml`) and AI models are checked every day (`upkeep` in the server), with nobody asking for it. The limits: a new design is only offered with a preview, a person's page changes only when they tap "Use this design"; a new model is used only after it passes KC's own small exam and stays under the price limit set for its job, and KC goes back by itself if it gets worse; nothing is bought. Off switch: `KC_AUTO_MODELS = "off"` in `server/cloudflare/wrangler.toml`.
