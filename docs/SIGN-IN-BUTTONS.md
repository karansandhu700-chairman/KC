# Ways to sign in to KC

| Way | Who can use it | What the owner must do | Cost |
|---|---|---|---|
| Email and password | everyone | nothing | free |
| Without an account | everyone | nothing | free |
| Fingerprint, face or screen lock | everyone with an account, on a phone or computer that has it | nothing | free |
| GitHub | people with a GitHub account | press one button, once | free |
| Google | people with a Google account | about 10 minutes, once | free |
| Apple | people with an Apple account | join the Apple Developer Program | $99 a year |

A button shows only when it works. Until then it stays hidden, so nobody taps a button that does nothing.

Everything is set up inside KC: sign in with the owner's email, then **Account > Sign-in buttons**.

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
5. **Clients** > **Create client** > **Web application**. Under **Authorized JavaScript origins** add these two:
   - `https://kc-app.pages.dev`
   - `https://karansandhu700-chairman.github.io`
6. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`), paste it in KC under **Account > Sign-in buttons > Google** and press **Save**. The client ID is public. The client *secret* is not needed: never paste it anywhere.

Google does not allow its sign-in inside the Instagram, Facebook and TikTok browsers, so KC leaves the button out there.
Email and password work everywhere.

## Apple: only with the paid Apple Developer account ($99 a year)
Apple gives the ID a website needs only to paying members. When there is a membership:

1. https://developer.apple.com/account > **Identifiers**: an App ID `app.kc.chat` with **Sign in with Apple** on.
2. **Identifiers** > **+** > **Services IDs**: name KC, identifier `app.kc.chat.web`. Turn on **Sign in with Apple** > **Configure**:
   - domains `kc-app.pages.dev` and `karansandhu700-chairman.github.io`
   - return URLs `https://kc-app.pages.dev/` and `https://karansandhu700-chairman.github.io/KC/`
3. Tell Claude it is done. The ID goes in `kc-config.js` (`appleServicesId`) and is added to `APPLE_AUDIENCES` in `wrangler.toml`
   (`app.kc.chat,app.kc.chat.web`).
