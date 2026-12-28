/* Who sees the owner's things, and who has limits. In a real browser, against KC's real server code (server/cloudflare/stand-in.mjs).
   What counts is what a person can see on the screen, not what the code calls "hidden": on 26 December 2026 the owner's line
   was marked as hidden and everybody saw it.
     BASE=http://localhost:8765/ node .github/owner-only-check.cjs [folder for pictures] */
const { spawn } = require('child_process'), path = require('path');
if (!process.env.VIEW) {
  const run = v => new Promise(f => { const p = spawn(process.execPath, ['--no-warnings', __filename, ...process.argv.slice(2)], { env: { ...process.env, VIEW: v }, stdio: ['ignore', 'pipe', 'inherit'] }); let t = ''; p.stdout.on('data', d => { t += d; }); p.on('close', c => f([c, t])); });
  Promise.all(['phone', 'computer'].map(run)).then(r => { for (const [, t] of r) process.stdout.write(t.split('\n').filter(l => !l.startsWith('{"at"')).join('\n')); process.exit(r.some(x => x[0]) ? 1 : 0); }); return;
}
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', OUT = process.argv[2], v = process.env.VIEW, phone = v === 'phone';
let bad = 0, n = 0; const ok = (c, t, more) => { n++; if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + v + ': ' + t + (c || more === undefined ? '' : ': ' + JSON.stringify(more).slice(0, 500))); };
(async () => {
  const { town } = await import(path.join(__dirname, '../server/cloudflare/stand-in.mjs')), T = await town(new URL(BASE).origin), b = await chromium.launch(), day = new Date().toISOString().slice(0, 10); let ip = 0, sent = [];
  const c = async body => (await T.raw(new Request('https://kc.test/', { method: 'POST', headers: { Origin: new URL(BASE).origin, 'CF-Connecting-IP': '10.8.0.' + (++ip) }, body: JSON.stringify(body) }))).json();
  await T.live(); const ann = await c({ action: 'signup', email: 'nora@example.com', password: 'Blue-river-77', name: 'Nora' });
  const OWNER = { session: T.owner.session, email: 'owner@example.com', name: 'The Owner', owner: true }, NORA = { session: ann.session, email: 'nora@example.com', name: 'Nora', owner: false };
  /* one phone or computer of one person. used: what they already did today. days: how long ago they first opened KC */
  const open = async (who, o = {}) => {
    const x = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: OUT ? 2 : 1, serviceWorkers: 'block', locale: 'en-US', colorScheme: 'dark' }), p = await x.newPage(); p.setDefaultTimeout(9000); p.errs = [];
    p.on('pageerror', e => { if (!/sandboxed/.test(e.message)) p.errs.push(e.message); });
    await x.route(/^https:\/\/kc-accounts/, async r => { const q = r.request(), body = q.postData(), at = '/' + q.url().split('/').slice(3).join('/'); try { sent.push([at, JSON.parse(body || '{}')]); } catch (_) { /* a file */ }
      if (at === '/ai') return r.fulfill({ status: 200, contentType: 'text/event-stream', body: 'data: {"choices":[{"delta":{"content":"Hello from KC."}}]}\n\ndata: [DONE]\n\n' });
      const a = await T.raw(new Request('https://kc.test' + at, { method: q.method(), headers: { Origin: new URL(BASE).origin, 'CF-Connecting-IP': '10.9.0.' + (++ip % 250), 'CF-IPCountry': 'HU' }, body: q.method() === 'POST' ? body : undefined })); await r.fulfill({ status: a.status, headers: Object.fromEntries(a.headers), body: Buffer.from(await a.arrayBuffer()) }); });
    await p.addInitScript(([a, d]) => { try { localStorage.setItem('kc-welcomed', '1'); localStorage.setItem('kc-consent', '1'); if (!localStorage.getItem('kc-plans-v1') && d) localStorage.setItem('kc-plans-v1', d); if (a && !sessionStorage.getItem('was')) { sessionStorage.setItem('was', '1'); localStorage.setItem('kc-account-v1', a); } } catch (_) { /* a frame without storage */ } }, [who && JSON.stringify({ ping: Date.now(), ...who, ...o.me }), o.plan && JSON.stringify(o.plan)]);
    await p.goto(BASE); await p.waitForFunction(() => window.kcAccount && window.kcPlan && document.readyState === 'complete'); if (!who) await p.locator('#gSkip').click(); await p.waitForTimeout(700); return p; };
  const pic = async (p, name) => { if (OUT) { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${v}-${name}.png` }); } };
  /* the menu is open when a finger can touch its account line */
  const touch = p => p.evaluate(() => { const e = document.querySelector('#side .kc-me'), r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!x && e.contains(x); });
  const menu = async p => { if (!await touch(p)) await p.locator('#menu').click(); for (let i = 0; i < 30 && !await touch(p); i++) await p.waitForTimeout(100); await p.waitForTimeout(300); ok(await touch(p), 'the menu is open'); };
  /* every word a person can really see now */
  const seen = p => p.evaluate(() => { const L = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || !e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) continue; L.push(t.data.trim()); } return L.join(' | '); });
  const ghosts = p => p.evaluate(() => [...document.querySelectorAll('[hidden]')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id || e.className || e.tagName));
  const line = p => p.evaluate(() => { const e = document.querySelector('#ownerNav'); if (!e) return 'none'; const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return x && e.contains(x) ? 'seen' : 'there'; });
  const OLD = { trialStart: Date.now() - 40 * 864e5, trialLen: 3, used: { d: day, chat: 25, file: 3, image: 3 } }; /* the trial is long over and today's free messages are gone */
  const KEYS = await (async () => { const p = await open(NORA); const k = await p.evaluate(() => Object.keys(localStorage)); await p.context().close(); return k; })(), PLAN = KEYS.find(k => /plan|pro/i.test(k));

  /* ---------- a stranger ---------- */
  let p = await open(null); await menu(p); await pic(p, 'stranger-menu'); let t = await seen(p);
  ok(await line(p) === 'none', 'signed out: there is no owner line in the menu', await line(p)); ok(!/owner/i.test(t) && /Sign in/.test(t), 'and the word owner is nowhere on the screen', (/.{40}owner.{40}/i.exec(t) || [t.slice(0, 200)])[0]); ok(!(await ghosts(p)).length, 'nothing that is marked as hidden can be seen', await ghosts(p));
  await p.evaluate(() => kcPlan.open()); await p.waitForTimeout(500); t = await seen(p); ok(!/owner|no limits for you/i.test(t) && /Upgrade for|Pro/.test(t), 'Plans is the customer\'s page', t.slice(0, 200)); await p.context().close();

  /* ---------- a customer ---------- */
  p = await open(NORA); await menu(p); ok(await line(p) === 'none' && !/owner/i.test(await seen(p)), 'a customer: no owner line either'); await p.evaluate(() => kcAccount.open()); await p.waitForTimeout(600); t = await seen(p); ok(!/owner/i.test(t) && await p.locator('#ownerRow').count() === 0 && /nora@example\.com/.test(t), 'and nothing of it in their account', t.slice(0, 300)); ok(!(await ghosts(p)).length, 'a customer sees nothing that is marked as hidden', await ghosts(p));
  ok(await p.evaluate(() => { kcPlan.use('chat', 0); return kcPlan.limitLeft('chat') === Infinity || kcPlan.limitLeft('chat') <= 25; }), 'a customer still has a plan'); await p.context().close();
  /* somebody who writes "owner" into their own phone */
  p = await open(NORA, { me: { owner: true, ping: 0 } }); await p.waitForFunction(() => !document.querySelector('#ownerNav')); ok(await p.evaluate(() => !kcAccount.boss()), 'somebody who calls themselves the owner is corrected by the server'); await p.context().close();

  /* ---------- the owner, with a long finished trial and all free messages used ---------- */
  p = await open(OWNER, { plan: null }); if (PLAN) { await p.evaluate(([k, o]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) || '{}'), lic: '', pro: false, ...o })), [PLAN, OLD]); await p.reload(); await p.waitForFunction(() => window.kcAccount && window.kcPlan && document.readyState === 'complete'); await p.waitForTimeout(700); }
  ok(!!PLAN, 'the test knows where the plan is kept', KEYS); ok(await p.evaluate(() => kcPlan.usedToday('chat') === 25), 'the owner\'s phone says 25 of 25 messages are used', await p.evaluate(() => kcPlan.usedToday('chat')));
  await menu(p); await pic(p, 'owner-menu'); ok(await line(p) === 'seen', 'the owner sees the owner panel in the menu', await line(p));
  ok(await p.evaluate(() => ['chat', 'file', 'image'].every(k => kcPlan.limitLeft(k) === Infinity && kcPlan.useOrWall(k, 5)) && kcPlan.pro() && !kcPlan.inTrial() && !kcPlan.trialExpired() && kcPlan.need('studio')), 'messages, files, pictures and jobs: no limit, no trial');
  if (phone) await p.evaluate(() => { try { closeSide(); } catch (_) { /* a computer */ } }); await p.waitForTimeout(400); await p.fill('#input', 'Hello'); await p.locator('#sendBtn').click(); await p.waitForFunction(() => /Hello from KC\./.test(document.querySelector('#thread').innerText)); t = await seen(p); ok(!/messages left|used up|Upgrade/i.test(t), 'the owner writes on, and no number of messages left is shown', t.slice(0, 300));
  await p.waitForTimeout(3200); ok(!/trial/i.test(await seen(p)), 'no word about a trial'); 
  await p.evaluate(() => kcPlan.open()); await p.waitForTimeout(600); await pic(p, 'owner-plans'); t = await seen(p); ok(/No limits for you/.test(t) && /10,000 free units/.test(t) && !/Upgrade for|days left|Used today|Have a code/.test(t), 'Plans says there are no limits and sells nothing', t.slice(0, 600));
  await p.locator('[data-act=ownprices]').click(); await p.waitForSelector('#kcPanel.show [data-form=limits]'); ok(true, 'one tap to the limits of the customers'); await p.keyboard.press('Escape').catch(() => {}); await p.evaluate(() => document.querySelector('#kcPanel')?.classList.remove('show'));
  { await p.evaluate(() => kcModelsLoad().then(m => m.open())); await p.waitForSelector('#kcModels.show'); await p.waitForTimeout(500); await pic(p, 'owner-models'); t = await seen(p); ok(/No daily limit for you/.test(t) && !/Up to 30 answers/.test(t), 'KC 1 Max has none for the owner', t.slice(0, 400)); await p.evaluate(() => document.querySelector('#kcModels').classList.remove('show')); }
  /* the owner's sign-in goes along when a page is read, so the server counts none; nobody else's does */
  ok(await p.evaluate(() => typeof kcAccount.pass() === 'string'), 'the owner\'s pages are not counted'); ok(!p.errs.length, 'no errors', p.errs);

  /* ---------- signing out ---------- */
  await p.evaluate(() => kcAccount.open()); await p.waitForTimeout(500); await pic(p, 'owner-account'); ok(/Your plan: no limits/.test(await seen(p)), 'the account page says it too'); await p.locator('#kcAccount [data-a=out]').click(); await p.waitForSelector('#gSkip'); await p.locator('#gSkip').click(); await p.waitForTimeout(500); await menu(p); t = await seen(p);
  ok(await line(p) === 'none' && !/owner/i.test(t) && await p.locator('#kcPanel').count() === 0, 'signed out: the line and the panel are gone', [await line(p), (/.{40}owner.{40}/i.exec(t) || [''])[0]]);
  ok(await p.evaluate(() => kcPlan.limitLeft('chat') === 0 && !kcPlan.pro() && !kcPlan.useOrWall('chat') && kcAccount.pass() === undefined), 'and whoever uses the phone now has the normal limits'); await p.context().close();
  /* the sign-in was ended on another device */
  p = await open(OWNER); ok(await line(p) !== 'none', 'the owner is in again'); T.db.prepare("INSERT INTO account_sec(user_id,sessions_from) VALUES((SELECT id FROM users WHERE email='owner@example.com'),?) ON CONFLICT(user_id) DO UPDATE SET sessions_from=excluded.sessions_from").run(Date.now() + 1e7);
  await p.evaluate(() => kcAccount.owner('people')); await p.waitForFunction(() => !document.querySelector('#ownerNav')); ok(await p.locator('#kcPanel').count() === 0, 'a sign-in that was ended elsewhere: the line and the panel go away by themselves');
  await b.close(); console.log((bad ? bad + ' of ' + n + ' failed' : 'ALL ' + n + ' PASS') + ' (' + v + ')'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + v + ': ' + e.stack); process.exit(1); });
