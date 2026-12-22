# Ship KC for iPhone, iPad and Android

**Release state on 22 December 2026 — testing only.** Both developer memberships are outstanding. This branch contains a release workflow. No store account, production signing profile, upload, approval or sale is implied.

Use this Expo project for both platforms. It uses the identifier `app.kc.chat` and loads the published KC website. The old top-level Android wrapper uses a different package. Do not submit that wrapper. Confirm that the intended bundle identifier is available in both consoles before registering it.

## What runs now

| GitHub Actions workflow | What it does | Boundary |
| --- | --- | --- |
| [Browser checks](../.github/workflows/keychat-check.yml) | Chromium and WebKit touch tests, app workflows, old-phone checks, file exports and screenshots | Test users and local responses |
| [Mobile and account checks](../.github/workflows/kc-mobile-check.yml) | Runs the Worker suites with local fixtures, rebuilds legal pages, checks listing assets, validates TypeScript, exports both JavaScript bundles | No signed builds |
| [Native QA](../.github/workflows/kc-native-qa.yml) | Compiles an Android QA APK for arm64 and x86_64 and an iPhone simulator app. Exercises first launch and records evidence | Public repository standard runners only. No production credentials |
| [KC store staging](../.github/workflows/kc-store.yml) | From main, reruns checks, compares the hosted files, builds with EAS and auto-submits the selected platform | TestFlight and Google Play internal draft only |

The QA Android package is `app.kc.chat.qa`. Download the **KC-Android-QA** artifact, extract it and check the included checksum before installing on a test device. QA signing is disposable. Use test data only. Once you opt in, the shell loads the **published website**, which can be older than the branch. The iOS simulator build cannot be installed on a personal iPhone. TestFlight requires signing.

## One-time account work

1. The owner completes [Apple Developer enrollment](https://developer.apple.com/programs/enroll/) and [Play Console registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). Apple lists US$99 per membership year with regional pricing. Google lists US$25 once. Complete identity checks and agreements directly in the consoles. No fees have been authorised here.
2. Register the identifiers and create the two store records. Enable Sign in with Apple for the Apple app identifier. Check the seller name against the operator in [legal.json](src/legal.json). Configure App Store Connect upload access and an Android upload keystore plus Play App Signing. Store backups of the production signing material in approved secure storage.
3. With an authorised Expo account and the selected build budget, run the following from `mobile/` on a trusted machine. Confirm the project belongs to the intended owner. Commit only the public project linkage. Complete signing and submission credential setup through EAS. Configure the [Google service account](https://docs.expo.dev/submit/android/) in EAS for the intended Play app and an [App Store Connect API key](https://docs.expo.dev/submit/ios/) for Apple.

```bash
npm ci
npx eas-cli@28.5.0 login
npx eas-cli@28.5.0 init
npx eas-cli@28.5.0 credentials --platform android
npx eas-cli@28.5.0 credentials --platform ios
```

4. Configure a GitHub environment named `kc-stores` for main. Set the secret `EXPO_TOKEN` and environment variable `KC_ASC_APP_ID` for iOS, the numeric store record ID. Keep private keys, passwords, recovery codes and service account files out of the repository, chat and logs. Check EAS quotas and any fees before starting a production build.
5. Google login is optional. Until configured the native button stays hidden. Put the public platform client IDs in `app.json` under `extra` and configure the corresponding allowed audiences in the Worker. Android needs the correct release signing fingerprint. Configure APNs and FCM and verify delivery on physical devices before promoting notifications.

## Release validation

- Run `node scripts/build-legal.mjs` at the repository root after legal changes. Check the [privacy policy](../privacy.html), [terms](../terms.html) and [support page](../support.html) against actual processing, providers and retention. The public deletion request route is `support.html#delete`. Verify the support inbox and establish how identity will be verified and requests fulfilled. Check requests from the app's Account view and from the website.
- Deploy the additive [D1 schema](../server/cloudflare/schema.sql) before the Worker through the approved deployment route. Check the reports queue and account deletion with a disposable test account. Verify the live site serves the same web and legal files as the signed build expects. This repository can deploy on a main change. Coordinate deployment and rollback before merging.
- From `mobile/`, run `node store-check.mjs`, `node --test store-check.test.mjs` and `node store-check.mjs --release all` with the public Apple ID variable available. With no project or store linkage, the last command should stop. It cannot verify membership, signing keys or funding.
- On physical phones test consent, decline, restoring and withdrawing permission from Settings → Privacy Policy, app resume, camera and library selection, denied permissions, voice, file download/share, account deletion, content reporting, screen readers and offline recovery. Check that app checkout stays absent even on weak networks and after deep links. Confirm the privacy statements, data usage forms and age rating. Test a report with no private client data and verify the owner can process it.
- Apple may consider a web-based wrapper insufficient under [guideline 4.2](https://developer.apple.com/app-store/review/guidelines/). Show working native utility to reviewers. Verify AI data permission, content moderation and third-party services. Review Google's [AI content](https://support.google.com/googleplay/android-developer/answer/13985936?hl=en) and [deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) requirements. Do not turn on external digital checkout inside the app. A future in-app subscription release needs compliant purchasing, restoration, renewals, refunds and server entitlements.

## Staging and review

From Actions → KC store staging → Run workflow, select **main** and the desired platform. The workflow runs `eas build --non-interactive --platform … --profile production --auto-submit --wait` with remote version increments. A failure stops the run. Check EAS submission status, then verify the exact build numbers in each store. A successful build alone does not establish successful delivery.

- Apple receives a TestFlight build. Check internal group distribution settings before staging. Complete App Privacy, export compliance, age rating, review contact, an isolated review account and the store listing. Select the tested build and submit it for review.
- Google receives an internal draft. [Expo supports an initial internal submission](https://docs.expo.dev/submit/android/) after account setup. Complete the Play listing, Data safety, deletion link, access instructions and rating. New personal accounts require a [closed test with 12 testers opted in continuously for at least 14 days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) before applying for production access. Internal testing is separate.
- Upload the reviewed [listing text](store/listing.json) and screenshots in the consoles. [Auto-submit](https://docs.expo.dev/build/automate-submissions/) does not publish metadata. The selected files are 1 through 5 for each of iPhone (1320×2868), iPad (2064×2752) and Android (1080×1920). Omit 6-signin while it advertises an unconfigured option. Recapture anything that differs from the final signed build. Listing checks cover lengths and dimensions only.
- Authorize public release only after device QA, verified billing boundaries, required testing and store approval. If a problem appears, stop distribution, expire the TestFlight build or halt the Play rollout, revert the affected code through a reviewed change and submit a corrected build with a higher build number. Do not remove customer records during rollback.
