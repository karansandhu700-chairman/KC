# Launching KC in the App Store and Google Play

The `mobile/` folder is the KC phone app. It is an Expo app that shows the KC website and adds phone features:
Sign in with Apple, Google sign-in, the camera and photo library, push notifications, and Privacy Policy and Terms screens.
Everything else (chat, Code, files, voice, all the languages) comes from the website, so website updates reach the app without a new release.

**What is free and what is not.** Free today: installing from KC's own link (download.html) and the Microsoft Store (part 9).
Not free, and nobody can waive it: Apple (US$99 a year) and Google Play (US$25 once). Start with the free two.

These steps need **your own accounts**. Nothing here can be done for you, and **no key or password goes into chat**:
you type them only into the websites and terminals named below.

## 1. Accounts (one time)

| What | Cost | Where |
|---|---|---|
| Expo account (builds the app in the cloud) | Free plan works | expo.dev/signup |
| Apple Developer Program | US$99 a year | developer.apple.com/programs/enroll |
| Google Play developer account | US$25 once | play.google.com/console/signup |

## 2. Your details

The owner's name and support email are already in `mobile/src/legal.json`, so they show on the privacy, terms and
account deletion pages. If you change them, run `node scripts/build-legal.mjs` from the repo root.

`mobile/app.json`: the bundle ID and package are `app.kc.chat`. Change them now if you want another one;
they can't be changed after the first upload.

## 3. Link the app to Expo

On your computer, in the `mobile` folder:

```bash
npm install
```

```bash
npx eas-cli login
```

```bash
npx eas-cli init
```

`eas init` writes the project ID into `app.json` (`extra.eas.projectId`). Push notifications need it.

## 4. Google sign-in (optional, but the button only shows when it's set up)

1. In Google Cloud Console > APIs & Services > Credentials, create three **OAuth client IDs**: iOS (bundle `app.kc.chat`),
   Android (package `app.kc.chat` and the SHA-1 that `npx eas-cli credentials` shows), and Web.
2. Paste the three IDs into `mobile/app.json` > `extra` (`googleIosClientId`, `googleAndroidClientId`, `googleWebClientId`).
   Client IDs are public, not secrets.
3. In Cloudflare > Workers > kc-accounts > Settings > Variables, set `GOOGLE_CLIENT_ID` to the existing web ID
   **plus** the three new IDs, separated by commas.

Sign in with Apple needs nothing more: `APPLE_AUDIENCES = "app.kc.chat"` is already in `server/cloudflare/wrangler.toml`.

## 5. Photo storage (Cloudflare R2)

Photos taken in the app are always sent to the chat. They are also saved to your storage only when this is on:

1. Cloudflare dashboard > R2 > Create bucket named `kc-photos` (R2 has a free tier).
2. In `server/cloudflare/wrangler.toml`, remove the `#` in front of the three `[[r2_buckets]]` lines and push.
   Workers Builds redeploys the server on its own.

Until then the app says "Photo storage is not switched on yet." and still attaches the photo to the chat.

## 6. Build and send to the stores

**The first time, by hand** (Apple and Google both require a person here), in the `mobile` folder:

```bash
npx eas-cli build --platform all --profile production
```

```bash
npx eas-cli submit --platform ios --latest
```

EAS asks you to sign in to Apple and creates the signing certificates. Say yes when it offers to save an App Store Connect
API key: automatic uploads need it. For Google Play, download the `.aab` file from expo.dev and upload it yourself in
Play Console (Testing > Internal testing > Create release).

**After that, automatic.** `.github/workflows/mobile-app.yml` builds both apps on every change in `mobile/`, opens them on an
Android emulator and an iPhone simulator, and on `main` sends them to TestFlight and Google Play. To switch the sending on:

1. expo.dev > Account settings > Access tokens: create a token. In GitHub: KC repository > Settings > Secrets and variables >
   Actions > New repository secret, name `EXPO_TOKEN`.
2. In `mobile/eas.json`, add your app's number from App Store Connect (App Information > Apple ID) as
   `"ascAppId": "1234567890"` inside `submit.production.ios`.
3. For Google Play, upload a service account key at expo.dev > your project > Credentials > Android
   (steps: docs.expo.dev/submit/android).

Without `EXPO_TOKEN` the workflow still builds and tests; it only skips the sending. Android goes to the **internal** track as a
**draft** and iPhone goes to TestFlight, so nothing is public until you press release.

**New personal Google Play accounts** must run a closed test with at least 12 testers for 14 days in a row before Google
allows a public release. Line up the 12 people early.

## 7. Store pages

Everything is in `mobile/store/`:

- `listing.json`: name, subtitle, promotional text, keywords, description, short description, review notes (all checked against the store limits)
- `screenshots/iphone/` 5 × 1320×2868 (iPhone 6.9")
- `screenshots/ipad/` 5 × 2064×2752 (iPad 13")
- `screenshots/android/` 5 × 1080×1920 (phone)
- `screenshots/windows/` 5 × 1920×1080 (Microsoft Store)
- `feature-graphic.png` 1024×500 (Google Play), `icon-300.png` 300×300 (Microsoft Store)
- All pictures come from the real app: `node scripts/store-shots.cjs` makes them again after a design change
- App icon: `mobile/assets/icon.png` (1024×1024, no transparency)

- Support page: https://kc-app.pages.dev/support.html
- Privacy policy: https://kc-app.pages.dev/privacy.html
- Account deletion page (Google Play > App content > Data deletion): https://kc-app.pages.dev/delete-account.html

Also fill in, in the store consoles: Apple's App Privacy questions and Google's Data safety form (use the
privacy policy sections), the age rating questionnaire, and a demo login for App Review.

## 8. Selling Pro inside the apps (off until you switch it on)

Apple and Google require their own payment for digital subscriptions sold inside an app. Until this is set up, the phone app
sells nothing: no prices, no licence codes, no mention of paying elsewhere. People who bought Pro on the website get it in
the app by signing in. The code for store payments is written, using RevenueCat, which is free up to US$2,500 of sales a
month. **It has not been tested with real store payments, because that needs your store accounts.** To switch it on:

1. App Store Connect and Play Console: create two subscriptions, one monthly and one yearly.
2. revenuecat.com: create a project, add both apps and both products, and make an offering with a Monthly and an Annual package.
3. Put RevenueCat's two public keys in `mobile/app.json` > `extra` (`revenueCatIosKey` starts with `appl_`,
   `revenueCatAndroidKey` starts with `goog_`). These are public, not secrets.
4. Think of a long random password. In Cloudflare > Workers > kc-accounts > Settings > Variables, add it as the **secret**
   `RC_WEBHOOK_AUTH`. In RevenueCat > Integrations > Webhooks, set the URL to
   `https://kc-accounts.kc-84c38e03.workers.dev/store-webhook` and the authorization header value to the same password.
5. Buy once with a store test account (Apple sandbox, Google licence tester) and check that Pro turns on, before releasing.

## 9. Microsoft Store (free)

Microsoft charges no registration fee and takes a website that can be installed, which KC is. Checked on 25 December 2026:
learn.microsoft.com, "Publish a Progressive Web App to the Microsoft Store" and "Open a developer account".

1. Go to storedeveloper.microsoft.com > **Get started for free** and sign in with a personal Microsoft account.
   Microsoft checks your identity with a government ID and a selfie. Only you can do this part.
2. **Choose the right account type; it can't be changed later.** Microsoft says the individual account is for projects
   "not in relation to their business, trade, or profession". KC sells a paid plan, so the honest choice is **Company**. It is
   also free, but it asks for a D-U-N-S number or business papers, and a private person has none. So register as a sole
   proprietor first (in Hungary: egyéni vállalkozó). Stripe asks for the same thing before it pays out real money.
3. Partner Center > Apps and games > **New product** > **MSIX or PWA app**. Reserve the name `KC: AI Chat & Website Builder`.
4. Product management > **Product Identity**: copy Package ID, Publisher ID and Publisher display name.
5. pwabuilder.com: enter `https://kc-app.pages.dev/` > Start > **Package For Stores** > Windows > Generate Package. Paste the three
   values and download the package.
6. Back in Partner Center > **Start your submission**. Upload both package files (`.msixbundle` and `.classic.appxbundle`). The texts are
   in `listing.json` > `microsoftStore`, the pictures in `screenshots/windows/`. Declare two things: the app shows **live AI content**
   (policy 11.16) and uses a **third-party payment** (policy 10.8).
7. Submit. Microsoft says the review usually takes 24 to 48 hours.

Changes to the website reach the Windows app by themselves; only a new name or icon needs a new package.

## What can still get the app rejected

1. **Apple guideline 4.2 (Minimum Functionality).** Apple rejects apps that are mostly a website in a frame. KC adds native
   sign-in, camera, photo library, file saving and, once set up, store payments, which helps, but a rejection is still possible.
   If it happens, reply in App Store Connect describing these native features. Google Play is usually less strict.
2. **A review login that doesn't work.** Make a fresh KC account for the reviewer and check it signs in on the day you submit.
3. **Forms that don't match the app.** The App Privacy and Data safety answers must say what the privacy policy says,
   including that messages go to outside AI companies.
