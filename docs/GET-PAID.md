# Getting paid for KC Pro

Keys and passwords go only into the Stripe, Cloudflare and store websites named here, never into chat or into this repository.

## Where it stands

| Way to pay | State |
|---|---|
| Revolut link, on the website | On. The customer types the amount, gets 7 days of Pro at once, and you confirm the money in KC > Account > Payments |
| Card, Apple Pay, Google Pay, on the website (Stripe) | Written and tested with a stand-in for Stripe. **Off until you add two secrets** (below, about 15 minutes) |
| App Store and Google Play subscriptions, in the phone apps | Written and tested with a stand-in. Off until your store accounts exist: `mobile/LAUNCH.md`, step 8 |

Card payment is the one to do first. A customer on Revolut has to leave KC, type the amount and a note, and pay again every month
by hand. Every one of those steps loses people, and nobody renews by accident. With a card it is one tap and it renews by itself.

## First: can you open a Stripe account? (checked 23 December 2026)

| Where the business and its bank account are | Stripe |
|---|---|
| India, no registered business | **No.** Stripe India is by invite only and does not accept individuals: https://docs.stripe.com/india-accept-international-payments |
| India, registered (sole proprietor, LLP or company) | Only by invite. Ask at https://stripe.com/in/contact/sales |
| A country on https://stripe.com/global | Yes, follow the steps below |

The alternative for an individual in India is Dodo Payments. It sells to the customer in its own name, handles sales tax and VAT, and
accepts people without a registered business: https://docs.dodopayments.com/miscellaneous/faq
It takes 4% + 40 cents, plus 0.5% for subscriptions and 1.5% for cards from outside the US, and $5 on a payout under $1,000
(https://dodopayments.com/pricing). That is about $0.63 to $0.70 of a $5 month and $2.61 to $3.34 of a $49 year, so offer the year first.
KC's server speaks only to Stripe today: Dodo needs its own connection written and tested before it can be switched on.

## Switch on card payments with Stripe

1. https://dashboard.stripe.com/register: open an account, with the country your bank account is in. Stripe can pay out to a Revolut
   account too. Stay in **test mode** (Stripe also calls it a sandbox) for now.
2. Stripe > Developers > API keys: copy the **secret key** (`sk_test_…`).
   In Cloudflare > Workers & Pages > kc-accounts > Settings > Variables and Secrets > Add: type **Secret**, name `STRIPE_SECRET`, paste, Deploy.
   Nothing changes for customers yet: the card button needs step 4 as well.
3. Stripe > Developers > Webhooks > Add endpoint (Stripe may call it an event destination):
   - address: `https://kc-accounts.kc-84c38e03.workers.dev/stripe-webhook`
   - events: `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`, `customer.subscription.deleted`
4. Copy the endpoint's **signing secret** (`whsec_…`) and add it in Cloudflare in the same way as `STRIPE_WEBHOOK`.
5. Stripe > Settings > Billing > Customer portal: switch it on, so customers can cancel and change their card.
6. With a test key only the owner can pay, because anyone can type Stripe's public test card. Open KC and make an account with your own
   address plus "+test" (name+test@gmail.com): your normal account has Pro for life, so it never shows the pay button.
   Choose Plans > Upgrade > Card and pay with `4242 4242 4242 4242`, any future date and any three digits.
   Check that Pro turns on. Then refund it in Stripe and check that Pro turns off.
7. Switch Stripe to live mode, repeat steps 2 to 5 with the live key and a live endpoint, and make one real payment yourself.
   From then on every customer sees the card button.

You don't create products in Stripe. The server sends the price: US$5 or US$49, ₹299 or ₹2,999, €5 or €49, £4 or £39, AED 19 or AED 179.

## Better answers for people who pay (optional)

Pro customers can get a stronger model than the free ones. In the same Cloudflare screen add `PRO_PROVIDER` (`openrouter`, `google`,
`groq`, `mistral` or `cerebras`), `PRO_MODEL` (the model's name there), the provider's key as a secret
(`OPENROUTER_KEY`, `GOOGLE_KEY`, `GROQ_KEY`, `MISTRAL_KEY` or `CEREBRAS_KEY`), and `PRO_DAILY_LIMIT` (60 if
you leave it out). **This costs you money on every message.** Before switching it on, multiply the model's price by 60 messages a day
by 30 days and make sure it is well under US$5.

## Hosting

GitHub Pages does not allow running a paid online service from it. The same site is already on Cloudflare Pages
(`kc-app.pages.dev`), so send customers there, or to your own domain connected to it, before you advertise.
