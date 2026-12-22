# KC

KC is a phone-first assistant for asking questions, building documents and making websites. Use **Chat** for conversations and files or **Code** for projects and previews.

[Open the current website](https://karansandhu700-chairman.github.io/KC/) · [Launch audit](docs/KC-LAUNCH-AUDIT.md) · [Phone builds](mobile/LAUNCH.md) · [Owner decisions](DECISIONS.md)

On iPhone, open the site in Safari and use Share → Add to Home Screen. On Android, use the install option in your browser. The native iOS and Android project lives in `mobile/`. A source branch can be ahead of the public website.

### Accounts, prices and privacy

- Try KC as a guest or sign in with an individual account. Save the recovery code in a safe place. Signing out leaves local conversations on the device.
- The web version offers Free and Pro. The India prices in the code are ₹299/month and ₹2,999/year. The phone builds show plan status without selling a subscription.
- KC can use its account server and cloud models. Providers may have limits or charges. A key is optional for some services. Keep secrets out of chat and source control.
- Online requests can send messages, context and attachments to providers. Read the [privacy policy source](mobile/src/legal.json) and [support and deletion information](support.html).
- The owner can prepare a property page, follow-up draft and invoice in Account → Earn. The owner records actual payments separately. Local records can be lost if site data is cleared.

## What it does

Type what you want. KC works out which tool to use.

| You type | What happens |
| --- | --- |
| a question | chat with fallback to available providers |
| attach a photo and ask about it | the image is read by a vision model |
| `create an image of a sunset` | an image is generated |
| `make a pdf about our pricing` | a real PDF, built in your browser |
| `make an excel of the tiers` | a real .xlsx, with numbers as numbers |
| `create a word document about X` | a real .docx |
| `make a csv of the leads` | a real .csv, openable in Excel |
| `zip these up` | a real .zip |
| attach a photo, `remove the man on the left` | the photo is edited (backgrounds on the phone; other edits with your Google or OpenAI key) |
| `write an email to sam@acme.com about the invoice` | a ready-to-send email, with buttons that open your mail app or Gmail filled in |
| `एक पीडीएफ बनाओ` / `haz un pdf` / `اعمل ملف pdf` / `做一个PDF` | the same, in Hindi, Hinglish, Spanish, Portuguese, French, Indonesian, Turkish, Russian, Arabic, Urdu, Bengali or Chinese |

The interface has a translation catalogue for 15
languages: English, Arabic, Spanish, Hindi, French, Portuguese, German,
Indonesian, Turkish, Russian, Urdu, Punjabi, Bengali, Chinese and Japanese (Arabic and
Urdu right to left). Some new screens are still in English. Use the language button
on the home and welcome screens.

KC in your language: [English](https://karansandhu700-chairman.github.io/KC/en/) · [العربية](https://karansandhu700-chairman.github.io/KC/ar/) · [Español](https://karansandhu700-chairman.github.io/KC/es/) · [हिन्दी](https://karansandhu700-chairman.github.io/KC/hi/) · [Français](https://karansandhu700-chairman.github.io/KC/fr/) · [Português](https://karansandhu700-chairman.github.io/KC/pt/) · [Deutsch](https://karansandhu700-chairman.github.io/KC/de/) · [Bahasa Indonesia](https://karansandhu700-chairman.github.io/KC/id/) · [Türkçe](https://karansandhu700-chairman.github.io/KC/tr/) · [Русский](https://karansandhu700-chairman.github.io/KC/ru/) · [اردو](https://karansandhu700-chairman.github.io/KC/ur/) · [বাংলা](https://karansandhu700-chairman.github.io/KC/bn/) · [中文](https://karansandhu700-chairman.github.io/KC/zh/) · [日本語](https://karansandhu700-chairman.github.io/KC/ja/) Voice typing listens in the chosen language,
and read-aloud picks a voice for the language of the text.
Plans show prices in USD, EUR, GBP, INR or AED. Word files written in Arabic,
Urdu, Persian or Hebrew run right to left.

The browser builds file exports locally. Asking AI to write the contents or analyse an attachment may use online services.

If it picks the wrong tool, every reply carries **Answer in chat instead**, and
you can force a tool with a slash: `/pdf`, `/xlsx`, `/docx`, `/csv`, `/zip`,
`/image`, `/chat`.

Also included: voice in and voice out, a coding studio with per-file diffs and
preview, document reading (PDF, DOCX, CSV, text), and an offers and invoices
desk for freelance work.

## Limits

- Review drafts before sending. KC can open a mail client with prepared content. You decide whether to send it.
- Image generation and editing depend on the selected service, available credentials and limits.
- Some non-Latin PDFs are rendered as page images. Choose Word if you need editable text.
- Closed browser tabs do not provide a reliable background task runner. KC uses a separate Cloudflare Worker for accounts, model routing and billing.
- A local static server still points at the configured production services. Use the fixture tests for development. Never enter real customer credentials or trigger real transactions in a test.

## Run and check the source

Use Node 24 for the full set of tests. Start the website from the repository root.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Open <http://127.0.0.1:8765/>. In a separate terminal run the checks below. CI also runs a combined undefined-name check, mobile TypeScript compilation, listing validation and Expo exports for both platforms.

```bash
npm install --no-save playwright@1.51.1 acorn eslint@9 globals@15
npx playwright install chromium webkit
node .github/decisions-guard.cjs
node .github/kc-tools-test.cjs
node .github/kc-brain-test.cjs
node .github/undef-check.cjs
node .github/kc-launch-test.cjs
node .github/kc-account-ui.cjs
node .github/keychat-check.cjs
node mobile/store-check.mjs
node --test mobile/store-check.test.mjs
```

Follow the [account and payment workflow](.github/workflows/kc-mobile-check.yml) for SQLite fixtures. Each server suite must finish without a FAIL line. The [browser workflow](.github/workflows/keychat-check.yml) includes Linux browser dependencies. After editing the web sources, regenerate the old-phone edition using [the legacy build](scripts/build-legacy.mjs) and update versioned assets and the service worker together.
