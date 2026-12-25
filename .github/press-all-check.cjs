/* Presses everything a customer can press, on a phone and on a computer, without an account.
   It walks through the app by itself: every visible button, link, switch and choice is pressed once, and every screen that
   opens is walked too. It reports script errors, controls that do nothing, words like "undefined", and screens that slide sideways.
   Run: python3 -m http.server 8765 --bind 127.0.0.1 &  NODE_PATH=$(npm root -g) VIEW=phone|desktop node .github/press-all-check.cjs
   PART=1/3 takes a third of the screens; SCENE=home,settings only those; TIME=seconds to spend; LIST=1 prints everything pressed. */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', VIEW = process.env.VIEW || 'phone', WORKERS = +(process.env.WORKERS || 4), TIME = +(process.env.TIME || 50) * 1000, t0 = Date.now();
const phone = VIEW === 'phone', view = phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 820 } };
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
const ANSWER = 'This is a test answer with **bold words**.\n\n1. One\n2. Two\n\n```js\nconsole.log(1)\n```\n';
/* Where the walk starts: screens a customer reaches, each opened the same way every time. SCENE=name,name presses only those. */
const SCENES = {
  home: () => {}, menu: () => document.querySelector('#menu').click(), search: () => { document.querySelector('#menu').click(); document.querySelector('#searchToggle').click(); },
  answer: () => { S.chats.unshift({ id: 'c1', title: 'Test chat', updated: Date.now(), msgs: [{ role: 'user', content: 'Hello, compare two phones', att: [], t: Date.now() - 9e4 }, { role: 'assistant', content: 'Here you are.\n\n| Phone | Price |\n|---|---|\n| A | 100 |\n| B | 200 |\n\n```js\nconsole.log(1)\n```\n', model: 'KC', t: Date.now() - 8e4 }] }); S.cur = 'c1'; save(); renderAll(); },
  webpage: () => { S.chats.unshift({ id: 'c2', title: 'A page', updated: Date.now(), msgs: [{ role: 'user', content: 'make a web page', att: [], t: 1 }, { role: 'assistant', content: 'Done.\n\n```html\n<!doctype html><title>Demo</title><h1>Hello</h1><p>Text</p>\n```\n', model: 'KC', t: 2 }] }); S.cur = 'c2'; save(); renderAll(); },
  file: async () => { document.querySelector('#input').value = 'Make a PDF invoice for web design, 2 hours at 50 euros'; await send(); },
  logo: async () => { document.querySelector('#input').value = 'Design a logo for Blue Harbor Dental'; await send(); document.querySelector('.klg-t').click(); },
  attach: () => document.querySelector('#attachBtn').click(), model: () => document.querySelector('#routeBtn').click(), settings: () => document.querySelector('#openSettings').click(), models: () => { renderRouting(); openSheet('#routing'); },
  code: () => openAgent(), codework: async () => { openAgent(); document.querySelector('#aHIn').value = 'Build a website for my bakery "Sample Bakes" with a menu, prices and a contact page'; document.querySelector('#aHGo').click(); for (let i = 0; i < 80 && (Object.keys(BUSY).length || !A().files['index.html']); i++) await new Promise(r => setTimeout(r, 50)); },
  codefiles: async () => { await SC.codework(); aTab('files'); }, codemore: async () => { await SC.codework(); document.querySelector('#aMoreBtn').click(); }, preview: async () => { await SC.codework(); kcBrowser.open(A()); },
  plans: () => kcPlan.open(), account: () => kcAccount.open(), agents: () => KCAgents.open(), apps: () => kcApps.open(), projects: () => kcProjects.open(), tasks: () => kcTasks.open(), resume: () => kcResume.open(), setup: () => kcSetup.open(), command: () => kcCommandMenu.open(), create: async () => { for (let i = 0; i < 40 && !document.querySelector('#kcCreateHub'); i++) await new Promise(r => setTimeout(r, 50)); KeyChatCreate.open(); }
};
/* runs in the page */
const HELP = () => {
  window.__press = {
    vis(e) { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 1 || r.right < 1 || r.left > innerWidth - 1 || r.top > innerHeight - 1) return false; const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < .05 || c.pointerEvents === 'none') return false; const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2)), h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h) || h.contains(e) && h.closest('label') === e.closest('label') && !!e.closest('label')); },
    sig(e) { const a = [...e.attributes].filter(a => /^data-/.test(a.name) && !/^data-(kc-hit|aid|id|cid|chat|chatmenu|i|o)$/.test(a.name)).map(a => a.name + '=' + a.value.slice(0, 24)).join(','), t = (e.getAttribute('aria-label') || e.innerText || e.title || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 40), box = e.closest('[id]'); return [e.tagName.toLowerCase(), e.id || (e.className && typeof e.className === 'string' ? (x => x ? '.' + x : '')(e.className.trim().split(/\s+/).filter(x => !/^(on|sel|active|open|kc-hit.*)$/.test(x))[0]) : ''), a, t, e.id ? '' : '#' + (box ? box.id : '')].join('|'); },
    all() { return [...document.querySelectorAll('button,a[href],summary,select,input[type=checkbox],input[type=radio],[role=button],[role=tab],[role=menuitem],[role=switch],[onclick]')].filter(e => !e.disabled && e.getAttribute('aria-disabled') !== 'true'); },
    async list() { const out = [], seen = new Set(); for (const e of this.all()) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; const s = this.sig(e); if (seen.has(s)) continue; if (!this.vis(e)) { e.scrollIntoView({ block: 'center', inline: 'center' }); if (!this.vis(e)) continue; } seen.add(s); out.push(s); } return out; },
    find(s) { for (const e of this.all()) if (this.sig(e) === s && (this.vis(e) || (e.scrollIntoView({ block: 'center', inline: 'center' }), this.vis(e)))) return e; return null; },
    look() { const f = document.activeElement; return [document.body.innerHTML.length, [...document.body.innerText].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7), document.documentElement.className, document.body.className, location.href, f && f.id, scrollY, [...document.querySelectorAll('input,textarea,select')].map(x => /checkbox|radio/.test(x.type) ? +x.checked : x.value).join('~'), [...document.querySelectorAll('[class]')].map(x => x.className && x.className.length || 0).reduce((a, b) => (a * 31 + b) | 0, 7), [...document.querySelectorAll('[style]')].map(x => x.getAttribute('style')).join('').length].join('§'); },
    odd() { const t = document.body.innerText; return (t.match(/\bundefined\b|\[object \w+\]|\bNaN\b|\bnull\b(?= )/g) || []).slice(0, 3); },
    wide() { return document.documentElement.scrollWidth > innerWidth + 2; } };
};
(async () => {
  const files = new Map(), b = await chromium.launch(), found = new Map(), todo = [], bad = [], gone = [], scenes = (process.env.SCENE ? process.env.SCENE.split(',') : Object.keys(SCENES)).filter((x, i) => i % parts === part - 1); let skipped = 0, pressed = 0, screens = 0, busy = 1; /* 1: the first look at the app is still going on */
  const note = (kind, path, d) => { const k = kind + '§' + path.slice(-1)[0]; if (!bad.some(x => x.k === k)) bad.push({ k, kind, path, d }); };
  const EACH = +(process.env.EACH || 3), kinds = new Map(); /* long lists of the same thing (chats, templates, languages): the first few. EACH=999 presses every one */
  const kind = s => { const a = s.split('|'); return [a[0], a[1], a[2].replace(/=[^,]*/g, ''), a[1][0] === '.' || !a[1] ? a[4] : ''].join('|'); };
  const add = (sigs, path) => { for (const s of sigs) if (!found.has(s) && !path.includes(s)) { const k = kind(s), n = (kinds.get(k) || 0) + 1; kinds.set(k, n); if (n > EACH && !/^\w+\|[^.|]/.test(s)) { found.set(s, null); skipped++; continue; } found.set(s, path); todo.push({ s, path }); } };
  /* not there: a slow computer gets a second look at the end, before it counts as gone */
  const later = j => { if (j.again) gone.push([...j.path, j.s]); else todo.push({ ...j, again: 1 }); };
  const worker = async (w) => {
    const c = await b.newContext({ ...view, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); p.setDefaultTimeout(3000); let errs = [], extra = 0, at = null;
    p.on('pageerror', e => errs.push(e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).map(x => x.replace(/.*\/([^/]+:\d+):\d+\)?$/, '$1')).join(' < '))); p.on('dialog', d => { extra++; d.type() === 'prompt' ? d.accept(d.defaultValue() || 'Test') : d.accept(); }); p.on('download', () => extra++); p.on('filechooser', () => extra++); c.on('page', x => { if (x !== p) { extra++; x.close().catch(() => {}); } }); p.on('request', () => extra++);
    await c.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => { const u = r.request().url(); if (/\/ai$|chat\/completions/.test(u)) return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/event-stream' }, body: ANSWER.match(/[\s\S]{1,30}/g).map(x => 'data: ' + JSON.stringify({ choices: [{ delta: { content: x } }] })).join('\n\n') + '\n\ndata: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n' }); if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }); return r.abort(); });
    await c.route(u => /^(127\.0\.0\.1|localhost)$/.test(u.hostname), async r => { const u = r.request().url().split('#')[0]; let h = files.get(u); if (!h) { h = r.fetch().then(async x => ({ status: x.status(), headers: x.headers(), body: await x.body() })).catch(() => null); files.set(u, h); } h = await h; h ? r.fulfill(h).catch(() => {}) : r.abort().catch(() => {}); });
    await p.addInitScript(HELP); await p.addInitScript(`window.SC={${Object.entries(SCENES).map(([k, f]) => JSON.stringify(k) + ':' + f).join(',')}};`);
    /* every start is a first visit: storage is emptied before the app's own scripts run */
    await p.addInitScript(() => { try { if (top === window) localStorage.clear(); } catch (e) {} });
    const home = async () => { at = null; await p.goto(BASE, { waitUntil: 'commit' }); await p.waitForFunction(() => typeof send === 'function' && window.__press && window.kcI18n && document.readyState !== 'loading' && document.querySelector('#gSkip'), null, { polling: 30 }).catch(() => {}); await p.evaluate(() => { const x = document.querySelector('#gSkip'); if (x) x.click(); }); await p.waitForTimeout(160); };
    const press = s => p.evaluate(s => { const e = __press.find(s); if (!e) return false; /* pressing what is already chosen changes nothing, and that is right */ window.__chosen = /(^|\s)(on|sel|active)(\s|$)/.test(String(e.className)) || (e.type === 'radio' && e.checked) || (/(^|\s)cp(\s|$)/.test(String(e.className)) && e.textContent === 'Copied') || ['aria-selected', 'aria-pressed', 'aria-checked', 'aria-current'].some(x => /^(true|page)$/.test(e.getAttribute(x))); if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % Math.max(1, e.options.length); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click(); return true; }, s);
    const go = async path => { await home().catch(() => p.waitForTimeout(400).then(home)); for (const s of path) { if (s[0] === '@') { await p.evaluate(k => SC[k](), s.slice(1)); await p.waitForTimeout(420); continue; } await p.waitForFunction(s => !!__press.find(s), s, { timeout: 2600, polling: 70 }).catch(() => {}); if (!await press(s)) return false; await p.waitForTimeout(90); } await p.waitForTimeout(110); at = path.join('¦'); return true; };
    if (w === 0) busy--; let sc; while ((sc = scenes.shift())) { busy++; try { await go(['@' + sc]); if (errs.length) note('error', ['@' + sc], errs[0]); add(await p.evaluate(() => __press.list()), ['@' + sc]); screens++; } catch (e) { note('does not open', ['@' + sc], String(e.message).split('\n')[0]); } busy--; }
    while (Date.now() - t0 < TIME) {
      const near = todo.findIndex(x => x.path.join('¦') === at), j = near >= 0 ? todo.splice(near, 1)[0] : todo.shift(); if (!j) { if (!busy) break; await new Promise(r => setTimeout(r, 80)); continue; } busy++;
      try {
        const here = at === j.path.join('¦') && await p.waitForFunction(s => !!__press.find(s), j.s, { timeout: 700, polling: 60 }).then(() => true, () => false);
        if (!here && !await go(j.path)) { later(j); at = null; busy--; continue; }
        errs = []; extra = 0; const before = await p.evaluate(() => { const f = document.activeElement; if (f && /INPUT|TEXTAREA/.test(f.tagName)) f.blur(); return __press.look(); }); if (!await press(j.s)) { await p.waitForFunction(s => !!__press.find(s), j.s, { timeout: 2500, polling: 70 }).catch(() => {}); if (!await go(j.path) || !await press(j.s)) { later(j); at = null; busy--; continue; } } pressed++;
        await p.waitForTimeout(240); let after = await p.evaluate(() => __press.look()).catch(() => 'left'); const path = [...j.path, j.s];
        if (after === before && !extra) { await p.waitForTimeout(500); after = await p.evaluate(() => __press.look()).catch(() => 'left'); }
        if (errs.length) note('error', path, errs[0]);
        const link = /^a\|/.test(j.s); if (after === before && !extra && !link && !await p.evaluate(() => window.__chosen).catch(() => false) && !/Couldn't download|previewReload/.test(j.s)) note('nothing happens', path);
        if (after === 'left' || !p.url().startsWith(BASE) || !await p.evaluate(() => !!window.__press && typeof send === 'function').catch(() => false)) { at = null; busy--; continue; }
        const st = await p.evaluate(() => ({ odd: __press.odd(), wide: __press.wide() })); if (st.odd.length) note('odd words', path, st.odd); if (st.wide) note('slides sideways', path);
        const now = await p.evaluate(() => __press.list()), fresh = now.filter(s => !found.has(s)); if (fresh.length && path.length < 3) { screens++; add(fresh, path); }
        at = after === before || now.includes(j.s) && !fresh.length ? j.path.join('¦') : fresh.length ? path.join('¦') : null; /* stay on this screen when it is still the same one, or walk on in the new one */
      } catch (e) { note('the test stopped here', [...j.path, j.s], String(e.message).split('\n')[0]); at = null; }
      busy--; }
    await c.close(); };
  await Promise.all([...Array(WORKERS).keys()].map(worker)); await b.close();
  if (process.env.LIST) for (const [s, pa] of found) if (pa) console.log('  ' + pa.length + ' ' + s);
  if (process.env.LIST) for (const g of gone) console.log('  not pressed: ' + g.join('  >  '));
  for (const x of bad) console.log('FAIL ' + x.kind + ': ' + x.path.map(s => s[0] === '@' ? s : s.split('|').filter(Boolean).slice(1).join(' ').slice(0, 70)).join('  >  ') + (x.d ? '   ' + JSON.stringify(x.d).slice(0, 260) : ''));
  console.log(`${VIEW}: ${pressed} controls pressed, ${found.size} found, ${skipped} more of the same kind, ${screens} screens, ${todo.length} left, ${gone.length} not there the second time, ${bad.length} problems, ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(bad.length || todo.length || gone.length > pressed / 5 ? 1 : 0);
})();
