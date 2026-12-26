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
  /* voice, web search, previews, a second open tab and error reports: every other way words could leave */
  const W = 'zebrafish', open = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), out = [], reports = [];
    await c.addInitScript(noLocks => { window.__sr = 0; class F { start() { window.__sr++; setTimeout(() => { if (this.onresult) this.onresult({ results: [[{ transcript: 'zebrafish' }]] }); if (this.onend) this.onend(); }, 30); } stop() {} abort() {} } window.SpeechRecognition = F; window.webkitSpeechRecognition = F; if (noLocks) try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); } catch (_) {} }, !!o.noLocks);
    await c.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => { const q = r.request(), h = new URL(q.url()).hostname, t = decodeURIComponent(q.url()) + (q.postData() || ''); if (/\/errors$/.test(q.url())) reports.push(q.postData() || ''); if (t.includes(W) && !KC.test(h)) out.push(h); return r.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: '{"ok":false,"error":"busy"}' }); });
    const tab = async () => { const p = await c.newPage(); await p.goto(BASE); await p.waitForFunction(() => typeof send === 'function' && window.kcI18n); await p.waitForTimeout(500); await p.evaluate(() => { const g = document.querySelector('#gSkip'); if (g) g.click(); }); await p.waitForTimeout(300); return p; };
    return { c, tab, reports, left: () => [...new Set(out.splice(0))] };
  };
  const ask = (p, t) => p.evaluate(x => { document.querySelector('#input').value = x; send(); }, t), mic = async p => { await p.evaluate(() => document.querySelector('#micBtn').click()); await p.waitForTimeout(250); return p.evaluate(() => window.__sr); };
  const jobs = [
    async () => { const x = await open(), p = await x.tab(); ok(await mic(p) === 1, "switch off: the browser's own speech service is used (so this test can see it)"); await ask(p, 'What is the latest news about zebrafish today'); await p.waitForTimeout(3000); ok(x.left().length > 0, 'switch off: a question about today is searched'); await x.c.close(); },
    async () => { const x = await open(), p = await x.tab(); await p.evaluate(() => document.querySelector('#ownOnly').click()); ok(await mic(p) === 0, "switch on: the browser's speech service is never started"); await p.evaluate(() => document.querySelector('#voiceBtn').click()); await p.waitForTimeout(300); ok(await p.evaluate(() => window.__sr) === 0, 'also not in Talk mode'); await p.evaluate(() => vStop());
      await ask(p, 'What is the latest news about zebrafish today'); await p.waitForTimeout(7000); const l = x.left(); ok(!l.length, 'switch on: no search service gets the question by itself', l);
      await p.evaluate(() => { const c = ensureChat('x'); c.msgs.push({ role: 'user', content: 'a page' }, { role: 'assistant', content: '```html\n<h1>Hi</h1><img src="https://image.pollinations.ai/prompt/zebrafish%20bakery">\n```', meta: {} }); renderAll(); document.querySelector('#thread .pv').click(); }); await p.waitForTimeout(900); const m = x.left(); ok(!m.length, 'a page preview sends no words to a free picture service', m); await x.c.close(); },
    async () => { const x = await open(), p = await x.tab(); await p.evaluate(() => setPlatinumProfile('private')); ok(await mic(p) === 0, 'Private profile: KC does not listen'); await x.c.close(); },
    async () => { const x = await open({ noLocks: true }), A = await x.tab(), B = await x.tab(); await A.evaluate(() => document.querySelector('#ownOnly').click()); await B.waitForTimeout(600); ok(await B.evaluate(() => S.ownOnly && document.querySelector('#ownOnly').checked), 'a second tab in an old browser knows at once'); await ask(B, 'write a poem about zebrafish'); await B.waitForTimeout(7000); const l = x.left(); ok(!l.length, 'and sends nothing elsewhere', l);
      await B.evaluate(() => flush()); await A.close(); await B.close(); const C = await x.tab(); ok(await C.evaluate(() => S.ownOnly), 'the switch is still on after both are closed'); await C.evaluate(() => document.querySelector('#ownOnly').click()); await C.waitForTimeout(600); await C.close(); const D = await x.tab(); ok(await D.evaluate(() => !S.ownOnly), 'and can be switched off again'); await x.c.close(); },
    async () => { const x = await open(), p = await x.tab(); await p.evaluate(() => { S.chats.unshift({ id: 'c1', title: 'My zebrafish divorce', msgs: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello', meta: {} }], updated: Date.now() }); renderAll(); document.querySelector('[data-open="c1"]').click(); location.hash = '#ask=zebrafish'; });
      await p.evaluate(() => { setTimeout(() => { JSON.parse('zebrafish secret'); }, 0); Promise.reject(new Error('Unexpected token \'z\', "zebrafish s"... is not valid JSON')); }); await p.waitForTimeout(4600); const t = x.reports.join(''); ok(t.length > 50 && /steps/.test(t), 'an error is reported'); ok(!/zebrafish/i.test(t), 'without the title of a chat, a link or anything typed', (/.{60}zebrafish.{40}/i.exec(t) || [''])[0]); await x.c.close(); }];
  await Promise.all(jobs.map(j => j().catch(e => ok(false, 'stopped: ' + String(e && e.message).slice(0, 200)))));
  await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
