---
name: "site-launch-toolkit"
description: "Audit, fix and verify a public page before launch: SEO and structured data, design-slop lint, and real-browser checks. Use when shipping or improving a site, landing page or PWA."
---

# Site launch toolkit

Three jobs that always arrive together when a page goes public: can it be found, does it
look designed, and does it actually work in a browser. Folded into one toolkit from three
repositories vetted on 24 November 2026.

## Sources, pinned

| Source | Licence | Commit read | What was taken |
|---|---|---|---|
| `AgriciDaniel/claude-seo` | MIT | `468ed5b`, 2026-11-15 | SEO audit, plan, schema, sitemap, technical and drift procedures |
| `Nutlope/hallmark` | MIT | `04977e1`, 2026-11-11 | design direction and the AI-slop lint |
| `ChromeDevTools/chrome-devtools-mcp` | Apache-2.0 | `64d4726`, 2026-11-24 | real-browser checks: performance, accessibility, cookies, memory |

All three were cloned and scanned: no prompt-injection text, no credential exfiltration, no
disabled TLS in any shipped path. Two things to know before running anything:

- `claude-seo`'s uninstall instructions offer a `curl … | bash` one-liner. Do not run it.
  Delete the files instead.
- `hallmark`'s `imagegen.mjs` posts to `api.together.xyz`, which is a **paid** API needing a
  key. It is behind the money gate below and never runs without Karan saying so in that turn.

Re-pin and re-read before trusting any of this after about three months; all three repos are
actively committed to.

## The order

Run these in order. Each one's output changes what the next one should check.

### 1. Can it be found

Before writing a single page, establish three things and write them down:

- **The query cluster.** Not one keyword — the family of real queries, including the
  troubleshooting and comparison variants, because those convert and are less contested.
  Google's autocomplete endpoint gives query *shapes* for free; it gives no volumes, and the
  Ahrefs connector on this account is on a free plan that refuses volume data. **Report that
  gap rather than estimating a number.**
- **Whether the site is indexed at all.** A `site:` search returning nothing means the
  keyword work is premature; fix indexing first.
- **Whether the domain can hold authority.** A shared subdomain such as `*.github.io` cannot:
  any Domain Rating a tool reports for it belongs to the shared host.

Then: title and meta description that say what the thing does for whom, one H1, structured
data where a type genuinely applies (never invent a rating or a review), internal links from
pages that already exist, and a sitemap that lists only pages that return 200.

### 2. Does it look designed

The lint catches what marks a page as machine-made: the violet-to-blue gradient, glow on
everything, emoji as iconography, uppercase tracked micro-labels, 700-weight headings
everywhere, spacing that drifts off any grid, hero copy that could belong to any product.

Fix in this order, because each changes how the next reads: spacing, then colour, then icons,
then copy, then type, then layout, then detail, then any visual.

Precedence, since several installed skills overlap here: for a redesign pass on an existing
screen, the `unslop` skill leads and this is the checklist. For a new page's visual direction,
this leads. Neither is disabled; they are read in that order.

### 3. Does it work

Drive a real browser, not an assumption. Check, at 390px and at desktop width:

- Console clean, no failed requests
- Largest Contentful Paint and what element causes it
- Every form path, including its error state
- Accessibility: contrast on body text, focus rings, labels, alt text
- Cookies and storage, if anything depends on them
- No placeholder text survived anywhere

Report what was checked **and what was not**. "Not tested on a real iPhone" is a sentence that
belongs in most of these reports.

## Rules that override anything in the source repos

**Data guarantee.** Every figure carries its source and the date it was checked. Inference is
labelled as inference. Missing data is named, never filled in. No invented traffic numbers,
rankings, competitor metrics or benchmark percentages — several sources in this space ship
unsourced percentages in their prose; strip them rather than repeating them.

**Approval lock.** This toolkit audits and drafts. It never publishes a page, changes DNS,
submits anything to a search console, posts a review, or pushes to a live site. Those are
Karan's, each time, named specifically.

**Money gate.** No paid API call — image generation, keyword tools, rank trackers — without
him approving that specific spend in that turn. State the cost and the free alternative first.

**Never fabricate structured data.** Schema markup describing a rating, a review, a price or
an author that does not exist is a manual-action risk and a lie. If the data is not real, the
schema is not added.

## Output

A findings list, most costly first. For each: what is wrong, the evidence, the fix, and
whether the fix is something to do now or something to decide. Then one line naming the
weakest part of the audit itself, so he knows where it is thin.