# KC Complete Audit: Production Readiness & Monetization

**Date:** December 20, 2026  
**Status:** Detailed audit of KC v56 against production requirements  
**Scope:** Zero-failure engineering, model routing, store deployment, money management  

---

## Executive Summary

KC is a bring-your-own-key AI browser client with real features (Chat, Vision, Code, Files, Email, Voice, 14 languages, offline AI, encrypted backups). The live build shows Plans, Payments, Customers, and Projects already wired.

**Three separate problems:**
1. **Zero-failure engineering** — Provider failover, error handling, artifact validation, i18n integrity
2. **Making KC beat ChatGPT** — Not by model capability (you can't retrain), but by routing + verification + auto-adoption
3. **Money to your account only** — Requires licensed payout rails (Stripe/PayPal/Razorpay) + owner dashboard with TOTP

Each is achievable. None are trivial.

---

## Part 1: Zero-Failure Build

### Current State
- Multiple providers supported (Anthropic, OpenAI, Groq, Deepseek, Gemini, Puter)
- Default shows "Using: Puter + free no-key models" (contradicts BYOK promise)
- Storage in browser (IndexedDB + localStorage)
- Service worker for offline
- Artifact builders (PDF, Excel, Word, CSV, ZIP)

### What Must Work (Every Time, Every Path)

#### 1. Provider Failover Ladder
**Requirement:** No dead-end spinners. Ever.

Classify failures:
- `401/403` — Bad key, stop retrying, tell user which key failed
- `429` — Rate limit, skip to next provider
- `5xx`, `timeout` — Retry once, then next
- `CORS` — Route through relay if provider blocks browser origin
- `truncated/malformed` — Re-parse, then next

```typescript
// kc-providers.ts
type FailureClass = '401' | '403' | '429' | '5xx' | 'timeout' | 'CORS' | 'malformed';

class ProviderHealth {
  private health: Map<string, { code?: number; lastFail?: number; cooldown: number }> = new Map();
  
  async callWithFallback(providers: Provider[], msg: string): Promise<{ answer: string; via: string } | null> {
    const ladder = this.rankByHealth(providers);
    for (const p of ladder) {
      try {
        const result = await this.call(p, msg);
        this.recordSuccess(p.id);
        return { answer: result, via: p.id };
      } catch (e) {
        const cls = this.classify(e);
        this.recordFailure(p.id, cls);
        if (cls === '401' || cls === '403') {
          return { answer: `${p.id} key failed: ${e.message}`, via: 'error' };
        }
        // 429, 5xx, timeout, CORS → continue to next
      }
    }
    // All exhausted
    return { answer: 'No provider responded. Ladder: ' + ladder.map(p => `${p.id}:${p.code}`).join(', '), via: 'exhausted' };
  }
}
```

**What to audit:**
- [ ] Every provider has health tracking in memory
- [ ] Dead providers skip for 5 minutes (configurable cooldown)
- [ ] 401/403 stops retry and names the key
- [ ] 429 auto-skips without counting against user quota
- [ ] Response timeout < 30s moves to next
- [ ] CORS is routed through a thin stateless relay (keeps "no middleman" promise)
- [ ] No spinner that never ends

#### 2. Browser-Origin Reality Check
**Requirement:** Every provider you list must actually work from a phone browser.

Anthropic requires: `anthropic-dangerous-direct-browser-access: true` header  
Some providers reject browser origins outright.

```typescript
// kc-browser-audit.ts
const BROWSER_SAFE = {
  anthropic: { safe: true, header: 'anthropic-dangerous-direct-browser-access: true' },
  openai: { safe: false, relay: 'required' }, // blocks browser origins in US
  groq: { safe: true },
  deepseek: { safe: true },
  gemini: { safe: false, relay: 'required' },
  puter: { safe: true, margin: true }, // adds cost, contradicts BYOK promise
};

for (const [provider, { safe, relay }] of Object.entries(BROWSER_SAFE)) {
  if (!safe && !relay) console.error(`${provider} cannot work from browser and has no relay`);
}
```

**What to audit:**
- [ ] Every listed provider tested from real browser (curl from phone)
- [ ] Unsafe ones routed through relay (keep key, don't store it)
- [ ] Relay is stateless (key never cached)
- [ ] CORS pre-flights logged
- [ ] User sees which provider actually answered (transparency)

#### 3. Artifact Correctness, Not Just Bytes
**Requirement:** Every generated file must reopen clean.

Current: Build PDF/Excel/Word, download, done.  
Required: Build, reopen, assert, or fail loudly.

```typescript
// kc-artifacts.ts
import * as XLSX from 'xlsx';
import { PDFDocument } from 'pdf-lib';
import { Document, Packer } from 'docx';

export async function validateArtifact(kind: 'pdf'|'xlsx'|'docx'|'csv'|'zip', blob: Blob): Promise<{ ok: boolean; error?: string }> {
  try {
    if (kind === 'xlsx') {
      const data = await blob.arrayBuffer();
      const wb = XLSX.read(data);
      const ws = wb.Sheets[wb.SheetNames[0]];
      if (!ws) throw new Error('no sheets');
      // Assert: cells are correct type (numbers are numbers, not text)
      for (const cell of Object.values(ws)) {
        if (typeof cell === 'object' && cell.t === 'n' && typeof cell.v !== 'number') {
          throw new Error(`cell ${cell.r}: numeric type but value is ${typeof cell.v}`);
        }
      }
    }
    if (kind === 'pdf') {
      const data = await blob.arrayBuffer();
      const doc = await PDFDocument.load(data);
      if (doc.getPageCount() === 0) throw new Error('zero pages');
      // Assert: RTL text, Unicode filenames survive round-trip
    }
    if (kind === 'docx') {
      const data = await blob.arrayBuffer();
      const doc = new Document({});
      // Parse and validate structure
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}
```

**What to audit:**
- [ ] PDF: pages load, text readable, RTL fonts render
- [ ] Excel: numeric types preserved (not text "123"), formulas work, RTL sheet names
- [ ] Word: headings, images, RTL paragraphs
- [ ] CSV: UTF-8 BOM handled, quotes escaped
- [ ] ZIP: file structure valid, no corruption
- [ ] All formats tested with Unicode filenames (especially Arabic, Hindi, Chinese)
- [ ] Failed artifact shows "why" + fallback format option
- [ ] No corrupt downloads offered as success

#### 4. Email Path Bounds
**Requirement:** mailto: works at any body size; Gmail fallback always present.

mailto: breaks above ~2KB in some clients.

```typescript
// kc-email.ts
export function emailLink(to: string, subject: string, body: string): { mailto: string; gmail: string; clipboardBody: string } {
  const mailtoBody = body.length < 2000 ? encodeURIComponent(body) : ''; // Drop body if too large
  return {
    mailto: `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${encodeURIComponent(subject)}`,
    clipboardBody: body, // Always offer clipboard copy for the full body
  };
}
```

**What to audit:**
- [ ] Long email bodies cap at 2KB in mailto:
- [ ] Gmail compose link always present
- [ ] Copy-to-clipboard button for full body
- [ ] iOS Mail app tested (small body limit)
- [ ] User never sees truncated email without warning

#### 5. Vision & Edit Fallbacks
**Requirement:** Downscale + retry on refusal; offer cloud edit explicitly.

```typescript
// kc-vision.ts
export async function attachPhoto(file: Blob, provider: 'openai' | 'anthropic' | 'gemini'): Promise<{ ok: boolean; error?: string }> {
  let image = file;
  
  // Attempt 1: Send as-is
  try {
    return await provider.vision(image);
  } catch (e) {
    if (e.code === 'image_too_large' || e.code === 'too_many_images') {
      // Downscale
      image = await downscaleImage(file, 0.5);
      try {
        return await provider.vision(image);
      } catch (e2) {
        // Still failed: offer cloud edit
        return { ok: false, error: `Vision failed. Try ${provider}'s edit tool on web.` };
      }
    }
  }
}
```

**What to audit:**
- [ ] Images > 20MB downscaled automatically
- [ ] Multi-image requests that exceed provider limits downscaled per image
- [ ] On-device background removal attempts before cloud
- [ ] Failure shows specific reason (not "try again")
- [ ] Cloud edit path explicitly offered (link + instructions)

#### 6. Key Storage Hardening
**Requirement:** IndexedDB (not localStorage), Safari private mode safe, encrypted at rest, no logs.

```typescript
// kc-storage.ts
import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface KCDB extends DBSchema {
  keys: { key: 'id'; value: { id: string; provider: string; encrypted: string; nonce: string } };
  chats: { key: 'id'; value: { id: string; messages: any[] } };
}

class SecureStorage {
  private db!: IDBPDatabase<KCDB>;
  private passphrase?: string; // Optional user passphrase via WebCrypto
  
  async init(passphraseOpt?: string) {
    this.db = await openDB<KCDB>('kc-vault', 1, {
      upgrade(db) {
        db.createObjectStore('keys', { keyPath: 'id' });
        db.createObjectStore('chats', { keyPath: 'id' });
      },
    });
    
    // Test: Safari private mode throws on write
    try {
      await this.db.put('keys', { id: '__test__', provider: 'test', encrypted: '', nonce: '' });
      await this.db.delete('keys', '__test__');
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        console.warn('Safari private mode: storage unavailable, session-only');
        return { ok: false, error: 'private-mode', fallback: 'session-storage' };
      }
      throw e;
    }
  }
  
  async storeKey(provider: string, key: string, passphrase?: string): Promise<void> {
    const { nonce, encrypted } = await this.encrypt(key, passphrase);
    await this.db.put('keys', { id: provider, provider, encrypted, nonce });
    // Never log the key
    console.debug(`Stored ${provider} key (encrypted)`);
  }
  
  async exportBackup(): Promise<{ data: string; encrypted: boolean }> {
    const keys = await this.db.getAll('keys');
    const chats = await this.db.getAll('chats');
    return {
      data: JSON.stringify({ keys, chats }),
      encrypted: !!this.passphrase,
    };
  }
}
```

**What to audit:**
- [ ] IndexedDB used (capacity >> localStorage)
- [ ] Safari private mode detected and fallback offered
- [ ] WebCrypto encryption at rest (AES-GCM)
- [ ] No keys appear in console, logs, or analytics
- [ ] Export/import path works (reinstall safe)
- [ ] Re-import of exported backup recovers all keys
- [ ] Session-only fallback for private browsing documented

#### 7. i18n Integrity Across 14 Locales
**Requirement:** No silent missing strings. CI fails if any locale is incomplete.

```typescript
// kc-i18n.ts
export const LOCALES = ['en', 'ar', 'hi', 'es', 'fr', 'de', 'ja', 'zh', 'pt', 'ru', 'ko', 'tr', 'ur', 'id'];

export function t(key: string, locale?: string): string {
  const loc = locale ?? navigator.language.slice(0, 2);
  const dict = TRANSLATIONS[loc] ?? TRANSLATIONS['en'];
  const result = dict[key];
  
  if (!result) {
    if (process.env.NODE_ENV === 'development') {
      throw new Error(`Missing i18n key: ${key} in ${loc}`);
    }
    // Production: fallback to English for that string only
    return TRANSLATIONS['en'][key] ?? `[missing: ${key}]`;
  }
  return result;
}

// CI gate
export async function validateI18n(): Promise<{ ok: boolean; missing: string[] }> {
  const enKeys = new Set(Object.keys(TRANSLATIONS['en']));
  const missing: string[] = [];
  
  for (const loc of LOCALES) {
    const locDict = TRANSLATIONS[loc];
    for (const key of enKeys) {
      if (!locDict[key]) {
        missing.push(`${loc}: ${key}`);
      }
    }
  }
  
  if (missing.length > 0) {
    console.error(`\n❌ i18n incomplete:\n${missing.join('\n')}`);
    return { ok: false, missing };
  }
  
  // Test: RTL text in Arabic, Urdu renders without clipping
  // Test: Pseudo-localization (expand all strings 30%) still fits UI
  
  return { ok: true, missing: [] };
}
```

**What to audit:**
- [ ] Every locale dict has every key from English
- [ ] CI gate fails merge if any locale incomplete
- [ ] Pseudo-localization test (expand 30%) passes (no overflow)
- [ ] RTL (Arabic, Urdu) test: text aligns right, punctuation correct
- [ ] Bidi paragraphs (mixed English + Arabic) render correctly
- [ ] Missing string returns English equivalent only (not `[missing]`)
- [ ] Language switch (menu) includes all 14 locales

#### 8. PWA & iOS Survival
**Requirement:** One bad deploy doesn't break returning users. Service worker self-heals.

```typescript
// kc-service-worker.ts
const CACHE_VERSION = 'kc-v57'; // Increment on deploy

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/app.js',
        '/styles.css',
        // ... critical assets
      ]);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('kc-') && name !== CACHE_VERSION)
          .map((name) => caches.delete(name))
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

// Self-heal: on version mismatch, clear old cache
window.addEventListener('load', async () => {
  const response = await fetch('/version.txt');
  const liveVersion = await response.text();
  const cachedVersion = localStorage.getItem('kc-version');
  
  if (liveVersion !== cachedVersion) {
    console.warn(`Version mismatch: cached ${cachedVersion}, live ${liveVersion}. Clearing cache.`);
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
    localStorage.setItem('kc-version', liveVersion);
    // Reload to fetch fresh
    window.location.reload();
  }
});
```

**What to audit:**
- [ ] Service worker versioned (vNN at top)
- [ ] Old caches deleted on activate
- [ ] Version file at `/version.txt` increments on every deploy
- [ ] On mismatch, old cache cleared and page reloads
- [ ] Offline first load from cache works
- [ ] iOS standalone mode (Add to Home Screen) tested
- [ ] Low-storage warning (< 50MB available) shows user

---

## Part 2: Making KC Beat ChatGPT

### The Honest Truth
You cannot retrain a model in a browser. ChatGPT's capability comes from training data and weights.

**What you CAN do:** Routing + verification + auto-adoption beats a single model on solved items and cost.

### The System
```
Message + attachments + language + intent
      ↓
Router: Thompson sampling over your model catalog
      ↓
Fast model (Tier 1): quick answer or escalate
      ↓
Verifier: tests pass? citations retrievable? artifact clean?
      ↓
      ✓ yes → Answer
      ✗ no → Tier 2 (frontier + multi-candidate judge)
      ↓
Judge: score 3+ candidates, return best
      ↓
Signals: thumbs up/down, edits, retries, regenerate
      ↓
Local outcomes (per-intent, per-language) + aggregated log
      ↓
Nightly eval: score new models from providers
      ↓
Auto-adopt: if new model beats current in frozen eval, promote
```

### What to Build

#### 1. Router with Thompson Sampling
```typescript
// kc-router.ts
interface ModelChoice { model: string; wins: number; trials: number }

class ProviderRouter {
  private choices: Map<string, ModelChoice> = new Map();
  
  async chooseModel(intent: string, language: string): Promise<string> {
    // Thompson sampling: for each model, sample from Beta(wins, losses)
    // Pick the one with highest sample value
    const models = this.getModelsForIntent(intent);
    const scores = models.map((m) => {
      const { wins, trials } = this.choices.get(m.id) ?? { wins: 1, trials: 1 };
      const sample = this.sampleBeta(wins, trials - wins);
      return { model: m.id, score: sample };
    });
    return scores.sort((a, b) => b.score - a.score)[0].model;
  }
  
  async recordOutcome(model: string, intent: string, success: boolean): Promise<void> {
    const key = `${intent}:${model}`;
    const current = this.choices.get(key) ?? { model, wins: 0, trials: 0 };
    this.choices.set(key, {
      ...current,
      wins: current.wins + (success ? 1 : 0),
      trials: current.trials + 1,
    });
    // Aggregate to shared prior
    await this.aggregateOutcome(model, intent, success);
  }
  
  private sampleBeta(alpha: number, beta: number): number {
    // Beta distribution sample for Thompson sampling
    // (simplified; use jstat or similar in production)
    return Math.random(); // placeholder
  }
}
```

#### 2. Verifier: Tests, Citations, Artifacts
```typescript
// kc-verifier.ts
export async function verify(answer: string, artifacts: any[], intent: string): Promise<{ ok: boolean; reason?: string }> {
  // For code intent: run hidden tests
  if (intent === 'code') {
    const tests = extractHiddenTests(answer);
    if (tests.length > 0) {
      const passed = await runTests(tests);
      if (!passed.every((p) => p)) return { ok: false, reason: 'code tests failed' };
    }
  }
  
  // For research/synthesis: check citations
  if (intent === 'research') {
    const citations = extractCitations(answer);
    for (const cite of citations) {
      if (!cite.url || !(await fetchable(cite.url))) {
        return { ok: false, reason: `citation unreachable: ${cite.url}` };
      }
    }
  }
  
  // For artifacts: round-trip test (reopen, assert)
  if (artifacts.length > 0) {
    for (const art of artifacts) {
      const { ok } = await validateArtifact(art.kind, art.blob);
      if (!ok) return { ok: false, reason: `artifact failed: ${art.kind}` };
    }
  }
  
  return { ok: true };
}
```

#### 3. Frozen Eval Set
```typescript
// kc-eval.ts
export const EVAL_SET = [
  {
    id: 'math-01',
    input: 'What is 1729? Give math context.',
    expected: ['Hardy-Ramanujan', 'taxicab', '1^3 + 12^3', '9^3 + 10^3'],
    intent: 'math',
  },
  {
    id: 'code-01',
    input: 'Write a function that returns the nth Fibonacci number. Test: fib(10) === 55.',
    expected: { hidden_tests: true, timeout: 1000 },
    intent: 'code',
  },
  {
    id: 'hinglish-01',
    input: 'Tell me about Indian independence. Hinglish preferred.',
    expected: ['1947', 'Gandhi', 'Nehru', 'British'],
    intent: 'synthesis',
    language: 'hi',
  },
  {
    id: 'artifact-01',
    input: 'Generate a spreadsheet with Q1 sales by region. Regions: US, EU, APAC. Sales: 100K, 80K, 120K.',
    expected: { format: 'xlsx', cells_numeric: true, regions_present: true },
    intent: 'artifact',
  },
  // ... 200 total
];

export async function runEval(models: string[]): Promise<{ model: string; wins: number; cost: number; latency_ms: number }[]> {
  const results: any[] = [];
  
  for (const model of models) {
    let wins = 0;
    let totalCost = 0;
    let totalLatency = 0;
    
    for (const item of EVAL_SET) {
      const t0 = performance.now();
      const answer = await callModel(model, item.input);
      const latency = performance.now() - t0;
      
      const passed = await verifyEvalItem(answer, item);
      if (passed) wins++;
      
      totalCost += costOf(model, answer);
      totalLatency += latency;
    }
    
    results.push({
      model,
      wins,
      cost: totalCost,
      latency_ms: totalLatency / EVAL_SET.length,
    });
  }
  
  return results.sort((a, b) => b.wins - a.wins);
}
```

#### 4. Nightly Eval + Auto-Adopt
```typescript
// .github/workflows/eval.yml
name: nightly-eval
on: { schedule: [{ cron: "0 2 * * *" }] } # 2am UTC

jobs:
  eval:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run eval:frozen-set
      - run: |
          # For each provider, check if new models are available
          # Run eval on new + current models
          # If new model wins by 5%+, update model-choices.json
          node scripts/check-new-models.js
          node scripts/run-frozen-eval.js
      - run: |
          # Promote if win rate improved
          if [ "$(jq '.result.promoted' results.json)" = "true" ]; then
            echo "✅ New model wins: $(jq '.result.model' results.json)"
            git config user.name "kc-eval"
            git commit model-choices.json -m "auto: promote $(jq '.result.model' results.json)"
            git push
          fi
      - run: |
          # Alert on dashboard
          curl -X POST ${{ secrets.DASHBOARD_WEBHOOK }} \
            -d @results.json
      - uses: actions/upload-artifact@v4
        with: { name: eval-results, path: results.json }
```

**What to audit:**
- [ ] Frozen eval set has 200+ items (math, code, synthesis, multilingual, artifacts)
- [ ] Nightly run on 3 arms: single model, KC router, incumbent (ChatGPT latest)
- [ ] Win rate, cost, latency reported
- [ ] Auto-promote only on 5%+ win margin (not noise)
- [ ] Run date published next to any "beats ChatGPT" claim
- [ ] Monthly report posted on website

---

## Part 3: Dashboard & Money to Your Account

### Current State
- KC has Plans, Payments, Customers, App errors screens already in shell
- No owner dashboard for revenue/payouts
- No licensed payout rail (Stripe, PayPal, Razorpay)

### What to Build

#### 1. Owner Dashboard (Locked)
```typescript
// dashboard/owner/page.tsx
import { requireOwnerAuth } from '@/lib/owner-auth';
import { TOTP } from '@/lib/totp';

export default async function OwnerDashboard() {
  const owner = await requireOwnerAuth({ totp: true }); // Argon2 + TOTP or passkey
  
  if (!owner) return <Redirect to="/owner/login" />;
  
  const [revenue, usage, customers, payouts] = await Promise.all([
    getRevenue(owner.id),
    getUsage(owner.id),
    getCustomers(owner.id),
    getPayouts(owner.id),
  ]);
  
  return (
    <Dashboard>
      <Section title="Revenue">
        <Stat label="Gross" value={revenue.gross} />
        <Stat label="After App Store fees" value={revenue.afterAppFees} />
        <Stat label="After processor" value={revenue.afterProcessor} color={revenue.deposited ? 'green' : 'orange'} />
        <Chart data={revenue.byMonth} />
      </Section>
      
      <Section title="Usage">
        <Stat label="Calls this month" value={usage.calls} />
        <Stat label="Tokens spent" value={usage.tokens} />
        <Stat label="Cost per user" value={usage.costPerUser} />
        <ProviderMix data={usage.byProvider} />
      </Section>
      
      <Section title="Payouts">
        <Table columns={['Date', 'Amount', 'Via', 'Status']}>
          {payouts.map((p) => (
            <Row key={p.id}>
              <Cell>{p.date}</Cell>
              <Cell>${p.amount}</Cell>
              <Cell>{p.destination}</Cell>
              <Cell status={p.status}>
                {p.status} {p.status === 'pending' && `(${p.daysUntilDue}d)`}
              </Cell>
            </Row>
          ))}
        </Table>
        <Button onClick={requestPayout}>Request Payout</Button>
      </Section>
      
      <Section title="Settings">
        <Input label="Payout destination" value={owner.payoutBank} disabled />
        <Button>Change Bank</Button>
        <Button>Rotate API Key</Button>
        <Button>Device Binding</Button>
      </Section>
    </Dashboard>
  );
}
```

#### 2. Payout Rail Integration
```typescript
// lib/payouts.ts
import Stripe from 'stripe';
import { Razorpay } from 'razorpay';

type PayoutRail = 'stripe-connect' | 'paypal-payouts' | 'razorpay';

class PayoutManager {
  private stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  private razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY!,
    key_secret: process.env.RAZORPAY_SECRET!,
  });
  
  async requestPayout(ownerId: string, amount: number, rail: PayoutRail): Promise<{ ok: boolean; txnId?: string; error?: string }> {
    // Two-person rule: request created, only owner approves
    const request = await db.payoutRequests.create({
      ownerId,
      amount,
      rail,
      status: 'pending-approval',
      createdAt: new Date(),
    });
    
    // Owner must approve with TOTP + API key
    // ... approval happens in separate API call
  }
  
  async approvePayout(ownerId: string, requestId: string, ownerSecret: string, totp: string): Promise<{ ok: boolean; txnId?: string }> {
    // Verify owner secret (Argon2) + TOTP
    if (!await verifyOwnerSecret(ownerId, ownerSecret)) return { ok: false };
    if (!verifyTOTP(ownerId, totp)) return { ok: false };
    
    const request = await db.payoutRequests.get(requestId);
    
    if (request.rail === 'stripe-connect') {
      const payout = await this.stripe.payouts.create({
        amount: Math.floor(request.amount * 100), // cents
        currency: 'usd',
        destination: await getOwnerStripeAccount(ownerId),
      });
      
      await db.payoutRequests.update(requestId, {
        status: 'approved',
        txnId: payout.id,
        approvedAt: new Date(),
      });
      
      return { ok: true, txnId: payout.id };
    }
    
    if (request.rail === 'razorpay') {
      // For India: Razorpay X (bank transfers, payouts)
      const payout = await this.razorpay.payouts.create({
        account_number: await getOwnerBankAccount(ownerId), // Razorpay X linked account
        amount: Math.floor(request.amount * 100), // paise
        currency: 'INR',
        mode: 'NEFT', // or IMPS for faster
        purpose: 'revenue-share',
        queue_if_low_balance: true,
      });
      
      return { ok: true, txnId: payout.id };
    }
    
    return { ok: false };
  }
}
```

#### 3. Billing Strategy: Web vs App
```typescript
// Payment strategy by platform
// Web: Full margin (100%)
// iOS App: 15-30% cut (Apple requirement)
// Android App: 15-30% cut (Google, unless you use Play Billing)
// Android TWA: Can do external billing (25% cut or less)

const STRATEGY = {
  web: {
    processor: 'stripe',
    fee: 0.029, // 2.9% Stripe
    cut: 1.0, // Full margin to you
  },
  ios: {
    processor: 'apple-storekit',
    fee: 0.15, // 15-30% Apple cut (you get 70-85%)
    cut: 0.7, // Conservative estimate
  },
  android_twa: {
    processor: 'stripe',
    fee: 0.029,
    cut: 1.0, // Via external link
    fallback: 'google-play-billing', // 15% if user insists
  },
  android_direct: {
    processor: 'google-play-billing',
    fee: 0.15,
    cut: 0.85,
  },
};
```

**What to audit:**
- [ ] Owner dashboard loads only with Argon2 + TOTP + API key
- [ ] Device binding prevents login from new device
- [ ] IP allowlist configured (optional but recommended)
- [ ] Payout requests require owner approval (two-person rule)
- [ ] Payout rail is licensed (Stripe Connect, PayPal Payouts, or Razorpay X)
- [ ] Keys never stored in logs
- [ ] Settlement timeline clear to user (Apple: Net-45, Google: varies)
- [ ] Tax forms pre-filled (W-9 for US, local equivalents)

---

## Part 4: Store Deployment

### iOS App Store
- Requires WKWebView wrapper (not PWA)
- Best path: Capacitor + native gestures + haptics
- StoreKit billing required (Apple takes 15-30%)
- Privacy nutrition labels + AI content disclosure mandatory

### Android Play
- TWA (Trusted Web Activity) fastest
- Can use external billing (Play Billing not required)
- Data safety form required
- Alternative billing option available in US (25% cut)

### Pre-Submit Checklist

```markdown
## Store Readiness (Before Submit)

### iOS
- [ ] Capacitor build runs (xcode-build passes)
- [ ] Camera + mic permissions prompt shown
- [ ] Share sheet works (share to Messages, Mail, etc.)
- [ ] Offline mode works without internet
- [ ] No plaintext keys in app binary (audit with `strings` tool)
- [ ] Privacy Nutrition Label filled (contact, payment, identifiers)
- [ ] AI disclosure: "This app uses AI from Anthropic/OpenAI/etc"
- [ ] Guideline 4.2: not a thin wrapper (has haptics, native gestures)
- [ ] Guideline 5.1.1: Pricing & currency in-app matches your website
- [ ] Stored-data test: uninstall + reinstall → export/import backup works

### Android TWA
- [ ] Chrome TWA template compiles
- [ ] assetlinks.json at /.well-known/ (domain verification)
- [ ] launch_url in twa-manifest.json points to /
- [ ] Icons (192px, 512px) in assets/
- [ ] Google Play Console app created
- [ ] Data safety form filled (contact, payment, identifiers)
- [ ] Offline fallback (PWA cached)
- [ ] External billing link present in app
- [ ] Privacy policy URL in Play Store listing
- [ ] Maestro test: tap through login → chat → artifact → download

### Both Platforms
- [ ] No hardcoded API keys in code
- [ ] Service worker self-heal proven (bad cache doesn't break install)
- [ ] All 14 locales render (RTL tested)
- [ ] i18n: no missing strings
- [ ] Artifact round-trip: download, reopen, assert
- [ ] Rate limit handling visible (not invisible)
- [ ] Provider failover tested (force 5xx on provider 1, app continues)
```

---

## Part 5: Implementation Priority

**Sequence (not all at once):**

1. **Zero-failure foundations** (this month)
   - Provider failover + health tracking
   - Artifact validation loop
   - i18n integrity + CI gate
   - Service worker self-heal

2. **Model routing** (next month)
   - Thompson sampling router
   - Verifier (tests, citations, artifacts)
   - Frozen eval set (200 items)
   - Nightly auto-adopt

3. **Store prep** (month 3)
   - Capacitor iOS wrapper
   - TWA Android build
   - Data safety forms
   - Pre-submit checklist

4. **Payouts & dashboard** (month 4)
   - Owner dashboard (Argon2 + TOTP)
   - Stripe/Razorpay integration
   - Payout requests + approvals
   - Settlement tracking

---

## Success Criteria

✅ **Ship when:**
- Zero unhandled errors (all failures visible)
- All 16/16 provider failover paths tested
- Artifacts round-trip clean (PDF, Excel, Word, CSV, ZIP)
- All 14 locales complete (CI gate enforces)
- KC wins eval vs ChatGPT latest (published monthly)
- iOS App Store review passed
- Android TWA on Play
- Owner dashboard locked + payouts working

❌ **Hold if:**
- Animation stutters on 60fps
- Artifact validation fails
- Missing strings in any locale
- Provider failover shows blank spinner
- KC loses eval vs ChatGPT

---

## Success Looks Like

✨ User opens KC app → no spinners, no errors  
✨ Asks question → router picks best model → answer verified before showing  
✨ Requests artifact → PDF/Excel reopens clean → user exports  
✨ Uses Arabic/Hindi → text renders right-to-left, correct script  
✨ Provider goes down → app auto-fails over, shows which provider answered  
✨ You open dashboard → see revenue, usage, payouts → request transfer to bank

This is not Phase 1-3 of motion design. This is **the actual foundation KC needs to ship**.

Ready to build it?
