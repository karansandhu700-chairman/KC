/* The sign-in screen with the real server code behind it (in memory) and a phone lock made by the browser: fingerprint sign-up and
   sign-in, GitHub there and back, the owner switching GitHub and Google on, and pictures of every step (SHOT=folder).
   Run: python3 -m http.server 8765 --bind 127.0.0.1 &  NODE_PATH=$(npm root -g) node .github/login-check.cjs */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { DatabaseSync } = require('node:sqlite');
const BASE = process.env.BASE || 'http://localhost:8765/', ORIGIN = new URL(BASE).origin, SHOT = process.env.SHOT || ''; let fails = 0;
const say = console.log; console.log = (...a) => { if (!String(a[0]).startsWith('{"at"')) say(...a); }; /* the server's request log is not news here */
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
  await p.evaluate(() => kcAccount.open()); await p.waitForSelector('#kcKeys .kc-key'); await p.waitForTimeout(400); await shot(p, '4-account'); ok(await p.evaluate(() => document.querySelectorAll('#kcKeys .kc-key').length) === 1, 'the account shows this device');
  await p.click('[data-a=out]'); await p.waitForSelector('#gFinger', { state: 'attached' }); await p.evaluate(() => { document.querySelector('#gSwap').click(); }); await p.waitForTimeout(200); ok(await seen(p, '#gFinger') && await seen(p, '#gOr'), 'signing in: the fingerprint button is there'); await shot(p, '5-login');
  await p.click('#gFinger'); await p.waitForFunction(() => !document.querySelector('#kcGate')); ok((await who(p)).email === 'ann@example.com', 'one press and Ann is in, no email or password typed');
  await p.evaluate(() => kcAccount.open()); await p.waitForSelector('#kcKeys .kc-key button'); await p.click('#kcKeys .kc-key button'); await p.waitForTimeout(600); ok(await p.evaluate(() => document.querySelectorAll('#kcKeys .kc-key').length) === 0, 'removed from the account');
  await p.click('[data-a=out]'); await p.waitForTimeout(200); await p.click('#gSwap'); await p.click('#gFinger'); await p.waitForFunction(() => document.querySelector('#gErr').textContent); ok(/isn't linked/.test(await p.textContent('#gErr')), 'after that the finger opens nothing, with a clear message'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();

  p = await open(phone); await p.cdp.send('WebAuthn.setUserVerified', { authenticatorId: p.lock.authenticatorId, isUserVerified: false }); await p.click('#gNoPw'); await p.fill('#gEmail', 'cy@example.com'); await p.click('#gGo'); await p.waitForFunction(() => document.querySelector('#gErr').textContent, null, { timeout: 95000 });
  ok(!db.prepare("SELECT 1 FROM users WHERE email='cy@example.com'").get(), 'wrong finger: no half-made account is left behind'); await p.context().close();

  p = await open(phone, false); ok(!await seen(p, '#gNoPw') && await seen(p, '#gPw'), 'a phone without a lock: only the password, no dead button'); await p.context().close();

  p = await open(pc); await p.fill('#gEmail', 'owner@example.com'); await p.fill('#gPw', 'long owner pass 77'); await p.click('#gGo'); await p.click('#gRecOk'); await p.waitForTimeout(200); await p.evaluate(() => kcAccount.owner('app/logins')); await p.waitForSelector('#kcPanel [data-do=gitOn]'); await p.waitForTimeout(300); await shot(p, '6-owner');
  await p.fill('#owG', 'wrong'); await p.click('#kcPanel [data-form=google] button'); await p.waitForTimeout(400); ok(/client ID/.test(await p.textContent('#toast')), 'a wrong Google ID is refused with a reason');
  await p.click('#kcPanel [data-do=gitOn]'); await p.waitForFunction(() => document.querySelector('#kcPanel [data-do=gitOff]'), null, { timeout: 15000 }); await p.waitForTimeout(300); await shot(p, '7-owner-on');
  ok(made && made.m.default_permissions.emails === 'read' && Object.keys(made.m.default_permissions).length === 1 && made.m.hook_attributes.active === false, 'KC asks GitHub for the email only', made); ok(!/kcmade/.test(p.url()), 'the address bar is clean again');
  await p.fill('#owG', '123456789012-abcdef.apps.googleusercontent.com'); await p.click('#kcPanel [data-form=google] button'); await p.waitForTimeout(400); ok((await (await W.fetch(new Request(KC + '/'), env)).json()).logins.google.startsWith('1234'), 'the Google ID is saved'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();

  p = await open(phone); await p.waitForSelector('#gGit', { state: 'visible' }); ok(await seen(p, '#gOr'), 'everyone now sees the GitHub button'); await shot(p, '8-signup-github'); await p.click('#gSwap'); await p.waitForTimeout(200); await shot(p, '9-login-both');
  await p.click('#gGit'); await p.waitForFunction(() => localStorage.getItem('kc-account-v1'), null, { timeout: 15000 }); ok((await who(p)).email === 'dee@example.com' && !/kcin/.test(p.url()), 'GitHub there and back: Dee is signed in'); ok(!p.errs.length, 'no script errors', p.errs); await p.context().close();
  p = await open(phone, true); await p.goto('about:blank'); await p.goto(BASE + '#kcin=no'); await p.waitForFunction(() => document.querySelector('#gErr')?.textContent); ok(/cancelled/.test(await p.textContent('#gErr')), 'pressed Cancel at GitHub: KC says so'); await p.context().close();
  /* two-step sign-in: an authenticator app (made here), then the password alone no longer opens the account */
  const codeOf = (key, shift = 0) => { const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', bits = [...key].map(c => abc.indexOf(c).toString(2).padStart(5, '0')).join(''), n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + shift));
    const h = require('crypto').createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map(x => parseInt(x, 2)))).update(n).digest(); return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, '0'); };
  for (const [name, v] of [['phone', phone], ['pc', pc]]) {
    p = await open(v, false); await p.fill('#gEmail', name + '2@example.com'); await p.fill('#gPw', 'two step pass 9'); await p.click('#gGo'); await p.click('#gRecOk'); await p.waitForTimeout(200);
    await p.evaluate(() => kcAccount.open()); await p.waitForSelector('#kcTwo .kc-two button'); await p.locator('#kcTwo .kc-two').scrollIntoViewIfNeeded(); await shot(p, '9-two-off-' + name); await p.click('#kcTwo .kc-two button'); await p.waitForSelector('.kc-qr svg');
    const key = (await p.textContent('.kc-qr code')).replace(/\s/g, ''), box = await p.evaluate(() => { const q = document.querySelector('.kc-qr svg').getBoundingClientRect(), s = document.querySelector('#kcAccount'); return { qr: Math.round(q.width), wide: s.scrollWidth - s.clientWidth }; });
    ok(/^[A-Z2-7]{32}$/.test(key) && box.qr >= 160 && box.wide <= 0, name + ': the picture to scan and the key are shown, nothing runs off the screen', box); ok(await seen(p, '[data-open]') === (name === 'phone'), name + ': "Open the app" is there only on a phone');
    /* what is really on the screen must be the code's own squares: the app's icon lines once painted over them */
    await p.waitForFunction(() => { const t = document.querySelector('#toast'); return !t || getComputedStyle(t).opacity === '0' || !t.getClientRects().length; });
    const png = (await p.locator('.kc-qr svg').screenshot()).toString('base64'), same = await p.evaluate(async png => { const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode(); const svg = document.querySelector('.kc-qr svg'), n = +svg.getAttribute('viewBox').split(' ')[2], c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const want = new Set([...svg.innerHTML.matchAll(/M(\d+) (\d+)h1v1/g)].map(m => m[1] + ' ' + m[2])); let bad = 0; for (let r = 2; r < n - 2; r++) for (let q = 2; q < n - 2; q++) { const d = x.getImageData(Math.floor((q + .5) * img.width / n), Math.floor((r + .5) * img.height / n), 1, 1).data[0]; if ((d < 128) !== want.has(q + ' ' + r)) bad++; } return { squares: want.size, bad }; }, png);
    ok(same.squares > 300 && same.bad === 0, name + ': every square of the picture is drawn as it should be', same);
    await p.locator('#kcTwo .kc-two form').scrollIntoViewIfNeeded(); await shot(p, '10-two-setup-' + name);
    await p.fill('#kcTwo .kc-two input', codeOf(key) === '000000' ? '111111' : '000000'); await p.click('#kcTwo .kc-two form button'); await p.waitForFunction(() => /wrong/i.test(document.querySelector('#toast').textContent)); ok(await seen(p, '.kc-qr svg'), name + ': a wrong code keeps the step open');
    const left = 30e3 - (Date.now() % 30e3); if (left < 6000) await p.waitForTimeout(left + 200); /* the code of 30 seconds ago is still good, the one of 60 seconds ago is not */
    await p.fill('#kcTwo .kc-two input', codeOf(key, -1)); await p.click('#kcTwo .kc-two form button'); await p.waitForSelector('#kcTwo .kc-two small.on'); await p.waitForTimeout(400); await shot(p, '11-two-on-' + name);
    await p.click('[data-a=out]'); await p.waitForTimeout(300); await p.click('#gSwap'); ok(!await seen(p, '#gTwo'), name + ': the code box is not there before it is needed'); await p.fill('#gEmail', name + '2@example.com'); await p.fill('#gPw', 'two step pass 9'); await p.click('#gGo');
    await p.waitForSelector('#gTwo', { state: 'visible' }); ok(!await who(p) && !(await p.textContent('#gErr')), name + ': the password alone does not sign in, KC asks for the code without scolding'); await p.waitForTimeout(300); await shot(p, '12-two-ask-' + name);
    await p.fill('#gTwo', '12'); await p.click('#gGo'); await p.waitForFunction(() => document.querySelector('#gErr').textContent); await p.fill('#gTwo', codeOf(key)); await p.click('#gGo'); await p.waitForFunction(() => !document.querySelector('#kcGate')); ok((await who(p)).email === name + '2@example.com', name + ': password and code: signed in');
    await p.evaluate(() => kcAccount.open()); await p.waitForSelector('#kcTwo .kc-two small.on'); await p.click('#kcTwo .kc-two button'); await p.fill('#kcTwo .kc-two input', codeOf(key, 1)); await p.click('#kcTwo .kc-two form button'); await p.waitForFunction(() => !document.querySelector('#kcTwo .kc-two small.on')); ok(true, name + ': a code turns it off again'); ok(!p.errs.length, name + ': no errors on the page', p.errs); await p.context().close();
  }
  /* the owner turns a part off, and the longer lists */
  const add = db.prepare("INSERT INTO app_errors(fp,message,first_at,last_at,status) VALUES(?,?,?,?,'open')"); for (let i = 0; i < 130; i++) add.run('t' + i, 'Sample problem ' + i, i, i + 1);
  p = await open(phone, false); await p.click('#gSwap'); await p.fill('#gEmail', 'owner@example.com'); await p.fill('#gPw', 'long owner pass 77'); await p.click('#gGo'); await p.waitForFunction(() => !document.querySelector('#kcGate')); await p.waitForTimeout(200);
  const own = async (to, sel) => { await p.evaluate(x => kcAccount.owner(x), to); await p.waitForSelector('#kcPanel ' + sel); };
  await own('app/parts', '[data-part=looks]'); await p.click('[data-part=looks]'); await p.waitForFunction(() => { const b = document.querySelector('[data-part=looks]'); return b.getAttribute('aria-checked') === 'false' && !b.disabled; }); await p.waitForTimeout(250); await shot(p, '13-parts');
  let r = await W.fetch(new Request(KC + '/look', { method: 'POST', body: '{}' }), env); ok(r.status === 503 && /switched off/.test((await r.json()).error), 'a part switched off by the owner is refused by the server');
  await p.click('[data-part=looks]'); await p.waitForFunction(() => { const b = document.querySelector('[data-part=looks]'); return b.getAttribute('aria-checked') === 'true' && !b.disabled; }); r = await W.fetch(new Request(KC + '/look', { method: 'POST', body: '{}' }), env); ok(r.status !== 503, 'and works again when switched on');
  await own('app/errors', '[data-do=moreErrs]'); const n1 = await p.evaluate(() => document.querySelectorAll('#owErrs > section').length); await p.click('#kcPanel [data-do=moreErrs]'); await p.waitForFunction(n => document.querySelectorAll('#owErrs > section').length > n, n1);
  ok(n1 === 100 && await p.evaluate(() => document.querySelectorAll('#owErrs > section').length) === 130 && !await p.$('#kcPanel [data-do=moreErrs]'), 'Errors: the first 100, then the rest with one press'); ok(!p.errs.length, 'owner: no errors on the page', p.errs); await p.context().close();
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})();
