# Google and Apple sign-in buttons

Both are built into the sign-in screen and the server. Each button shows by itself once its ID is filled in.
Until then it stays hidden, so nobody taps a button that does nothing. The IDs are public, not secret.

## Google: free, about 10 minutes
Only the owner of the Google account can do this.

1. Open https://console.cloud.google.com/auth/overview and sign in. Create a project named **KC** and press **Get started**.
2. Fill in: app name **KC**, your support email, audience **External**, your contact email. Finish.
3. **Branding**: home page `https://kc-app.pages.dev/`, privacy policy `https://kc-app.pages.dev/privacy.html`. Leave the logo empty: a logo starts a Google review.
4. **Audience**: press **Publish app**. Otherwise only test users can sign in.
5. **Clients** > **Create client** > **Web application**. Under **Authorized JavaScript origins** add these two:
   - `https://kc-app.pages.dev`
   - `https://karansandhu700-chairman.github.io`
6. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`) and give it to Claude. Don't share the client secret; KC doesn't use it.

Claude then puts it in `kc-config.js` (`googleClientId`) and `server/cloudflare/wrangler.toml` (`GOOGLE_CLIENT_ID`).

Google does not allow its sign-in inside the Instagram, Facebook and TikTok browsers, so KC leaves the button out there.
Email and password work everywhere.

## Apple: needs the paid Apple Developer account ($99 a year)
Apple gives the ID a website needs only to paying members. When there is a membership:

1. https://developer.apple.com/account > **Identifiers**: an App ID `app.kc.chat` with **Sign in with Apple** on.
2. **Identifiers** > **+** > **Services IDs**: name KC, identifier `app.kc.chat.web`. Turn on **Sign in with Apple** > **Configure**:
   - domains `kc-app.pages.dev` and `karansandhu700-chairman.github.io`
   - return URLs `https://kc-app.pages.dev/` and `https://karansandhu700-chairman.github.io/KC/`
3. Tell Claude it is done. The ID goes in `kc-config.js` (`appleServicesId`) and is added to `APPLE_AUDIENCES` in `wrangler.toml`
   (`app.kc.chat,app.kc.chat.web`).
