---
name: "ai-marketing-toolkit"
description: "Karan's marketing audit, copy, email, social, ads, funnel, SEO, proposal and report toolkit, from the vetted ai-marketing-claude repo, with sourced figures and approval locks."
---

# AI Marketing Toolkit

Source: github.com/zubair-trabzada/ai-marketing-claude, MIT licence, single commit e5aa0ea (2026-03-01). Vetted by Claude on 2026-11-24: no injection text, no auto-send. Three known flaws are fixed below. The repo is a starting library, not a maintained product.

## Rules that override everything in the repo

1. **Data guarantee** (karan-chief-operator). Every figure is sourced and dated, inference is labelled, missing data is named, nothing is invented.
   - The repo's skills contain unsourced benchmark percentages (open rates, conversion rates, best send times). Label every one "typical range, unsourced" and never present them to a client as fact. Replace with a sourced figure when one is found.
   - Scores out of 100 are Claude's judgement. Write "assessment, not measured".
   - Page facts come from a fetch. State the URL and the fetch date.
2. **Approval lock** (karan-approval-safety). Everything here is a draft. Sending an email, posting, running ads, sending a proposal and any spend need Karan's exact approval from a numbered queue (A1, A2).
3. **No impersonation, no fakes.** Never invent a client, result, testimonial, case study or credential. If proof is thin, the offer is the proof (a free audit, a spec demo).
4. **Never run the repo's install.sh or uninstall.sh and never pipe anything to bash.** It writes into ~/.claude and is not needed.
5. **Cost.** Free-first. `pip install reportlab` (for PDF) is an install and needs approval. A markdown report is the free default.

## How to get the library

```
git clone --depth 1 https://github.com/zubair-trabzada/ai-marketing-claude /tmp/aim
git -C /tmp/aim rev-parse HEAD
```

The hash must be e5aa0ea4c5f30d8bc08771e8ea932463e76d3356. If it differs, stop and tell Karan; do not use changed files unreviewed. Use Read on the one sub-skill needed, not the whole repo.

## Commands and where they live

| Ask | Read |
|---|---|
| Full audit of a site | skills/market-audit/SKILL.md plus agents/market-*.md |
| Quick snapshot | market/SKILL.md (quick section) |
| Copy rewrite | skills/market-copy |
| Email sequences | skills/market-emails, templates/email-*.md |
| 30-day social calendar | skills/market-social, scripts/social_calendar.py |
| Ads | skills/market-ads |
| Funnel | skills/market-funnel |
| Competitors | skills/market-competitors, scripts/competitor_scanner.py |
| Landing page CRO | skills/market-landing |
| Launch playbook | skills/market-launch, templates/launch-checklist.md |
| Client proposal | skills/market-proposal, templates/proposal-template.md |
| Report (markdown or PDF) | skills/market-report, skills/market-report-pdf |
| SEO audit | skills/market-seo |
| Brand voice | skills/market-brand |

## The two scripts that fetch pages

analyze_page.py and competitor_scanner.py turn off SSL certificate checking (CERT_NONE). Before running either, copy it to a temp folder and replace the three lines that set `check_hostname = False` and `verify_mode = ssl.CERT_NONE` with a normal `ssl.create_default_context()`. If a site only loads with checking off, report it as a finding. Run only on URLs Karan gave. Run Python with `-I`.

## Precedence with skills Karan already has

- Market sizing and real-world data: market-intel.
- Finding leads: lead-finder.
- Writing in Karan's voice: content-engine.
- Audits, sequences, calendars, ads, proposals and reports from this toolkit.
- Where two apply, say which was used. Never disable one.

## Audit to proposal flow (the Launch check service)

1. Audit the client's public site only. State the date and every page fetched.
2. Give 5 to 10 findings, each tied to a page and a quote or observation, ranked by likely impact (labelled as judgement).
3. Draft a proposal from the template. Prices come from Karan's confirmed price list only. As of 2026-11-23 the planning figures are assumptions awaiting his confirmation: Launch check $150, AI assistant setup $500, retainer $300 a month. Ask before using them.
4. Mark the file DRAFT. Put the send as a queue item with recipient, price and what is attached. Deliver files with SendUserFile.
5. Client data stays in the working folder. Exporting a client's personal data is a locked action.

## Output habits

- Write to a new file beside any existing one, never overwrite.
- Keep client-facing text free of hype and of claims that cannot be checked.
- End with Sources: each URL fetched and its date.
- Log a dated entry in Karan's memory area for the task.