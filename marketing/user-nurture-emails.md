# KC User Nurture Emails — Post-Signup Sequence
<!-- These go to users who SIGNED UP. Not cold email. These are YOUR customers. -->
<!-- Requires: Cloudflare Email Workers or a transactional email service -->
<!-- Send from: noreply@kc-app.pages.dev (or custom domain when ready) -->

---

## TRIGGER: User creates an account

### Email 1 — Welcome (Immediately after signup)
**Subject:** You're in. Here's what KC can do for you.

```
Hey [name],

Welcome to KC.

You now have access to:
→ 25 AI chats per day
→ 3 file downloads (PDF, Word, Excel)
→ 3 AI-generated images
→ 5 specialist agents

Try this right now — open KC and type:
"Write me a professional CV for a [your job title]"

Download the PDF. That's yours. Free.

—KC
kc-app.pages.dev
```

---

### Email 2 — Feature Discovery (Day 2)
**Subject:** Did you know KC creates real files?

```
Hey [name],

Most people use KC to chat. But the real power is file creation.

Try these:
1. "Create a business plan for a coffee shop" → download as PDF
2. "Write a marketing email for my product launch" → copy and send
3. "Build a monthly budget spreadsheet" → download as Excel

Each one takes about 10 seconds. All free.

What will you create today?

—KC
kc-app.pages.dev
```

---

### Email 3 — Agent Showcase (Day 5)
**Subject:** Meet your 5 free AI agents

```
Hey [name],

Your free KC account includes 5 specialist agents:

🔹 Content Creator — blog posts, social captions, scripts
🔹 Business Planner — plans, projections, strategies
🔹 Writer — essays, reports, letters, any document
🔹 Analyst — data questions, research, comparisons
🔹 Assistant — general help, Q&A, brainstorming

Each one is built for a specific job. Try asking the Business Planner:
"Create a 1-page business plan for a freelance design studio"

Pro tip: KC Pro ($5/mo) unlocks all 15 agents, including Marketing, Sales, and more.

—KC
kc-app.pages.dev
```

---

### Email 4 — Social Proof (Day 10)
**Subject:** What people are creating with KC

```
Hey [name],

Real things KC users created this week:

📄 A freelancer wrote 3 client proposals in 10 minutes
📊 A student made a research outline and downloaded it as Word
💼 A startup founder created a full business plan as PDF
📧 A marketer wrote a 5-email launch sequence

All free. All on their phone.

What's yours? Open KC and create something.

—KC
kc-app.pages.dev
```

---

### Email 5 — Soft Upsell (Day 14)
**Subject:** You've been using KC for 2 weeks

```
Hey [name],

You've had KC for 2 weeks now. Hope it's been useful.

Quick question — are you hitting the daily limits?

If 25 chats and 3 files per day isn't enough, KC Pro removes all limits:

✓ Unlimited chats
✓ Unlimited file downloads
✓ All 15 agents (including Marketing, Sales, Code)
✓ Priority AI speed
✓ $5/mo — cancel anytime

No pressure. The free tier resets every day if that's enough for you.

But if you're using KC daily, Pro pays for itself with one document.

—KC
kc-app.pages.dev/offers
```

---

### Email 6 — Annual Offer (Day 30, only if NOT Pro)
**Subject:** KC Pro for less than $1/week

```
Hey [name],

You've been using KC for a month. That's 750 free chats and 90 file downloads.

If you're ready for unlimited, here's the best deal:

KC Pro Annual: $49/year
That's $4.08/month. Less than $1/week. Less than a coffee.

→ Unlimited chats, files, images
→ All 15 AI agents
→ Priority speed
→ 7-day refund if you're not happy

Monthly is $5/mo if you prefer.

Either way — thanks for using KC.

—KC
kc-app.pages.dev/offers
```

---

### Email 7 — Win-back (Day 60, only if inactive 30+ days)
**Subject:** KC misses you (and we added new stuff)

```
Hey [name],

It's been a while since you used KC. That's okay.

Since you've been gone, we added:
→ [New feature 1]
→ [New feature 2]
→ [New feature 3]

Your account is still active. 25 free chats/day waiting for you.

Come back and try: "Write me a [something they'd find useful]"

—KC
kc-app.pages.dev
```

---

## EMAIL RULES

1. **Plain text only** — no fancy HTML templates. Looks personal, not corporate.
2. **Short** — under 150 words per email. Respect their time.
3. **One CTA per email** — open KC, or check offers page. Never both.
4. **Unsubscribe in every email** — legal requirement + shows respect.
5. **Never sell hard** — the app sells itself. Emails just remind and educate.
6. **Stop sequence if they go Pro** — switch to Pro retention emails (monthly usage summary).
7. **Personalise** — use their name, reference their usage if trackable.

---

## IMPLEMENTATION PRIORITY

1. **Email 1 (Welcome)** — implement first. Highest open rate (~60%).
2. **Email 5 (Soft upsell)** — implement second. Direct revenue driver.
3. **Emails 2-4** — implement third. Builds engagement before the sell.
4. **Email 6 (Annual)** — implement fourth. Higher LTV conversion.
5. **Email 7 (Win-back)** — implement last. Recovery.

### Tech needed:
- Cloudflare Email Workers (free) OR Resend.com (free tier: 100 emails/day)
- Store email opt-in preference in D1 users table
- Cron trigger or scheduled worker to send Day 2, 5, 10, 14, 30, 60 emails
