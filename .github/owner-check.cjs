/* The owner's own pages, Card payments and Copies of KC, in every state, on phone and computer.
     BASE=http://localhost:8765/ node .github/owner-check.cjs [folder for pictures] */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', OUT = process.argv[2];
const STATES = {
  off: [{ on: false }, 'Off', 1, 0],
  test: [{ on: true, live: false, here: true, ready: true }, 'Test', 1, 0],
  waits: [{ on: true, live: true, here: true, ready: false }, 'Not yet', 0, 1],
  works: [{ on: true, live: true, here: true, ready: true, payout: true }, 'On', 0, 0],
  unknown: [{ on: true, live: true, here: true, ready: null, payout: null }, 'On', 0, 0]
};
let bad = 0, n = 0;
const ok = (c, t, more) => { n++; if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + t + (c || more === undefined ? '' : ': ' + JSON.stringify(more).slice(0, 240))); };
(async () => {
  const b = await chromium.launch();
  await Promise.all([['phone', 390, 844], ['computer', 1366, 768]].map(async ([v, width, height]) => {
    const c = await b.newContext({ viewport: { width, height }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000);
    p.on('pageerror', e => { if (!/sandboxed/.test(e.message)) errs.push(e.message); });
    let state = STATES.off[0], copies = [], asked = [];
    await c.route(/^https:\/\/kc-accounts/, r => {
      let q = {}; try { q = JSON.parse(r.request().postData() || '{}'); } catch (_) { /* a file */ }
      if (q.action === 'stripeSetup') { asked.push(q); if (q.key) state = STATES.waits[0]; if (q.off) state = STATES.off[0]; }
      if (q.drop) copies = copies.filter(x => x.host !== q.drop);
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, claims: [], ...(q.action === 'stripeSetup' ? state : q.action === 'copies' ? { copies } : {}) }) });
    });
    await p.addInitScript(() => { try { localStorage.setItem('kc-welcomed', '1'); localStorage.setItem('kc-account-v1', JSON.stringify({ session: 't1', email: 'boss@kc.test', name: 'Boss', owner: true, ping: Date.now() })); } catch (_) { /* a frame without storage */ } });
    await p.goto(BASE); await p.waitForFunction(() => window.kcAccount && window.kcAccount.open); await p.waitForTimeout(500);
    const open = async (name, id) => { await p.evaluate(() => kcAccount.open()); await p.locator('#kcOwner button', { hasText: name }).click(); await p.waitForSelector(id + '.show .bd :is(section,.kc-lead)'); };
    const shut = id => p.evaluate(i => document.querySelector(i).classList.remove('show'), id), pic = name => OUT ? p.screenshot({ path: `${OUT}/owner-${v}-${name}.png` }) : null;
    for (const [name, [s, label, form, again]] of Object.entries(STATES)) {
      state = s; await open('Card payments', '#kcCards'); await p.waitForTimeout(250); await pic(name);
      const is = [await p.locator('#kcCards h3 small').innerText(), await p.locator('#kcSk').count(), await p.locator('[data-again]').count()];
      ok(is[0] === label && is[1] === form && is[2] === again, `${v}: card payments, ${name}`, is); await shut('#kcCards');
    }
    state = STATES.off[0]; await open('Card payments', '#kcCards'); await p.click('[data-on]'); await p.waitForTimeout(150); ok(!asked.some(q => 'key' in q), v + ': an empty key is not sent');
    await p.fill('#kcSk', 'sk_' + 'live_example1234567890'); await p.click('[data-on]'); await p.waitForSelector('[data-again]'); ok(/can't take money for you yet/.test(await p.locator('#kcCards .bd').innerText()) && !/Card payments are on/.test(await p.locator('#toast').innerText().catch(() => '')), v + ': an unfinished Stripe account is said plainly');
    state = STATES.works[0]; await p.click('[data-again]'); await p.waitForFunction(() => /Everything works/.test(document.querySelector('#kcCards .bd').innerText)); ok(!await p.locator('[data-again]').count(), v + ': "Refresh" sees that Stripe is ready'); await shut('#kcCards');
    await open('Copies of KC', '#kcCopies'); ok(/No copy has been seen/.test(await p.locator('#kcCopies .bd').innerText()), v + ': no copies yet'); await shut('#kcCopies');
    copies = [{ host: 'free-kc-ai.example', first: Date.now() - 9e8, last: Date.now() - 8e7, hits: 214 }, { host: 'a-very-long-name-of-a-copy-that-does-not-fit.example', first: Date.now() - 2e8, last: Date.now() - 2e7, hits: 3 }];
    await open('Copies of KC', '#kcCopies'); await p.waitForTimeout(250); await pic('copies'); ok(await p.locator('#kcCopies .kc-way').count() === 2 && await p.evaluate(() => { const d = document.querySelector('#kcCopies .card'); return d.scrollWidth <= d.clientWidth + 1; }), v + ': copies are listed and fit the screen');
    await p.locator('[data-letter]').first().click(); await p.waitForTimeout(150); const l = await p.evaluate(() => navigator.clipboard.readText()); ok(/^Subject: Copyright infringement notice, free-kc-ai\.example/.test(l) && /boss@kc\.test/.test(l), v + ': the letter is ready to send', l);
    await p.locator('[data-drop]').first().click(); await p.waitForFunction(() => document.querySelectorAll('#kcCopies .kc-way').length === 1); ok(true, v + ': "Done" takes one off the list'); ok(!errs.length, v + ': no errors', errs); await c.close();
  }));
  await b.close(); console.log(bad ? `\n${bad} of ${n} FAILED` : `\nALL ${n} PASS`); process.exit(bad ? 1 : 0);
})();
