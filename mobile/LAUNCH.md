# Launching KC in the App Store and Google Play

The `mobile/` folder is the KC phone app. It is an Expo app that shows the KC website and adds phone features:
Sign in with Apple, Google sign-in, the camera and photo library, push notifications, and Privacy Policy and Terms screens.
Everything else (chat, Code, files, voice, 15 languages) comes from the website, so website updates reach the app without a new release.

These steps need **your own accounts**. Nothing here can be done for you, and **no key or password goes into chat**:
you type them only into the websites and terminals named below.

## 1. Accounts (one time)

| What | Cost | Where |
|---|---|---|
| Expo account (builds the app in the cloud) | Free plan works | expo.dev/signup |
| Apple Developer Program | US$99 a year | developer.apple.com/programs/enroll |
| Google Play developer account | US$25 once | play.google.com/console/signup |

## 2. Fill in the details only you know

1. `mobile/src/legal.json`: set `"operator"` (your name or company) and `"contact"` (a support email).
   Then run `node scripts/build-legal.mjs` from the repo root so `privacy.html` and `terms.html` match.
   Both stores ask for a contact in the privacy policy.
2. `mobile/app.json`: the bundle ID and package are `app.kc.chat`. Change them now if you want another one;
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

```bash
npx eas-cli build --platform all --profile production
```

```bash
npx eas-cli submit --platform ios --latest
```

```bash
npx eas-cli submit --platform android --latest
```

The first time, EAS asks you to sign in to Apple and creates the signing certificates. For Google Play, the
first upload must be done by hand in Play Console (Internal testing > Create release), then `eas submit` works.
Android goes to the **internal** track as a **draft**, so nothing is public until you press publish.

## 7. Store pages

Everything is in `mobile/store/`:

- `listing.json`: name, subtitle, promotional text, keywords, description, short description, review notes (all checked against the store limits)
- `screenshots/iphone/` 6 × 1320×2868 (iPhone 6.9")
- `screenshots/ipad/` 6 × 2064×2752 (iPad 13")
- `screenshots/android/` 6 × 1080×1920 (phone)
- `feature-graphic.png` 1024×500 (Google Play)
- App icon: `mobile/assets/icon.png` (1024×1024, no transparency)

Privacy policy URL: https://karansandhu700-chairman.github.io/key-chat/privacy.html

Also fill in, in the store consoles: Apple's App Privacy questions and Google's Data safety form (use the
privacy policy sections), the age rating questionnaire, and a demo login for App Review.

## Two things to know before you submit

1. **Paid plans.** Apple and Google require their own in-app purchase system for digital subscriptions bought
   inside an app. So the app hides KC's web checkout and says "Pro can't be bought inside the app yet."
   Selling Pro in the apps needs in-app purchases added later (for example with RevenueCat). Revolut payments
   keep working on the website.
2. **Apple guideline 4.2 (Minimum Functionality).** Apple rejects apps that are mostly a website in a frame.
   KC adds native sign-in, camera, photo library and notifications, which helps, but a rejection is still possible.
   If it happens, reply in App Store Connect describing these native features; Google Play is usually less strict.
