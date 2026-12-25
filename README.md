# KC

**Your own API keys. No markup. Nothing stops working because you ran out of credits.**

KC is a web app that runs AI models from your phone's browser. There is
nothing to install and no account to create: open the page, add a key from a
provider you choose, and it works. Your key stays in your browser and talks to
the provider directly. With your own key KC never sits in the middle and never
adds a charge on top. Without a key, KC's free AI answers through KC's own
server. The free plan has a daily limit, and KC Pro removes it.

Live at <https://karansandhu700-chairman.github.io/KC/> — on iPhone, open
it in Safari and use Share → Add to Home Screen.

## Why bring your own key

Every competitor in this space sells credits. You buy a bundle, the AI makes a
mistake, and you pay again to have it fixed. The complaint is the same
everywhere, and it is structural: their revenue is your token spend.

KC cannot have that problem, because it never resells tokens. You pay the
provider directly, at their price, or nothing at all on a free tier.

There is a second reason, and it comes from Anthropic's own documentation.
[The Remote Control docs](https://code.claude.com/docs/en/remote-control) state:

> Subscription: available on Pro, Max, Ultra, Team, and Enterprise plans.
> **API keys are not supported.**

And [the Agent SDK quickstart](https://code.claude.com/docs/en/agent-sdk/quickstart):

> Unless previously approved, Anthropic does not allow third party developers to
> offer claude.ai login or rate limits for their products... **Use the API key
> authentication methods described in this document instead.**

Read together: if you hold an API key, the official mobile route is closed to
you — and bring-your-own-key is the only model a third-party app is permitted to
use. KC is built for exactly that gap.

## What it does

Type what you want. KC works out which tool to use.

| You type | What happens |
| --- | --- |
| a question | chat, with failover across every provider you have configured |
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

KC answers in whatever language you type or speak. The screens come in 14
languages: English, Arabic, Spanish, Hindi, French, Portuguese, German,
Indonesian, Turkish, Russian, Urdu, Bengali, Chinese and Japanese (Arabic and
Urdu right to left). They follow the phone's language, or the language button
on the home and welcome screens.

KC in your language: [English](https://karansandhu700-chairman.github.io/KC/en/) · [العربية](https://karansandhu700-chairman.github.io/KC/ar/) · [Español](https://karansandhu700-chairman.github.io/KC/es/) · [हिन्दी](https://karansandhu700-chairman.github.io/KC/hi/) · [Français](https://karansandhu700-chairman.github.io/KC/fr/) · [Português](https://karansandhu700-chairman.github.io/KC/pt/) · [Deutsch](https://karansandhu700-chairman.github.io/KC/de/) · [Bahasa Indonesia](https://karansandhu700-chairman.github.io/KC/id/) · [Türkçe](https://karansandhu700-chairman.github.io/KC/tr/) · [Русский](https://karansandhu700-chairman.github.io/KC/ru/) · [اردو](https://karansandhu700-chairman.github.io/KC/ur/) · [বাংলা](https://karansandhu700-chairman.github.io/KC/bn/) · [中文](https://karansandhu700-chairman.github.io/KC/zh/) · [日本語](https://karansandhu700-chairman.github.io/KC/ja/) Voice typing listens in the chosen language,
and read-aloud picks a voice for the language of the text.
Plans show prices in USD, EUR, GBP, INR or AED. Word files written in Arabic,
Urdu, Persian or Hebrew run right to left.

Files are built **in the browser**, with no library downloaded and no server
involved. Nothing you write is sent anywhere except to the model provider you
chose.

If it picks the wrong tool, every reply carries **Answer in chat instead**, and
you can force a tool with a slash: `/pdf`, `/xlsx`, `/docx`, `/csv`, `/zip`,
`/image`, `/chat`.

Also included: voice in and voice out, a coding studio with per-file diffs and
preview, document reading (PDF, DOCX, CSV, text), and an offers and invoices
desk for freelance work.

## What it does not do

Stated plainly, because a tool that pretends is worse than one that is honest.

- **It cannot send email by itself.** A web page has no way to send mail. KC writes the email and opens your own mail app or Gmail with everything filled in; you tap Send.
- **Photo edits other than backgrounds need a key.** Background changes run on the phone with no key. Other edits use Google's or OpenAI's image model, so they need a Google Gemini key (free from AI Studio) or an OpenAI key.
- **PDFs in non-Latin scripts are pictures of the pages.** Arabic, Hindi,
  Chinese and other scripts come out correctly, but the phone draws each page,
  so that text can't be selected or searched and the file is larger. Latin
  PDFs have real, searchable text. Ask for a Word file when you need to edit.
- **It does not work while closed.** A browser page cannot run when it is
  closed. Scheduled work and alerts need a server, which KC does not have yet.

## Getting a key

Free, no card needed: **Groq**, **Google AI Studio**, **Cerebras**. Several
models also work with no key at all, though those are shared by everyone and
run out at busy times.

Settings → AI providers → paste the key → Save and test.

## Running it yourself

The app is plain HTML, CSS and JavaScript with no build step, so opening it needs nothing installed:

```bash
npm start          # the app on http://localhost:8765
```

To change it:

```bash
npm install        # ESLint, Prettier, TypeScript, and the checks that run before every commit
npm run check      # everything GitHub checks in "KC code quality", in under a minute
npm test           # only the server tests, each with its own empty database in memory
node .github/keychat-check.cjs    # the app in a real browser (needs npm start and Playwright)
```

Settings of the server are listed in `.env.example`. Real values are never saved in this repository.

### Where things are

| Folder | What is in it |
|---|---|
| `index.html`, `*.js`, `*.css` | The web app. `account.js` is sign-in, `plans.js` payments, `kc-design.css` the design |
| `lang/` | The words of every language, one file each |
| `legacy/`, `legacy.html` | The same app for old phones, made by `scripts/build-legacy.mjs`: never edit it by hand |
| `art/`, `logo/`, `fonts/`, `vendor/` | Pictures, logos, fonts and other people's libraries |
| `server/cloudflare/` | KC's server: `worker.js`, its tests, `schema.sql` and the numbered steps in `migrations/` |
| `server/cloudflare/site/` | What `kc-app.pages.dev` adds: caching, safety headers, the test site |
| `mobile/` | The iPhone and Android app (Expo, TypeScript) |
| `.github/` | The automatic checks and the hourly robot that tests the live app |
| `scripts/`, `docs/` | Tools, and how the design, payments and sign-in work |

### Going live

1. Try it on the test site, <https://staging.kc-app.pages.dev>. It shows the work branch and has its own server and empty database.
2. A push to `main` puts the app live. The server is published with the commands at the top of `server/cloudflare/wrangler.toml`.
3. The robot checks the live app every hour. `/health` on the server answers 200 when the database is well and 503 when it is not.
