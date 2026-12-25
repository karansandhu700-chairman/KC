/* The sign-in screen with the real server code behind it (in memory) and a phone lock made by the browser: fingerprint sign-up and
   sign-in, GitHub there and back, the owner switching GitHub and Google on, and pictures of every step (SHOT=folder).
   Run: python3 -m http.server 8765 --bind 127.0.0.1 &  NODE_PATH=$(npm root -g) node .github/login-check.cjs */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { DatabaseSync } = require('node:sqlite');
const BASE = process.env.BASE || 'http://localhost:8765/', ORIGIN = new URL(BASE).origin, SHOT = process.env.SHOT || ''; let fails = 0;
const ok = (c, l, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); };
(async () => {
  const W = (await import('file://' + path.resolve('server/cloudflare/worker.js'))).default, db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync('server/cloudflare/schema.sql', 'utf8'));
  const stmt = sql => ({ _a: [], bind(...a) { this._a = a; return this; }, first() { return db.prepare(sql).get(...this._a) || null; }, run() { return { success: true, results: db.prepare(sql).all(...this._a) }; }, all() { return { results: db.prepare(sql).all(...this._a) }; } });
  const env = { DB: { prepare: stmt, batch: async s => s.map(x => x.run()) }, SECRET: 's', OWNER_EMAIL: 'owner@example.com', OWNER_SIGNUP: 'on', ORIGINS: ORIGIN }, KC = 'https://kc-accounts.kc-84c38e03.workers.dev'; let made = null;
  const real = globalThis.fetch; globalThis.fetch = async (u, o = {}) => { u = String(u); const J = j => new Response(JSON.stringify(j), { status: 200 }); if (u.includes('/app-manifests/')) return J({ client_id: 'Iv1.x', client_secret: 'sec', html_url: '' }); if (u.endsWith('/access_token')) return J({ access_token: 't' }); if (u.endsWith('/user/emails')) return J([{ email: 'dee@example.com', primary: true, verified: true }]); if (u.endsWith('/user')) return J({ login: 'dee', name: 'Dee Example' }); return real(u, o); };
  const b = await chromium.launch(); let ip = 1;
  /* a page that moves on: the browser's own redirects would leave this test and go to the real internet */
  const hop = (r, to) => r.fulfill({ status: 200, contentType: 'text/html', body: '<script>location.replace(' + JSON.stringify(to) + ')<\/script>' });
  const open = async (v, lock = true, init) => { const c = await b.newContext({ ...v, bypassCSP: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.setDefaultTimeout(9000);
    await c.route(u => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), async r => { const q = r.request(), u = q.url();
      if (u.startsWith(KC)) { const res = await W.fetch(new Request(u, { method: q.method(), headers: { ...q.headers(), 'CF-Connecting-IP': '1.1.1.' + (ip++ % 250) }, body: q.method() === 'POST' ? q.postData() : undefined }), env); if (res.status === 302) return hop(r, res.headers.get('Location')); return r.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) }); }
      if (u.startsWith('https://github.com/settings/apps/new')) { made = { m: JSON.parse(new URLSearchParams(q.postData()).get('manifest')), state: new URL(u).searchParams.get('state') }; return hop(r, made.m.redirect_url + '?code=goodcode123&state=' + encodeURIComponent(made.state)); }
      if (u.startsWith('https://github.com/login/oauth/authorize')) { const s = new URL(u).searchParams; return hop(r, s.get('redirect_uri') + '?code=usercode&state=' + encodeURIComponent(s.get('state'))); }
      return r.abort(); });
    if (init) await p.addInitScript(init);
    if (lock) { const d = await c.newCDPSession(p); await d.send('WebAuthn.enable'); p.lock = await d.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } }); p.cdp = d; }
    await p.goto(BASE); await p.waitForSelector('#gSkip'); await p.waitForTimeout(700); return p; };
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SHOT ? 2 : 1 }, pc = { viewport: { width: 1366, height: 820 } };
  const shot = (p, n) => SHOT ? p.screenshot({ path: SHOT + '/' + n + '.png' }) : 0, who = p => p.evaluate(() => JSON.parse(localStorage.getItem('kc-account-v1') || 'null'));
  const seen = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, s);

  let p = await open(phone); await shot(p, '1-signup');
  ok(await seen(p, '#gNoPw') && !await seen(p, '#gOr') && !await seen(p, '#gGit'), 'sign-up: the fingerprint choice is there, no dead GitHub button, no lonely "or"');
  await p.click('#gNoPw'); ok(!await seen(p, '#gPw'), 'chosen: the password box is gone'); await shot(p, '2-signup-finger');
  await p.fill('#gEmail', 'ann@example.com'); await p.click('#gGo'); await p.waitForSelector('#gRecCode', { state: 'visible' }); await shot(p, '3-code');
  ok(await p.evaluate(() => /[A-Z0-9]{4}/.test(document.querySelector('#gRecCode').textContent)), 'account made with a finger only; the recovery code is shown'); await p.click('#gRecOk'); await p.waitForTimeout(300);
  ok((await who(p)).email === 'ann@example.com', 'signed in');
  await p.evaluate(() => kcAccount.open()); await p.waitForSelector('.kc-key'); await p.waitForTimeout(400); await shot(p, '4-account'); ok(await p.evaluate(() => document.querySelectorAll('.kc-key').length) === 1, 'the account shows this device');
  await p.click('[data-a=out]'); await p.waitForSelector('#gFinger', { state: 'attached' }); await p.evaluate(() => { document.querySelector('#gSwap').click(); }); await p.waitForTimeout(200); ok(await seen(p, '#gFinger') && await seen(p, '#gOr'), 'signing in: the fingerprint button is there'); await shot(p, '5-login');
  await p.click('#gFinger'); await p.waitForFunction(() => !document.querySelector('#kcGate')); ok((await who(p)).email === 'ann@example.com', 'one press and Ann is in, no email or password typed');
  await p.evaluate(() => kcAccount.open()); await p.waitForSelector('.kc-key button'); await p.click('.kc-key button'); await p.waitForTimeout(600); ok(await p.evaluate(() => document.querySelectorAll('.kc-key').length) === 0, 'removed from the account');
  await p.click('[data-a=out]'); await p.waitForTimeout(200); await p.click('#gSwap'); await p.click('#gFinger'); await p.waitForFunction(() => document.querySelector('#gErr').textContent); ok(/isn't linked/.test(await p.textContent('#gErr')), 'after that the finger opens nothing, with a clear message'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();

  p = await open(phone); await p.cdp.send('WebAuthn.setUserVerified', { authenticatorId: p.lock.authenticatorId, isUserVerified: false }); await p.click('#gNoPw'); await p.fill('#gEmail', 'cy@example.com'); await p.click('#gGo'); await p.waitForFunction(() => document.querySelector('#gErr').textContent, null, { timeout: 95000 });
  ok(!db.prepare("SELECT 1 FROM users WHERE email='cy@example.com'").get(), 'wrong finger: no half-made account is left behind'); await p.context().close();

  p = await open(phone, false); ok(!await seen(p, '#gNoPw') && await seen(p, '#gPw'), 'a phone without a lock: only the password, no dead button'); await p.context().close();

  p = await open(pc); await p.fill('#gEmail', 'owner@example.com'); await p.fill('#gPw', 'long owner pass 77'); await p.click('#gGo'); await p.click('#gRecOk'); await p.waitForTimeout(200); await p.evaluate(() => kcAccount.logins()); await p.waitForSelector('[data-git]'); await p.waitForTimeout(300); await shot(p, '6-owner');
  await p.fill('#kcGid', 'wrong'); await p.click('[data-goo]'); await p.waitForTimeout(400); ok(/client ID/.test(await p.textContent('#toast')), 'a wrong Google ID is refused with a reason');
  await p.click('[data-git]'); await p.waitForFunction(() => document.querySelector('[data-off]'), null, { timeout: 15000 }); await p.waitForTimeout(300); await shot(p, '7-owner-on');
  ok(made && made.m.default_permissions.emails === 'read' && Object.keys(made.m.default_permissions).length === 1 && made.m.hook_attributes.active === false, 'KC asks GitHub for the email only', made); ok(!/kcmade/.test(p.url()), 'the address bar is clean again');
  await p.fill('#kcGid', '123456789012-abcdef.apps.googleusercontent.com'); await p.click('[data-goo]'); await p.waitForTimeout(400); ok((await (await W.fetch(new Request(KC + '/'), env)).json()).logins.google.startsWith('1234'), 'the Google ID is saved'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();

  p = await open(phone); await p.waitForSelector('#gGit', { state: 'visible' }); ok(await seen(p, '#gOr'), 'everyone now sees the GitHub button'); await shot(p, '8-signup-github'); await p.click('#gSwap'); await p.waitForTimeout(200); await shot(p, '9-login-both');
  await p.click('#gGit'); await p.waitForFunction(() => localStorage.getItem('kc-account-v1'), null, { timeout: 15000 }); ok((await who(p)).email === 'dee@example.com' && !/kcin/.test(p.url()), 'GitHub there and back: Dee is signed in'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();
  p = await open(phone, true); await p.goto('about:blank'); await p.goto(BASE + '#kcin=no'); await p.waitForFunction(() => document.querySelector('#gErr')?.textContent); ok(/cancelled/.test(await p.textContent('#gErr')), 'pressed Cancel at GitHub: KC says so'); await p.context().close();
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})();
