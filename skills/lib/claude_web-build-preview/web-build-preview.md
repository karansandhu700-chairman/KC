---
name: web-build-preview
description: Design and build complete demo websites from scratch — hero sections, full page copy, responsive layouts, light/dark modes, animations — plus wiring for payments, auth, contact forms, and content. Always produces a working local preview and stops there; never deploys, publishes, or goes live without explicit permission. Use this skill whenever the user wants a website, landing page, portfolio, storefront, web app UI, or asks to "build me a site", "make a landing page", "design a homepage", or mentions adding checkout, login, or a contact form to a site — even if they don't use the word "website".
---

# Web Build & Preview

Build a complete, good-looking, working demo website fast, then stop and hand it to the user for review. Going live is always a separate, explicitly permitted step.

## The core rule: preview, then ask

The user reviews before anything ships. This is not a formality — a site that goes live half-finished costs the user real reputation, and a site that goes live with a real payment key wired in costs them real money.

So:

1. Build the full demo locally.
2. Present it with `present_files` so they can open and click through it.
3. Stop. Ask what they want changed.
4. Only discuss deployment after they say the demo is right.
5. Never run a deploy command, push to hosting, connect a domain, or flip anything to production mode unless the user says so in that turn. "Looks great" is approval of the design, not authorization to publish.

## Workflow

### Step 1 — Plan (short, then go)

Before writing code, post a compact plan and get a quick nod. Keep it to ~15 lines. Cover:

- **Site type & purpose** — what it's for, who it's for
- **Sections** — the page-by-page or section-by-section outline (hero, features, pricing, testimonials, FAQ, footer, etc.)
- **Look** — a named visual direction with 2-3 concrete choices (e.g. "warm editorial: serif display headings, cream background, deep-green accent, generous whitespace")
- **Stack** — what you're building it in and why
- **Integrations** — which of payments / auth / forms / content are in scope
- **What's mocked** — say plainly which parts are real and which are placeholder

Then ask: "Look right, or want changes before I build?" Don't wait for a second confirmation after they approve — build the whole thing in one pass.

### Step 2 — Pick the stack

Default to the lightest thing that does the job. Speed matters here; the user wants a full demo in minutes, not a scaffolded monorepo.

| Situation | Build as |
|---|---|
| Landing page, portfolio, marketing site, one-pager | Single self-contained `.html` file — inline CSS and JS, Tailwind via CDN |
| Multi-section site with interactive state, dashboards, filters | Single React `.jsx` artifact file |
| Real routing, server-side API routes, database, real auth | Next.js project directory |

If unsure, build the single HTML file. It opens instantly, has no install step, and is trivially portable. Scale up only when the feature list actually demands it.

### Step 3 — Build it all

Read `/mnt/skills/public/frontend-design/SKILL.md` before writing UI. It covers typography, color, and how to avoid output that looks like a default template — which is the main failure mode of AI-built sites.

Build everything in one pass. Don't stop halfway to ask if the hero looks OK.

Non-negotiables for a build to count as "complete":

- **Real copy, not lorem ipsum.** Write actual headlines, body text, feature descriptions, testimonial quotes, FAQ answers, pricing tiers. Invented but plausible. This is most of what makes a demo feel finished.
- **Responsive.** Works at 375px, 768px, and 1440px. Test the mobile nav actually opens.
- **Light and dark mode**, with a visible toggle, unless the design direction genuinely rules one out.
- **Motion.** Scroll-reveal on sections, hover states on every interactive element, smooth transitions. Respect `prefers-reduced-motion`.
- **All states.** Empty, loading, error, and success states for anything that submits or fetches. A form with no error state is not done.
- **Accessible.** Semantic HTML, alt text, labeled inputs, visible focus rings, 4.5:1 contrast on body text.
- **Images.** Use CSS gradients, SVG, or generated shapes rather than hotlinking stock photos. Never use copyrighted images, brand logos, or licensed characters.

### Step 4 — Wire integrations (sandboxed)

Read the matching reference file before writing integration code:

- `references/payments.md` — Stripe, Razorpay, PayPal
- `references/auth.md` — sessions, OAuth, password handling
- `references/forms-and-email.md` — contact forms, Resend/SendGrid, spam handling
- `references/content.md` — database and CMS wiring

Every integration follows the same shape, covered in detail in those files: **test/sandbox mode by default, secrets in `.env` read from environment variables, `.env.example` with placeholder names committed instead.**

### Step 5 — Secure it

Apply the baseline in `references/security.md`. Summary: never hardcode secrets, validate and sanitize every input on the server, escape output, set CSP and the standard security headers, rate-limit anything that writes or sends, keep payment amounts server-side, and use parameterized database queries.

If you're writing a single-file HTML demo with no backend, most of this doesn't apply yet — but say so explicitly in the handoff, so the user knows the checklist is deferred, not skipped.

### Step 6 — Preview and hand off

Save the build to `/mnt/user-data/outputs/`, then `present_files` it. Follow with a short handoff — no long postamble:

```
**[Site name]** — [one line on the design direction]

Built: [sections list]
Working: [what actually functions]
Mocked: [what's placeholder and what it needs to go real]
Before going live: [the 2-4 concrete blockers]

What would you like changed?
```

Then stop.

## Going live

Only once the user explicitly asks to deploy. When they do, walk them through it rather than doing it silently — deployment touches their accounts and their money.

1. **Confirm what they're deploying to** — Vercel, Netlify, Cloudflare Pages, their own host.
2. **Pre-flight checklist**, run and reported honestly:
   - No secrets in the source. Grep for key-shaped strings and confirm.
   - `.env` is gitignored; `.env.example` has placeholders only.
   - Every integration still in test mode — flag each one that needs switching.
   - Forms validate server-side. Rate limits in place.
   - Security headers set.
   - Mobile checked. Console clean.
3. **Live keys are entered by the user, in their hosting dashboard.** Never ask the user to paste a live secret key, card number, or production credential into the chat, and never write one into a file. If they paste one anyway, tell them plainly to rotate it — it's now in a chat log — and continue with a placeholder.
4. **Switching payments to live mode is its own confirmation.** Say what will happen: real cards, real charges, real refund obligations. Get a clear yes for that specific step.
5. Give the deploy commands and let them run them, or run them only when asked directly.

## Handling revisions

After preview, expect iteration. Change what was asked and leave the rest alone — silently redesigning the parts they liked is the fastest way to lose their trust. If a request would break something else (a color that fails contrast, a layout change that breaks mobile), say so and offer an alternative rather than either refusing or quietly shipping the problem.

## Scope notes

- Building a demo checkout or login UI is normal work. Building something designed to *imitate* a real company's login or payment page is phishing — decline that regardless of the stated reason.
- Don't reproduce another site pixel-for-pixel on request. Take the direction — "clean like Stripe", "editorial like a magazine" — and build something original.
