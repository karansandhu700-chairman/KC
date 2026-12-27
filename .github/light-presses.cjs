/* A press on the message box at any moment of the dark and light change must open the box. The fault this looks for is rare
   (it needs a slow, busy device), so several pages change at once and every one is pressed at random moments.
   Run: python3 -m http.server 8765 --bind 127.0.0.1 &  BROWSER=webkit SEC=45 PAGES=4 node .github/light-presses.cjs */
const engine = require('playwright')[process.env.BROWSER || 'chromium'], BASE = process.env.BASE || 'http://localhost:8765/', SEC = +process.env.SEC || 45, PAGES = +process.env.PAGES || 4;
(async () => {
  const b = await engine.launch(), end = Date.now() + SEC * 1000, lost = [], late = [], errs = []; let n = 0, broke = 0;
  const one = async i => {
    const c = await b.newContext({ viewport: i % 2 ? { width: 390, height: 844 } : { width: 1366, height: 768 }, serviceWorkers: 'block', ...(i % 2 ? { isMobile: true, hasTouch: true } : {}) }), p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => { if (!/sandboxed/.test(e.message)) errs.push(e.message); });
    await c.addInitScript(() => { localStorage.setItem('kc-lifted', '1'); window.__end = window.__box = 0;
      const busy = () => document.querySelector('#kcInk') || document.documentElement.hasAttribute('data-kcsweep'); let was = false;
      new MutationObserver(() => { const now = !!busy(); if (was && !now) window.__end = performance.now(); was = now; }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-kcsweep'] });
      addEventListener('focusin', e => { if (e.target.id === 'input') window.__box = performance.now(); }, true); }); await c.route(u => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), r => r.abort()); await p.goto(BASE); await p.waitForFunction(() => window.kcLight && window.kcAccount && document.querySelector('#gSkip')); await p.click('#gSkip'); await p.waitForTimeout(600);
    const rest = () => p.waitForFunction(() => !document.querySelector('#kcInk') && !document.documentElement.hasAttribute('data-kcsweep')), turn = () => p.evaluate(() => { document.activeElement.blur(); window.__end = window.__box = 0; kcLight.turn(!kcLight.dark(), document.querySelector('.kcl')); });
    await turn(); await p.waitForTimeout(1800); await rest(); /* the first change fetches its file */
    const at = await p.evaluate(() => { const r = document.querySelector('#input').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    while (Date.now() < end) { const ms = Math.random() < .5 ? Math.random() * 150 : Math.random() * 900; await turn(); await p.waitForTimeout(ms); await p.mouse.click(...at); n++;
      if (!await p.waitForFunction(() => document.activeElement.id === 'input', null, { timeout: 5000 }).catch(() => 0)) lost.push(Math.round(ms)); await p.waitForTimeout(250); await rest(); late.push(await p.evaluate(() => window.__box && window.__end ? Math.max(0, Math.round(window.__box - window.__end)) : 0)); await p.waitForTimeout(150); }
    await c.close();
  };
  await Promise.all(Array.from({ length: PAGES }, (_, i) => one(i).catch(e => { broke++; console.log('NOTE page ' + i + ': ' + e.message.split('\n')[0]); }))); await b.close();
  console.log((n && !lost.length && !broke && !errs.length ? 'PASS' : 'FAIL') + ' ' + n + ' presses during the change, ' + lost.length + ' lost' + (lost.length ? ' (at ' + lost.sort((x, y) => x - y).join(', ') + ' ms)' : '') + (broke ? ', ' + broke + ' pages broke off' : '') + (errs.length ? ', errors: ' + errs.slice(0, 3).join(' | ') : ''));
  late.sort((x, y) => x - y); console.log('the box opened after the change ended: middle ' + late[late.length >> 1] + ' ms, slowest ' + late[late.length - 1] + ' ms, later than 150 ms: ' + late.filter(x => x > 150).length + ' of ' + late.length);
  process.exit(n && !lost.length && !broke && !errs.length ? 0 : 1);
})().catch(e => { console.error('ERROR', e.message); process.exit(2); });
