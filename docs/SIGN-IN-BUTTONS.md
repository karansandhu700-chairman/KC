# Ways to sign in to KC

| Way | Who can use it | What the owner must do | Cost |
|---|---|---|---|
| Email and password | everyone | nothing | free |
| Phone number and password | everyone | nothing | free |
| Without an account | everyone | nothing | free |
| Fingerprint, face or screen lock | everyone with an account, on a phone or computer that has it | nothing | free |
| GitHub | people with a GitHub account | press one button, once | free |
| Code by phone, in Telegram | people with Telegram, in every country | about 2 minutes, once | free |
| Code by email | everyone with an email | a free Brevo account, about 5 minutes, once | free, up to 300 emails a day |
| Code by text message | people in the countries the owner allows | the same Brevo account, and SMS credits bought there | paid, for each message |
| Google | people with a Google account | about 10 minutes, once | free |
| Apple | people with an Apple account | join the Apple Developer Program | $99 a year |

A button shows only when it works. Until then it stays hidden, so nobody taps a button that does nothing.

Everything is set up inside KC: sign in with the owner's email, then **Owner panel > Application > Sign-in buttons**.

## Forgot password
The customer types the email or phone number, chooses where the code goes (Telegram, text message or email: only the ways that are switched on and that belong to the account), types the 6 digits and sets a new password. A code lives 10 minutes and allows 5 tries. The recovery code from sign-up works always, even when nothing is switched on.

## Code by phone, in Telegram: about 2 minutes, free
1. In Telegram, open **@BotFather** (blue tick), press Start and send `/newbot`.
2. Name: **KC**. Username: any free name that ends in `bot`.
3. Copy the token it answers with and paste it in KC under **Sign-in buttons**, nowhere else. KC checks it and stores it locked.

Telegram itself proves that the number belongs to the person, so nobody can type somebody else's number.

## Code by email, and by text message
Paste a free Brevo key under **Sign-in buttons** for codes by email. Text messages use the same key and cost credits: buy them at Brevo first, then name the country codes KC may write to. KC stops at a daily maximum, because thieves make money with codes sent to expensive countries.

## GitHub: one press
1. Press **Switch on GitHub**. GitHub opens with everything filled in.
2. Press GitHub's green **Create GitHub App** button. GitHub sends you back to KC and the button is on for everyone.

GitHub's secret goes straight from GitHub to KC's server, which stores it locked. Nobody types or sees it.
KC reads the person's confirmed email and name, nothing else. **Switch off** removes it again.

## Google: about 10 minutes, and Google wants the owner to do it
1. Open https://console.cloud.google.com/auth and sign in. Create a project named **KC** and press **Get started**.
2. Fill in: app name **KC**, your email, audience **External**. Finish.
3. **Branding**: home page `https://kc-app.pages.dev/`, privacy policy `https://kc-app.pages.dev/privacy.html`. Leave the logo empty: a logo starts a Google review.
4. **Audience**: press **Publish app**. Otherwise only test users can sign in.
5. **Clients** > **Create client** > **Web application**. Under **Authorized JavaScript origins** add this one:
   - `https://kc-app.pages.dev`
6. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`), paste it in KC under **Sign-in buttons > Google** and press **Save**. The client ID is public. The client *secret* is not needed: never paste it anywhere.

Google does not allow its sign-in inside the Instagram, Facebook and TikTok browsers, so KC leaves the button out there.
Email and password work everywhere.

## Apple: only with the paid Apple Developer account ($99 a year)
Apple gives the ID a website needs only to paying members. When there is a membership:

1. https://developer.apple.com/account > **Identifiers**: an App ID `app.kc.chat` with **Sign in with Apple** on.
2. **Identifiers** > **+** > **Services IDs**: name KC, identifier `app.kc.chat.web`. Turn on **Sign in with Apple** > **Configure**:
   - domain `kc-app.pages.dev`
   - return URL `https://kc-app.pages.dev/`
3. Tell Claude it is done. The ID goes in `kc-config.js` (`appleServicesId`) and is added to `APPLE_AUDIENCES` in `wrangler.toml`
   (`app.kc.chat,app.kc.chat.web`).
