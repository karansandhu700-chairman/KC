# Stores

| Store | Cost | Ready | What only the owner can do |
|---|---|---|---|
| KC's own website, install button | 0 | **Live** | Nothing |
| Microsoft Store | 0 | Texts and pictures ready | A Company account, which asks for business papers |
| Uptodown, APKPure | 0 | The Android file is built on GitHub | Accounts |
| PWA lists, Product Hunt | 0 | Texts ready | Accounts, and a yes before posting |
| Google Play | 25 dollars once | Texts, pictures, answers to the forms are ready | Account, identity check, 12 testers for 14 days |
| App Store | 99 dollars a year | Texts and pictures ready, no iPhone build yet | Apple account, identity check |
| Samsung, F-Droid, Flathub, Chrome Web Store | | Not suitable | Samsung wants a company; the others want open code or something else than an app like KC |

The steps are in `mobile/LAUNCH.md`. Google's fees in the EU, the US and the UK are 10% for the store and 5% for its payments, by the state of December 2026.

## Things a reviewer looks at

- Reporting an AI answer: in the app. Deleting the account: in the app and on `delete-account.html`. Asking before the first message goes to an AI: in the phone app.
- Pictures from words: harmful requests are refused by KC and by the model.
- A test login for the reviewer: described in `mobile/store/listing.json`, `reviewNotes`.
