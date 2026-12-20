# KC Production Hardening Implementation Plan

**Sequence:** Fix no-key default → Add doctor suite + CI gates → Land connectors → Wrap Android → Wrap iOS → Build payouts

**Time estimate:** 4 weeks total  
**Success:** Zero unhandled errors, all 14 locales complete, 100% artifact round-trip success, monthly eval reports published

---

## Phase 1: Zero-Failure Foundations (Week 1-2)

### 1.1 Provider Health Integration (~3 hours)
**Goal:** Every provider failure is classified. No dead-end spinners.

**Files to modify:**
- `index.html` line ~1770-1830 (routeChat error handling)
- `index.html` line ~2448 (answer error display)

**What to change:**

1. **Instantiate ProviderHealth on page load** (after line 50 in index.html)
   ```javascript
   window.KC_HEALTH = new window.ProviderHealth();
   ```

2. **In routeChat, record failures with classification** (line 1818-1830)
   - Replace: `catch(err)` → catch and call `KC_HEALTH.recordFailure(e.p, err)`
   - Replace: `trail.push({...})` to include failure class from `KC_HEALTH.failureClass(err)`

3. **In routeChat, record success** (line 1814)
   - Add: `KC_HEALTH.recordSuccess(e.p);` after the success return

4. **In answer function error display** (line 2448)
   - Change: `ai.error=err.message` to include health context
   - Add: `ai.healthStatus=KC_HEALTH.allFailures()` so UI can show which providers are blocked/cooldown

**Testing:** 
- [ ] Groq 429 → shows "Rate limited, trying next…" (not dead end)
- [ ] Invalid OpenAI key → shows "Bad key, skipping this provider" (blocked permanently)
- [ ] Network timeout → shows "Timed out, retrying…" (retries next provider)

---

### 1.2 Doctor Suite UI (~4 hours)
**Goal:** Health panel shows provider status on errors screen.

**Files:**
- `index.html` (create new error panel section)

**What to add:**

1. **New section in .err styling** (after line 148)
   ```html
   <div id="doctorSuite" style="margin-top:16px;padding:12px;background:var(--code);border-radius:12px;font-size:13px;font-family:monospace;display:none">
     <div style="font-weight:600;margin-bottom:8px;color:var(--ok)">Provider Health</div>
     <div id="healthStatus"></div>
   </div>
   ```

2. **In answer error catch** (line 2448), show doctor suite:
   ```javascript
   if(ai.error) {
     const hs = KC_HEALTH.allFailures();
     if(Object.keys(hs).length > 0) {
       const docEl = document.getElementById("doctorSuite");
       if(docEl) {
         docEl.style.display = "block";
         const html = Object.entries(hs).map(([p, h]) => 
           `<div>${p}: ${h.blocked ? '🔴 blocked ('+h.blockedReason+')' : h.cooldownMinutes + ' min cooldown'}</div>`
         ).join('');
         document.getElementById("healthStatus").innerHTML = html;
       }
     }
   }
   ```

3. **Add "Reset health" button** on settings panel to clear blocks (manual recovery)

**Testing:**
- [ ] Kill Groq provider (500 error) → doctor suite shows "groq: 5 min cooldown"
- [ ] Add bad API key → shows "blocked (Bad key)"
- [ ] After 5 minutes, provider auto-heals → cooldown clears

---

### 1.3 i18n Completeness CI (~2 hours)
**Goal:** Every locale has every string. CI fails merge if incomplete.

**Files:**
- `i18n.js` (update `validateI18n()`)

**What to add:**

1. **In i18n.js, add:**
   ```javascript
   window.kcI18nCheck = async function() {
     const result = validateI18n();
     if (!result.ok) {
       console.error('i18n validation failed:', result.missing);
       throw new Error('i18n incomplete: ' + result.missing.slice(0, 5).join(', ') + '...');
     }
     return result;
   };
   ```

2. **Create `.github/workflows/i18n-check.yml`:**
   ```yaml
   name: i18n-check
   on: [pull_request]
   jobs:
     check:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - run: npm test -- i18n
   ```

3. **Create `test/i18n.test.js`:**
   ```javascript
   test('all locales complete', async () => {
     const result = await window.kcI18nCheck();
     expect(result.ok).toBe(true);
   });
   ```

**Testing:**
- [ ] Remove one key from Spanish locale → CI fails with error
- [ ] Add key back → CI passes

---

### 1.4 Artifact Round-Trip Validation (~3 hours)
**Goal:** Every generated file reopens clean. No corrupt downloads.

**Files:**
- Create `kc-artifact-validation.js`

**What to add:**

```javascript
window.ArtifactValidator = function() {
  return {
    async validate(kind, blob) {
      try {
        if (kind === 'xlsx') {
          const data = await blob.arrayBuffer();
          const wb = XLSX.read(data);
          if (!wb.SheetNames.length) throw new Error('no sheets');
          // Check numeric types
          const ws = wb.Sheets[wb.SheetNames[0]];
          for (const cell of Object.values(ws)) {
            if (cell.t === 'n' && typeof cell.v !== 'number') {
              throw new Error(`cell ${cell.r}: wrong type`);
            }
          }
        }
        if (kind === 'pdf') {
          const data = await blob.arrayBuffer();
          const doc = await PDFDocument.load(data);
          if (doc.getPageCount() === 0) throw new Error('zero pages');
        }
        // ... other formats
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }
  };
};
```

2. **In makeFile, before returning blob** (line ~2384):
   ```javascript
   const validator = window.ArtifactValidator?.();
   if (validator) {
     const val = await validator.validate(kind, new Blob([bytes], {type: mime}));
     if (!val.ok) throw new Error('Artifact validation failed: ' + val.error);
   }
   ```

**Testing:**
- [ ] Excel with 10 rows, numeric column → export → reopen → all cells numeric
- [ ] PDF with Arabic text → export → reopen → text renders correct
- [ ] Word with RTL paragraph → export → reopen → RTL preserved

---

### 1.5 No Blank Spinners Audit (~2 hours)
**Goal:** Find and fix all error paths that show no message.

**What to audit:**

```bash
# Find all .innerHTML = THINK or similar
grep -n "THINK\|loading\|spinner" index.html | grep -v "const THINK"
```

**Expected pattern:** Every error MUST show:
1. What was attempted (which provider, which model)
2. Why it failed (timeout, bad key, rate limit, etc.)
3. What to do next (try different provider, upgrade, wait, check key)

**Fix pattern:**
```javascript
// Bad: spinner stays forever
bEl.innerHTML = '<span class="thinking">Thinking</span>';
// Wait for response...
// If error, spinner is still there!

// Good: show error
catch(e) {
  bEl.innerHTML = `<span style="color:var(--danger)">Failed: ${e.message}</span>`;
}
```

**Testing:**
- [ ] Kill all providers (network down) → shows "Failed: couldn't connect" (not spinner)
- [ ] All free models exhausted → shows "Free models exhausted" + link to upgrade

---

## Phase 2: Testing & Verification (Week 2)

### 2.1 Playwright E2E Tests (~6 hours)
**Files:**
- Create `tests/e2e/providers.spec.ts`

**What to test:**

```typescript
test('provider failover: Groq → OpenAI', async ({ page }) => {
  // Mock Groq to return 429
  // Should skip to OpenAI
  // Verify message is from OpenAI
});

test('provider failover: bad key stops', async ({ page }) => {
  // Set invalid OpenAI key
  // Should skip OpenAI, try next
  // Don't retry OpenAI again
});

test('error visible for all failures', async ({ page }) => {
  // For each failure type (401, 403, 429, 5xx, timeout, CORS)
  // Send message
  // Verify error message shows specific reason
});

test('artifact round-trip', async ({ page }) => {
  // For each format (PDF, Excel, Word, CSV, ZIP)
  // Ask model to generate
  // Download file
  // Reopen and validate
});
```

**CI integration:**
```yaml
# .github/workflows/e2e.yml
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - run: npm run test:e2e
```

---

### 2.2 Manual Real-Device Testing (~4 hours)

**Device lanes:**
- iOS Safari: notch, home indicator, viewport quirks
- Android Chrome: safe areas, file download
- iPad Pro: split view, keyboard

**Test matrix:**
| Scenario | iOS | Android | Notes |
|----------|-----|---------|-------|
| Provider failover visible error | ✓ | ✓ | No blank spinner |
| Download file after generation | ✓ | ✓ | File opens |
| RTL Arabic chat | ✓ | ✓ | Aligns right |
| Long session (1hr) | ✓ | ✓ | No memory leak |

---

## Phase 3: Documentation & Launch (~1 week)

### 3.1 Update README
- Document provider failover system
- Document health check status
- Document "What to do if a provider is blocked"

### 3.2 Create Monitoring Dashboard
- **Daily:** Auto-run frozen eval vs ChatGPT latest
- **Weekly:** Provider uptime % (how often each provider answered)
- **Monthly:** Report published on website (transparency)

---

## Success Criteria Checklist

- [ ] All provider failures classified (401, 403, 429, 5xx, timeout, CORS)
- [ ] No dead-end spinners (every error visible)
- [ ] i18n: All 14 locales complete (CI enforces)
- [ ] Artifacts: 100% round-trip success (PDF, Excel, Word, CSV, ZIP)
- [ ] Doctor suite: Health panel shows provider status
- [ ] Real device: iOS, Android tested without blank screens
- [ ] Playwright: 20+ E2E tests all passing
- [ ] Monthly report: First eval results published

---

## Git Commits (this week)

1. `feat: integrate provider health tracking and failure classification`
2. `feat: add doctor suite UI for provider health monitoring`
3. `feat: add artifact validation round-trip tests`
4. `ci: add i18n completeness check to merge gate`
5. `test: add Playwright E2E tests for failover and artifacts`
6. `docs: update README with provider health and monitoring`

---

## Ready to implement?

This week's work (Phase 1):
- ~20 hours of focused engineering
- Result: Zero unhandled errors, all failures visible, health monitoring live
- Next: Model routing, connectors, Android/iOS wraps, payouts

**Blockers to resolve before starting:**
- [ ] Any provider temporarily down? (note which; skip for now)
- [ ] Any locale with <80% coverage? (prioritize completion)
- [ ] Any artifact format with known round-trip issues? (note; prioritize PDF Arabic)
