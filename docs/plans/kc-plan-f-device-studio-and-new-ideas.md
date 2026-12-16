# Plan F: Device Studio (Karan's idea) and new ideas from a deeper search

Checked 16 December 2026. Stars and licences from the GitHub search API that day;
web facts link to their source. Repos judged from descriptions and READMEs only.

## 1. Karan's idea: preview that opens like a real browser and a real phone

What exists today (checked in the code):
- `kc-browser.js` already opens a full-screen "KC Browser" with an address bar
  (a page picker), back, reload, Phone / Tablet / Desktop sizes, an error counter
  with "Ask AI to fix", and "New tab".
- The older preview sheet in `index.html` only resizes an iframe (Fit, Phone 390px,
  Tablet, Desktop).

What is missing, and what would make it a "wow" moment:

| Add | Why | Built from (licence) |
|---|---|---|
| Real browser look: tab strip, padlock, the real public address (e.g. `name.puter.site` once published) | People see exactly what visitors will see | Our own code |
| Real phone frame: notch, status bar (time, battery), home bar, on-screen keyboard when a form is tapped | The site looks like it is already on a phone | Our own CSS; device-mockup projects for reference (open-screenshot-generator, MIT) |
| **Side by side: laptop + phone at once** | Nobody sees both on a phone today | Our own code (scale the 1280px view down) |
| Rotate, dark mode, slow-network mode | Find problems before customers do | Our own code |
| **"Open on my other phone"**: a QR code to the live link | Test on a real second device in one scan | A QR generator (Apache-2.0 / MIT options) |
| **Share preview**: how the link looks when pasted in WhatsApp (title, picture) | Shops share links on WhatsApp all day | Our own code reading the page's `og:` tags |
| **Mockup picture / short video for Instagram**: the site inside a phone and laptop frame, with a small "Made with KC" mark | Every post by a user advertises KC | bubkoo/html-to-image (7.3k, MIT) |
| Health checks in plain words: speed, broken links, missing text for images, readable on small screens | The #1 complaint about AI-built apps is hidden failures (below) | axe-core (8k, MPL-2.0, use unmodified) |

## 2. New ideas from the deeper search

### Tap-to-edit on the preview (big for phones, where typing is hard)
Tap any part of the page in Device Studio, then say or type "make this bigger",
"change this price", "use my logo here". v0 already has a "Design Mode" for visual
editing in the browser ([comparison](https://www.heyuan110.com/posts/ai/2026-07-08-lovable-vs-v0-vs-bolt/)).
Ideas from onlook-dev/onlook (28k, Apache-2.0) and puckeditor/puck (13.9k, MIT).

### UPI "Pay now" button inside the sites people build
KC already makes `upi://pay` links for invoices (`earn.js`), but not for the
websites it builds. A shop's site could show a Pay button and QR with no gateway
and no fee. Honest limit: a plain UPI link gives **no automatic payment
confirmation**, so the shop checks its UPI app
([guide](https://www.positioniseverything.net/how-to-accept-upi-payments-without-a-payment-gateway/)).
Razorpay / Cashfree can be a paid upgrade for automatic confirmation.

### "Safe to publish" check before going live
Reported problems with AI-built apps: security holes, missing error handling,
broken payments and setup steps non-coders can't do
([Columbia DAPLab](https://daplab.cs.columbia.edu/general/2026/01/07/why-vibe-coding-fails-and-how-to-fix-it.html),
[26 audits](https://axonbuild.com/blog/what-goes-wrong-with-vibe-coded-apps)).
Before Publish, KC checks for keys left in the code, forms that send nowhere,
dead links and pages that break on a phone, and explains each in one sentence.

### Data-saver and weak-network mode
A November 2026 ranking of 53 AI tools for Indian small businesses scored data
cost (30%), weak-network performance (25%) and ordinary-phone compatibility (20%)
([report](https://lifestyle.middletownlifemagazine.com/story/862374/low-cost-ai-for-indias-small-businesses-vyapar-puch-ai-and-sarvam-lead-indian-built-tools-in-aifod-ranking/)).
KC could show data used per answer and offer a Lite mode. This is a secondary
source; treat the weights as indicative.

### Correction to Plan E: don't sell a WhatsApp support bot
Meta launched Business AI inside the WhatsApp Business app in India in May 2026,
covering customer questions, bookings and lead capture in Indian languages
([Meta](https://about.fb.com/news/2026/05/introducing-business-ai-on-whatsapp-for-small-businesses-in-india/)).
Competing with that is a losing fight. Sell instead what WhatsApp does not do:
the shop's **website with catalogue, UPI pay button and a "Chat on WhatsApp"
(wa.me) button**, plus Instagram mockups. wa.me links need no API.

### Reasons to open KC every day
- Phone home-screen shortcuts and reminders for an installed KC (study revision
  due, daily brief). Anthropic just added home-screen widgets to Claude's phone
  apps ([December 2026 roundup](https://ucstrategies.com/news/new-ai-tools-december-2026/),
  secondary source).
- App-store-style screenshots and a preview video for apps users build
  (open-screenshot-generator, MIT).

## 3. Suggested order (my judgement)

1. Device Studio upgrade (Karan's idea) with the mockup picture and QR.
2. Tap-to-edit on the preview.
3. Safe-to-publish check.
4. UPI Pay button + WhatsApp button for shop sites.
5. Lite / data-saver mode.
