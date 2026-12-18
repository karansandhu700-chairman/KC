---
name: "llm-apps-toolkit"
description: "Karan's toolkit of 6 vetted awesome-llm-apps skills: beta-read drafts (first-reader), scope creep in diffs, project graveyard, why code exists, dependency check, and multi-model fan-out."
---

# LLM apps toolkit

Six skills from Shubhamsaboo/awesome-llm-apps (Apache-2.0, authors Shubham Saboo and Matt Van Horn), combined into one toolkit and adapted for Karan on 2026-11-23. Vetted at commit 14c5f8f (2026-11-17): no hidden instructions, no install-time code. Licence notice kept; modifications: condensed, approval lock added, money gate added.

The approval lock from karan-approval-safety and the Data guarantee from karan-chief-operator apply to every module. Reports are drafts; nothing is edited, committed, pushed, sent or published without Karan's yes.

## Getting the scripts

Five modules use small Python scripts (standard library only). Fetch them once per session, only after saying so in one line:

```bash
git clone -q --filter=blob:none --sparse https://github.com/Shubhamsaboo/awesome-llm-apps /tmp/llm-apps
cd /tmp/llm-apps && git sparse-checkout set agent_skills && git checkout -q 14c5f8f
T=/tmp/llm-apps/agent_skills
```

Stay on commit 14c5f8f. If a newer version is wanted, re-read its SKILL.md and scripts first and tell Karan what changed. Each folder's own SKILL.md and references/ hold the full detail; read them before writing a report.

## Which module

| Karan asks | Module |
|---|---|
| "review this", "beta read", "will people read this", before publishing a post, article, landing copy or pitch | first-reader |
| "did this change grow too big", before a PR or deploy, a fix touched odd files | scope-creep-detector |
| "what should I finish", old or unfinished projects, before starting something that sounds already built | project-graveyard |
| "why does this code exist", before rewriting surprising code | commit-archaeologist |
| "check my dependencies", install errors, requirements.txt / pyproject.toml / package.json | dependency-doctor |
| a task too big for one pass, "fan this out", research a dozen competitors at once | advisor-orchestrator-worker |

## first-reader (beta readers before publishing)

Simulates real readers meeting a draft cold. Reports where reading broke; never rewrites.

- Contract: reply one line ("Reading it as your audience would"), work silently, then give 3 to 6 plain sentences: did the skimmer open it, where each reader leaned in or left, what they remembered the next day, one question back to the author. Quote readers by initial and the draft's own words. No fix lists, no rewritten copy.
- Do not read the draft yourself before the reader runs. Run readers as fresh subagents; if the draft is already in your context, say so.
- Steps: (0) genre check: prose gets the full run, reference docs get the skim gate only, under ~150 words gets a single cold reaction; (1) cast two readers, sympathetic and skeptical, from `$T/first-reader/references/personas.md`, ask at most one question (who is it for, where will it be published); (2) skim gate with `$T/first-reader/scripts/skim.py`; (3) timed reads through `$T/first-reader/scripts/feed.py serve` (local server on 127.0.0.1 only); (4) recall test with `recall.py`; then the trust ledger and the page, per the folder's SKILL.md.
- "quick read" means the skim gate alone in two sentences. "again" re-runs with the same readers and compares. Keep runs in `.first-reader/` beside the draft.
- Use for Keystone articles, content-engine posts and client launch checks.

## scope-creep-detector

Compares a git diff with a one-line intent. Local, offline, read-only.

```bash
python3 $T/scope-creep-detector/scripts/scope_creep.py --repo <repo> --intent "<one line>" --json   # add --staged or --base main
```

Read `references/scope-signals.md`, then give every likely-creep file one verdict: Keep (one-sentence link to the intent), Split (name files for a follow-up), or Justify (state the constraint). Prefer Split when unsure. Report: intent, files and subsystems touched, in-scope, likely creep with evidence, the verdict table, proposed follow-ups. Zero overlap is a proxy, not proof. Ask before any split, revert, stage or commit.

## project-graveyard

Finds dead side projects in local git repos and picks the one worth finishing. Local, offline, read-only.

```bash
python3 $T/project-graveyard/scripts/graveyard.py <folders> [--days 90] [--me <email>] [--json report.json]
```

Ask where projects live rather than sweeping the home folder. Report: census, one line per dead project with cause and its evidence (label forensic vs confirmed), the patterns, and ONE resurrection pick. Before picking, search the web: did the blocker get easier, did someone already ship the idea? Cite it. Resurrection plan: at most 7 steps ending at shipped; step 0 is "confirm it still runs"; step 1 must be doable today. Saying "leave it buried" is a valid result. When Karan proposes a new project, check for an earlier attempt first and mention it once.

## commit-archaeologist

Explains why code exists from local git history. Local, read-only.

```bash
python3 $T/commit-archaeologist/scripts/archaeologist.py <repo> <file> [--lines 40-72] --json
```

Read `references/reading-git-history.md` first. Report: bottom line with confidence (high/medium/low), origin commit, timeline, files that repeatedly change with it, intent evidence (label inferences), change risks. Blame owner is not the original author; co-change suggests coupling, not proof. Don't modify code until asked.

## dependency-doctor

Checks one manifest for surface footguns: standard-library names pinned as packages, abandoned backports, unpinned deps, duplicates, conflicting exact pins. Offline by default.

```bash
python3 $T/dependency-doctor/scripts/dep_doctor.py <manifest> --json
```

`--online` sends package names and versions to pypi.org to find yanked releases: ask Karan first. Lead with high severity; per finding give package and line, what breaks, the fix. A clean report is not a security audit. Offer edits; apply only after a yes, then re-run.

## advisor-orchestrator-worker (multi-model fan-out)

For work too big for one pass: plan, split into self-contained subtasks with acceptance criteria, run them in parallel waves, verify each result (PASS / FIX / ESCALATE), have a stronger model review the plan and the final draft, then assemble.

- **Free path first.** Use Claude subagents as the workers and yourself as orchestrator. This costs nothing extra.
- **Money gate.** The original routes workers to the Gemini API and the advisor to the Anthropic API with Karan's keys, and runs a CLI with `--dangerously-skip-permissions`. Paid calls and permission-skipping are Level 2: show the subtask count, models, estimated cost and the free alternative, and run only after an explicit yes. Never skip permissions.
- Set a budget up front (about 2 × subtasks for worker runs, plus 5 reviews) and never exceed it silently. Print a one-line status per subtask after each step. Finish with the deliverable, the plan, a verification ledger, review notes applied and rejected, and remaining risks.