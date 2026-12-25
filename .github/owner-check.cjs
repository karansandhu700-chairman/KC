/* The owner's own pages, Card payments and Copies of KC, in every state, on phone and computer.
     BASE=http://localhost:8765/ node .github/owner-check.cjs [folder for pictures] */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', OUT = process.argv[2];
/* the money page: nobody paid yet, and a business with two currencies, a refund, a failed card and a Revolut payment to check */
const DAY = 864e5, iso = n => new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
const EMPTY = { days: 30, now: Date.now(), people: { total: 4, fresh: 4, before: 0, active: 4, older: 0, back: 0 }, signups: [{ d: iso(2), n: 4 }], money: [], paying: [], cards: [], waiting: [], sources: [{ src: 'direct', n: 4, paid: 0 }], countries: [{ country: '?', n: 4 }], income: [], ai: { size: 10000, used: 320, answers: 9, people: 1 }, stripe: { on: false } };
const BUSY = { days: 30, now: Date.now(), people: { total: 1284, fresh: 312, before: 240, active: 498, older: 1100, back: 231 }, signups: Array.from({ length: 28 }, (_, i) => ({ d: iso(i), n: 4 + ((i * 7) % 19) })),
  money: [{ kind: 'paid', way: 'card', currency: 'usd', n: 11, sum: 9900, fee: 0 }, { kind: 'paid', way: 'google', currency: 'usd', n: 2, sum: 1000, fee: 150 }, { kind: 'paid', way: 'revolut', currency: 'eur', n: 3, sum: 5400, fee: 0 }, { kind: 'refund', way: 'card', currency: 'usd', n: 1, sum: 4900, fee: 0 }, { kind: 'failed', way: 'card', currency: 'usd', n: 2, sum: 1000, fee: 0 }],
  paying: [{ plan: 'month', currency: 'usd', n: 12, sum: 6000 }, { plan: 'year', currency: 'usd', n: 1, sum: 4900 }, { plan: 'month', currency: 'eur', n: 3, sum: 1500 }], cards: [{ status: 'active', n: 10 }, { status: 'past_due', n: 2 }, { status: 'canceled', n: 1 }], waiting: [{ currency: 'eur', n: 1, sum: 500 }],
  sources: [{ src: 'direct', n: 120, paid: 6 }, { src: 'youtube', n: 96, paid: 4 }, { src: 'news.ycombinator.com', n: 41, paid: 0 }], countries: [{ country: 'Germany', n: 100 }, { country: 'India', n: 88 }, { country: '?', n: 12 }], income: [{ d: iso(20), currency: 'usd', sum: 6000 }, { d: iso(3), currency: 'usd', sum: 4900 }, { d: iso(1), currency: 'usd', sum: -4900 }, { d: iso(9), currency: 'eur', sum: 5400 }],
  ai: { size: 10000, used: 7420, answers: 231, people: 58 }, stripe: { on: true, balance: { available: [{ currency: 'usd', amount: 4210 }], pending: [{ currency: 'usd', amount: 1450 }] }, payouts: [{ amount: 8000, currency: 'usd', status: 'paid', day: Date.now() - 5 * DAY }], fees: [{ currency: 'usd', amount: 611 }] } };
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
    let state = STATES.off[0], copies = [], asked = [], money = EMPTY;
    await c.route(/^https:\/\/kc-accounts/, r => {
      let q = {}; try { q = JSON.parse(r.request().postData() || '{}'); } catch (_) { /* a file */ }
      if (q.action === 'stripeSetup') { asked.push(q); if (q.key) state = STATES.waits[0]; if (q.off) state = STATES.off[0]; }
      if (q.drop) copies = copies.filter(x => x.host !== q.drop);
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, claims: [], ...(q.action === 'stripeSetup' ? state : q.action === 'copies' ? { copies } : q.action === 'money' ? (asked.push(q), q.rows ? { rows: [{ at: Date.now(), id: 'x1', email: '=cmd@kc.test', way: 'card', kind: 'refund', plan: 'year', amount: 4900, currency: 'usd', fee: 30 }] } : { ...money, days: q.days }) : {}) }) });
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
    { const box = '#kcMoney .bd', words = () => p.locator(box).innerText(), wide = () => p.evaluate(() => { const d = document.querySelector('#kcMoney .card'); return d.scrollWidth <= d.clientWidth + 1; }), openM = async () => { await p.evaluate(() => kcAccount.open()); await p.locator('#kcOwner button', { hasText: /^Money$/ }).click(); await p.waitForSelector('#kcMoney.show .om-hero'); };
      await openM(); await pic('money-empty'); let t = await words(); ok(/Nobody pays yet/.test(t) && /Card payments are off/.test(t) && /No payment in 30 days/.test(t) && !/NaN|undefined/.test(t), v + ': the money page without payments says so', t); await shut('#kcMoney');
      money = BUSY; await openM(); await p.waitForTimeout(200); t = await words(); await pic('money'); ok(/\$64\.08 \+ €15\.00/.test(t) && /16 paying customers/.test(t) && /\$769\.00 \+ €180\.00/.test(t), v + ': the income of a month and a year is right', t.slice(0, 300));
      ok(/Left before tax\s+€54\.00\s+\$52\.39/.test(t), v + ': paid, less what was given back and the fees', t.match(/Paid[\s\S]{0,260}/)); ok(/21%/.test(t) && /1\.2% of all/.test(t) && /74\.2%/.test(t) && /1 Revolut payment waits/.test(t) && /Sent to your bank/.test(t), v + ': who came back, who pays, the free AI, what waits and the bank'); ok(await wide() && !/NaN|undefined|Infinity/.test(t), v + ': nothing runs off the side');
      await p.locator('#omNew .d').nth(3).hover(); ok(/\d+ new customers/.test(await p.locator('#omNew .om-read').innerText()), v + ': a bar says its number'); await p.locator('#omNew .d.on').focus(); await p.keyboard.press('ArrowRight'); ok(await p.evaluate(() => document.querySelector('#omNew .d.on').dataset.i) === '4', v + ': the arrow keys walk along the bars');
      for (const d of [7, 90, 365]) { await p.click(`[data-days="${d}"]`); await p.waitForFunction(x => document.querySelector('#kcMoney [data-days="' + x + '"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#kcMoney .bd').style.opacity === '', d); ok(await p.locator('#omNew .d').count() === { 7: 7, 90: 90, 365: 13 }[d] && await wide(), v + ': ' + d + ' days'); }
      const [file] = await Promise.all([p.waitForEvent('download'), p.click('[data-csv]')]), csv = require('fs').readFileSync(await file.path(), 'utf8'); ok(/,'=cmd@kc\.test,Pro yearly,Card,-49\.00,USD,0\.30,x1$/.test(csv.trim()), v + ': the file for a spreadsheet, with no hidden formula', csv);
      await p.click('[data-pay]'); await p.waitForSelector('#kcPayments.show'); ok(!await p.locator('#kcMoney.show').count(), v + ': "Open Payments" goes there'); await p.evaluate(() => document.querySelectorAll('.sheet.show').forEach(x => x.classList.remove('show'))); }
    await open('Copies of KC', '#kcCopies'); ok(/No copy has been seen/.test(await p.locator('#kcCopies .bd').innerText()), v + ': no copies yet'); await shut('#kcCopies');
    copies = [{ host: 'free-kc-ai.example', first: Date.now() - 9e8, last: Date.now() - 8e7, hits: 214 }, { host: 'a-very-long-name-of-a-copy-that-does-not-fit.example', first: Date.now() - 2e8, last: Date.now() - 2e7, hits: 3 }];
    await open('Copies of KC', '#kcCopies'); await p.waitForTimeout(250); await pic('copies'); ok(await p.locator('#kcCopies .kc-way').count() === 2 && await p.evaluate(() => { const d = document.querySelector('#kcCopies .card'); return d.scrollWidth <= d.clientWidth + 1; }), v + ': copies are listed and fit the screen');
    await p.locator('[data-letter]').first().click(); await p.waitForTimeout(150); const l = await p.evaluate(() => navigator.clipboard.readText()); ok(/^Subject: Copyright infringement notice, free-kc-ai\.example/.test(l) && /boss@kc\.test/.test(l), v + ': the letter is ready to send', l);
    await p.locator('[data-drop]').first().click(); await p.waitForFunction(() => document.querySelectorAll('#kcCopies .kc-way').length === 1); ok(true, v + ': "Done" takes one off the list'); ok(!errs.length, v + ': no errors', errs); await c.close();
  }));
  await b.close(); console.log(bad ? `\n${bad} of ${n} FAILED` : `\nALL ${n} PASS`); process.exit(bad ? 1 : 0);
})();
