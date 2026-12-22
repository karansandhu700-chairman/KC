# KC launch audit · 22 December 2026

**Decision — continue testing. Hold public store release and paid acquisition.** The updated phone shell, website and Worker changes are in [pull request 97](https://github.com/karansandhu700-chairman/KC/pull/97). The starting point was [main at ee50f55](https://github.com/karansandhu700-chairman/KC/tree/ee50f5500d4e70b9ddff65c26d63f1b4f731c7b1). The changes do not update the live site until deployed.

The most practical first sale is a small service a customer can inspect before buying. KC can produce the property page, follow-up and invoice on a phone or desktop. For self-service Pro, first verify where the money goes, what access the buyer gets and what happens after cancellation. No real purchase, new paying customer or revenue was verified in this audit.

## What is already in the product

| Area | Present in the repository | Evidence and limits |
| --- | --- | --- |
| Chat and creation | Chat and Code navigation, voice, saved conversations, attachments, image tools, research, projects, website preview and document generation | Browser coverage includes project lifecycle, artifacts, formatting and file signatures. Provider uptime and answer quality vary. |
| Local and cloud | PWA, old-phone build, offline rendering, manual provider selection, local-only controls and a Cloudflare Worker for account and model requests | Offline shell and previously cached libraries are useful. Cloud answers still need a network. No completed model download or device performance benchmark was assumed. |
| Accounts | Email and password, recovery code, optional social providers, sync for selected data and deletion | Browser and Worker fixture tests cover separate layers. A signed-in fixture does not validate a production identity provider. |
| Business | Three-day client trial, free allowances, five price regions, Studio and CV upsell, Stripe and Revolut paths, owner payment queue, leads and invoices | Configured prices and recorded claims are separate from settled bank receipts. No live payment was initiated. |
| Native | Expo React Native WebView, Apple sign-in code, optional Google configuration, camera, library, push and offline policies | The core app is hosted. A successful shell build does not prove every hosted feature on physical devices. |
| Support and operations | Error queue, scheduled site checks, decision guard and release checks | The last [successful baseline monitor examined](https://github.com/karansandhu700-chairman/KC/actions/runs/50968098550) followed a [failure on the older site](https://github.com/karansandhu700-chairman/KC/actions/runs/50944421536). It checked web viewports and a synthetic signed-in state. This is historical evidence, not a live uptime guarantee. |

## What changed and why

| Priority | Finding | Change and verification |
| --- | --- | --- |
| Release blocker | The app could show web payment actions inside the phone shell. CSS alone did not cover every path. | Native plan rendering now shows access and usage only. Web checkout and claim paths are guarded. Tested with two browser bridge fixtures. Retest deep links on signed devices. |
| Release blocker | The phone app lacked a clear first-run choice before using cloud AI. Photo selection had a separate backup path. | Consent precedes the WebView. Users can decline, read local policies and withdraw permission from Settings → Privacy Policy. Selecting a photo prepares a local attachment. Sending for analysis can still share it with a provider. |
| Release blocker | There was no complete in-app path for flagging AI output, and support and deletion links were incomplete. | A flag opens a category and optional description. Reports exclude conversation text and attachments unless a person types details. The Worker accepts guest and signed-in reports, limits requests, deduplicates retries, limits review to the owner, clears reviewed details and removes linked reports at deletion. New public support and deletion request page. Deploy schema and Worker before relying on this. |
| High | One generation could spend more than one allowance. A blocked file request could alter chat history or clear the draft. | Resolve intent before editing, charge a single category and preserve drafts on refusal. Tested at the file limit and through the image path. Limits count requests. They do not guarantee a successful answer. |
| High | A guest could struggle to get back to sign-in. The owner could lose the Earn entry after a trial. | Restored the Account entry, direct sign-in form, recovery navigation and owner controls. Earn remains owner-only. Checked guest re-entry and an expired trial. |
| High | The annual offer used a fixed savings claim. Plan copy implied unlimited provider use or paid access to owner features. | The UI calculates savings per currency. The free plan shows the client allowances of 25 messages, 3 file exports and 3 image generations per day with a midnight UTC reset. Server and provider limits are separate. Pro describes Studio and CV benefits. India pricing stays ₹299 monthly and ₹2,999 yearly. Annual savings are ₹589 against twelve monthly payments. |
| High | Plan activation, receipt and cash collection could be confused. Invoice amounts could stay filled when changing clients. | Provisional access wording, signed-in checkout, currency-separated totals and editable overdue reminders. Changing the invoiced lead refreshes offer details. An empty quote no longer becomes a free offer. Invalid due dates are rejected. |
| Design | Crowded controls, long upgrade notices and the expanding listing form could obstruct taps on small screens. | Preserved the black and gold design. Tightened navigation, kept owner tabs visible, made the payment panel scroll into view, moved form feedback beside the field and added readable usage and reporting dialogs. Old-phone resources and cache versions were updated. |
| Operations | The old Android instructions target a different app. Prior site monitoring could report a rate-limited AI call as a pass. | Marked the old wrapper retired, added device build checks and store staging, marked skipped AI checks clearly, and made schema errors stop Worker deployment. Phone staging checks the hosted resources and the Worker’s read-only mobile readiness response. A missing reports table or a server without that check blocks the upload. |

## Tests and evidence

The numbers below describe distinct assertions or test cases within their own suites. They are not a percentage of the product tested. Browser and native runs are listed separately to keep the evidence clear.

| Suite | What was checked |
| --- | --- |
| [Core browser and JavaScript checks](https://github.com/karansandhu700-chairman/KC/actions/runs/51061036625) | 172 router and file assertions, 32 learning and routing checks, 18 owner decision checks, 58 scripts checked for undefined names and syntax. Project, archive, restore, file creation, local skills, offline rendering and credential persistence checks at 390 and 1440 px. |
| [Worker and mobile checks](https://github.com/karansandhu700-chairman/KC/actions/runs/51061036559) | The linked baseline run passed 195 Worker assertions. Two further release checks bring the total to 197 with SQLite and provider fixtures across 7 suites. Accounts, AI and readiness 83, errors 15, images 7, native integration 21, provisional payments 25, reading 17, Stripe 29. TypeScript and Expo iOS and Android exports passed. |
| [Feature flows](https://github.com/karansandhu700-chairman/KC/actions/runs/51058687012) | 320 and 1440 px web, 390 and 412 px simulated phone bridges, 768 px legacy, and a 375 px guest and owner journey. Checked draft preservation, allowance use, reporting and cancellation, plan restrictions, Hindi and Punjabi drafts, HTML file download, quote, lead, invoice and manual payment tracking. |
| Release checks | 5 submission configuration tests, generated policy consistency, text limits, icon and feature graphic, and 15 selected screenshot dimensions. Unconfigured release correctly stops for missing Expo project linkage and Apple store ID. Google sign-in screenshot excluded until that option is configured. |
| Phone evidence | [iPhone simulator job](https://github.com/karansandhu700-chairman/KC/actions/runs/51061025771/job/157657521638) compiled, installed and launched KC. The first screen showed consent, decline and both policy links. The Android APK built and passed signing and ZIP checks. Its initial emulator run stopped during virtual-device discovery. The final checks are tracked in [PR 97](https://github.com/karansandhu700-chairman/KC/pull/97). |

## First revenue experiment

**Sell an approved listing package to a local broker or developer.** Start with one property in Mohali, Chandigarh or Zirakpur. Ask for the public contact, approved property details, permission to use them and any mandatory disclosures. Keep private owner and buyer information out of the public page.

1. In the updated web app, sign in as owner and open **Account → Earn → Offers → Create a property listing**. Choose **Prepare a service quote** before filling the listing. Enter your agreed fee in INR and save the offer. No price is preselected. Adding an offer refreshes the form.
2. Reopen the listing form. Enter verified facts and the public WhatsApp number with country code. Choose English, Hindi or Punjabi for the editable follow-up. The property facts remain in the language entered.
3. Select **Preview listing**, then **Save HTML** or **Print or save PDF** where supported. Export before switching tabs. The HTML includes the approved public contact, a WhatsApp enquiry link and no private invoice or fee data. Hosting, sending and publication are separate actions.
4. Add the business under **Leads**, select the offer and agree the scope, fee, revisions and due date. Use **Get paid** to prepare the invoice. Check the recipient, tax details and payment instructions before sharing. Verify the receipt in the bank before marking it paid.
5. Check **Totals** for unpaid invoices and editable reminders. Export a private backup. These records are local to the browser and can disappear if the device is cleared.

Suggested opening message for individual review, never sent automatically

> Would a mobile page that turns a WhatsApp enquiry into a site visit help with your next listing? I can prepare one page, a printable sheet and a follow-up in English, Hindi or Punjabi using only the details you approve. May I show you a private preview for one property?

Measure qualified conversations, approved previews, paid invoices, hours spent, actual costs and repeat orders. The first useful evidence is a settled invoice with positive contribution after delivery costs. If previews do not generate interest, adjust the deliverable before funding ads. If buyers repeat, offer a monthly package priced against actual delivery effort.

### Web subscription economics

| Scenario, illustrative only | Gross billings | What remains uncertain |
| --- | --- | --- |
| 10 monthly subscribers in India | ₹2,990 per month | Fees, refunds, taxes, support and model usage |
| 10 annual subscribers in India | ₹29,990 billed for one year | Service costs over the year and renewal rates |

Do not combine one-off service receipts with recurring subscriptions. Do not count a trial, button click, submitted claim, manual status or simulated checkout as bank settlement. KC grants seven days of provisional access after a Revolut claim pending owner review. Verify payment recipient, amount, currency, grant, cancellation and refund with controlled test accounts first. For Stripe, verify test-mode webhooks and entitlement revocation before enabling a paid campaign. Track purchases against actual processor settlements. No new analytics service or advertising spend was introduced.

### Competitive position

- [TypingMind](https://www.typingmind.com/) offers a lifetime licence. Access to multiple models by itself is a weak reason for a monthly fee. Show the completed listing and follow-up first.
- [Lovable](https://lovable.dev/pricing) uses credits for building and running apps. A narrow, fixed-scope listing service is easier for a broker to evaluate than a broad website-builder promise.
- [Canva](https://www.canva.com/resumes/) already supports CV export. For a later CV offer, measure whether tailoring to a real role earns repeat use. PDF output alone is unlikely to justify a subscription.

These are product comparisons and hypotheses. There is no customer conversion study or verified sales history in this audit.

## What still blocks launch

1. No active developer accounts or production signing. Complete the [account and build runbook](../mobile/LAUNCH.md). The automated destinations are TestFlight and a Play internal draft. Review, tester requirements and public rollout remain separate.
2. The hosted app and server are still the existing production versions. Verify an approved migration of [schema.sql](../server/cloudflare/schema.sql) and the corresponding Worker, report queue, live policy pages and hosted app before staging. The phone shell loads those published files after consent. The QA APK uses a different package and test signing.
3. The operator is drafted as Karandeep Singh Sandhu with the supplied support email. Confirm the store seller identity, provider disclosures, retention, signed-device permissions, monitoring of the inbox and deletion requests. Translate new strings and run VoiceOver, TalkBack, enlarged-text, poor-network, device rotation and real camera, voice, export, notification and OAuth tests. Verify Apple account handling and entitlement restoration on real devices.
4. [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/) require attention to app utility, third-party AI permission and digital purchases. The WebView remains a review risk. Check [Google AI content rules](https://support.google.com/googleplay/android-developer/answer/13985936?hl=en), [data deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) and [billing requirements](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en). A flag button is only one part of moderation. Assign an owner to review reports and verify filtering and retention in operation.
5. For rollback, leave the branch unmerged to keep production unchanged. After a future release, pause distribution, revert the relevant commit via a reviewed change, restore the compatible Worker and web resources, advance the cache version and rerun smoke tests. Preserve additive database tables and customer records. Never reuse a production build number.
