# Getting paid for KC Pro

Keys and passwords go only into the Stripe, Cloudflare and store websites named here, never into chat or into this repository.

## Where it stands

| Way to pay | State |
|---|---|
| Revolut link, on the website | On. The customer types the amount, gets 7 days of Pro at once, and you confirm the money in KC > Account > Payments |
| Card, Apple Pay, Google Pay, on the website (Stripe) | Written and tested with a stand-in for Stripe. **Off until you paste one live key into KC** (below) |
| App Store and Google Play subscriptions, in the phone apps | Written and tested with a stand-in. Off until your store accounts exist: `mobile/LAUNCH.md`, step 8 |

Card payment is the one to do first. A customer on Revolut has to leave KC, type the amount and a note, and pay again every month
by hand. Every one of those steps loses people, and nobody renews by accident. With a card it is one tap and it renews by itself.

## First: can you open a Stripe account? (checked 28 December 2026)

| Where the business and its bank account are | Stripe |
|---|---|
| India, no registered business | **No.** Stripe India is by invite only and does not accept individuals: https://docs.stripe.com/india-accept-international-payments |
| India, registered (sole proprietor, LLP or company) | Only by invite. Ask at https://stripe.com/in/contact/sales |
| Hungary | Only a registered business; a sole proprietor counts: https://stripe.com/legal/ssa/hu |
| United Arab Emirates, no licence | **No.** Stripe turns away individuals without a licence or permit: https://support.stripe.com/questions/what-types-of-businesses-can-open-a-uae-account |
| United Arab Emirates, trade licence or freelancer permit from there | Yes. A one-person business may use a personal account at a UAE bank on Stripe's list: https://support.stripe.com/questions/supported-banks-in-the-uae |
| Another country on https://stripe.com/global | Yes, once Stripe's form for that country is done. Follow the steps below |

**Pick the country once.** Stripe does not change the country of an account after it is activated
(https://support.stripe.com/questions/stripe-account-country-can-t-be-changed-after-activation), and PayPal does not either
(https://www.paypal.com/kh/cshelp/article/can-i-change-the-address-on-my-paypal-account-to-another-country-help210). Moving country means a
new account. KC keeps an older PayPal account for customers who already pay there every month. With Stripe it keeps one account at a time:
while customers pay every month through the first one, KC refuses a key of another account, so nobody's payments get lost.

The alternative for an individual is Dodo Payments. It sells to the customer in its own name, handles sales tax and VAT, and accepts people
without a registered business (https://docs.dodopayments.com/miscellaneous/faq). An individual account can become a business account later.

- **Country:** it goes by the country that issued your ID, not by where you live or where a company is registered. India, Hungary and the
  United Arab Emirates are on its list: https://docs.dodopayments.com/miscellaneous/accepted-countries-and-territories
- **What it sells:** AI chat apps are looked at one by one before they are let in, and adult content is not allowed. Ask before you build:
  https://docs.dodopayments.com/miscellaneous/merchant-acceptance
- **Payout:** once $100 has come together (you can lower it to $50). Its price list says payouts are free; your bank may charge for the
  transfer: https://docs.dodopayments.com/features/payouts/payout-structure
- **Tax:** being accepted there says nothing about the tax or registration rules where you live. Ask an accountant there.

It takes 4% + 40 cents, plus 0.5% for subscriptions and 1.5% for cards from outside the US (https://dodopayments.com/pricing). That is about $0.63 to $0.70 of a $5 month and $2.61 to $3.34 of a $49 year, so offer the year first.
KC's server speaks to PayPal and Stripe today: Dodo needs its own connection written and tested before it can be switched on.

## Switch on card payments with Stripe

One key, pasted once. KC does the rest: it tests the key, tells Stripe where to report payments, opens the page where customers cancel
or change their card, and stores the key locked. Nothing has to be entered in Cloudflare.

1. https://dashboard.stripe.com/register: open an account, with the country your bank account is in. Stripe can pay out to a Revolut
   account too.
2. Finish Stripe's own form: who you are, what you sell, your ID and your bank account. Until that is done Stripe takes no money for
   anybody, whatever is set up in KC.
3. Leave test mode (Stripe also calls it a sandbox). Then open https://dashboard.stripe.com/apikeys and copy the **secret key**. It
   starts with `sk_live_`. A key that starts with `sk_test_` only makes test payments.
4. KC > Account > Card payments: paste it and tap "Switch on card payments". KC says there whether customers can pay now.

To try it first without real money, paste the `sk_test_` key. Then only the owner sees the card button, because anyone can type Stripe's
public test card. Your normal account has Pro for life and never shows the pay button, so make an account with your own address plus
"+test" (name+test@gmail.com) and pay with `4242 4242 4242 4242`, any future date and any three digits.

If Stripe ever pauses the account, KC notices within a day, hides the card button from customers and brings it back when Stripe says yes.
"Switch off" on the same page takes KC's connection away at Stripe as well.

You don't create products in Stripe. The server sends the price: US$5 or US$49, ₹299 or ₹2,999, €5 or €49, £4 or £39, AED 19 or AED 179.

## Better answers for people who pay (optional)

Pro customers can get a stronger model than the free ones. In the same Cloudflare screen add `PRO_PROVIDER` (`openrouter`, `google`,
`groq`, `mistral` or `cerebras`), `PRO_MODEL` (the model's name there), the provider's key as a secret
(`OPENROUTER_KEY`, `GOOGLE_KEY`, `GROQ_KEY`, `MISTRAL_KEY` or `CEREBRAS_KEY`), and `PRO_DAILY_LIMIT` (60 if
you leave it out). **This costs you money on every message.** Before switching it on, multiply the model's price by 60 messages a day
by 30 days and make sure it is well under US$5.

## Hosting

GitHub Pages does not allow running a paid online service from it. KC is served by Cloudflare Pages at https://kc-app.pages.dev/, which
is free for files without a limit on visits. Send customers there.
