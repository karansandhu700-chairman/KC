/* "Only KC's own AI" (Settings, Security): while KC is busy, no message and no picture request goes to anybody else's free AI.
   Run: python3 -m http.server 8765 --bind 127.0.0.1 &  NODE_PATH=$(npm root -g) node .github/own-only-check.cjs */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', KC = /workers\.dev$/, SECRET = 'my secret plan for Sample Bakes';
let bad = 0;
const ok = (c, m, d) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + m, c || d === undefined ? '' : JSON.stringify(d).slice(0, 400)); };
(async () => {
  const b = await chromium.launch();
  const run = async on => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), told = new Set(); let kc = 0;
    await c.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => {
      const q = r.request(), h = new URL(q.url()).hostname, words = decodeURIComponent(q.url()) + (q.postData() || '');
      if (KC.test(h)) { if (words.includes(SECRET)) kc++; return r.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"ok":false,"error":"KC\'s AI is busy right now. Try again in a moment."}' }); }
      if (words.includes(SECRET)) told.add(h);
      return r.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'busy' });
    });
    const p = await c.newPage(); await p.goto(BASE); await p.waitForFunction(() => typeof send === 'function' && window.kcI18n && document.querySelector('#gSkip'));
    await p.evaluate(() => document.querySelector('#gSkip').click());
    if (on) { await p.evaluate(() => { const x = document.querySelector('#ownOnly'); x.click(); }); await p.waitForTimeout(700); await p.reload(); await p.waitForFunction(() => typeof send === 'function' && window.kcI18n); await p.evaluate(() => { const g = document.querySelector('#gSkip'); if (g) g.click(); }); }
    const kept = await p.evaluate(() => !!S.ownOnly);
    await p.evaluate(t => { document.querySelector('#input').value = t; send(); }, 'Write a short text about ' + SECRET);
    await p.waitForTimeout(on ? 9000 : 6000);
    await p.evaluate(t => Promise.race([generateImage(t).catch(() => 0), new Promise(r => setTimeout(r, 5000))]), 'a picture of ' + SECRET).catch(() => {});
    await c.close(); return { told: [...told], kc, kept };
  };
  const [off, on] = await Promise.all([run(false), run(true)]);
  ok(off.told.length > 0, 'switch off: when KC is busy other free services help out (so this test can see them)', off);
  ok(on.kept, 'the switch is still on after opening KC again');
  ok(on.kc > 0, "switch on: the message goes to KC's server");
  ok(on.told.length === 0, 'switch on: nobody else gets the words, not even when KC is busy', on.told);
  await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
