/* A list shared with family (kc-day.js draws it). It is locked on this device before it is sent; the key is only in the link, after the #, which a browser
   never sends to a server. KC's server keeps the locked list and a proof of the key (worker.js: listShare, listGet, listPut, listStop) and can read neither.
     l.sh = {id, key, v, h, mine}   v: the change this device has seen last   h: how the list looked then, so a change of my own is found without watching every tap
   Two people at once: whoever saves second gets the newer list back, joins both and saves again. Without internet it waits. The key never goes along with a backup or the account. */
(function () {
  "use strict";
  if (window.kcLists || !window.kcMyDay) return;
  const D = kcMyDay._, T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]), say = t => { if (window.toast) toast(t); };
  const enc = new TextEncoder(), b64 = b => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }, un = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const can = () => !!(window.crypto && crypto.subtle && D.server()), hash = async t => crypto.subtle.digest("SHA-256", enc.encode(t)), proof = async s => b64(await hash("kc-list-proof:" + s.key)), lockKey = async s => crypto.subtle.importKey("raw", await hash("kc-list-key:" + s.key), "AES-GCM", false, ["encrypt", "decrypt"]);
  /* the list's id is part of the lock: a locked list cannot be passed off as another one */
  async function seal(s, o) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + "." + b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(s.id) }, await lockKey(s), enc.encode(JSON.stringify(o)))); }
  async function unseal(s, t) { const [iv, b] = String(t).split("."); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un(iv), additionalData: enc.encode(s.id) }, await lockKey(s), un(b)))); }
  const plain = l => ({ id: "list0", n: l.n, nu: l.nu, k: l.k, items: l.items, u: l.u, gone: l.gone }), look = l => { const t = JSON.stringify([l.n, l.k, l.items.map(x => [x.id, x.t, !!x.x, x.u]).sort((a, b) => a[0] < b[0] ? -1 : 1)]); let h = 5381; for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i); return (h >>> 0).toString(36) + t.length.toString(36); };
  const shared = () => D.L().list.filter(l => l.sh), link = l => new URL("./", location.href.split(/[?#]/)[0]).href + "#list=" + l.sh.id + "." + l.sh.key;
  const over = l => { delete l.sh; D.keep(); D.fill(); say(T("This list is no longer shared. You keep your copy.")); };

  const busy = new Set(); let timer = 0;
  async function sync1(l) {
    if (!l.sh || busy.has(l.sh.id)) return; const s = l.sh; busy.add(s.id);
    try {
      const me = { id: s.id, proof: await proof(s) }; let r = await D.tell("listGet", { ...me, v: s.v }), any = false;
      for (let i = 0; i < 6; i++) {
        if (l.sh !== s) return; if (r.gone) return over(l);
        if (r.body) { const x = D.listOf(await unseal(s, r.body)), was = look(l); if (x) { D.merge(l, x); s.h = look(x); any = any || was !== look(l); } } s.v = r.v; D.keep();
        const mine = look(l); if (mine === s.h) break; r = await D.tell("listPut", { ...me, v: s.v, body: await seal(s, plain(l)) }); if (!r.late && !r.gone) { s.v = r.v; s.h = mine; D.keep(); if (look(l) === mine) break; r = { v: s.v }; }
      }
      if (any) { D.fill(); D.again(); }
    } catch (e) { if (/too long/.test(e.message)) say(T("This list is too long to share.")); /* else no internet: tried again soon */ } finally { busy.delete(s.id); }
  }
  /* lists that were deleted by the person who shared them: the link stops too, once Undo is over */
  const STOP = "kc-list-stop", stops = () => { try { return JSON.parse(localStorage.getItem(STOP) || "[]"); } catch (_) { return []; } }, setStops = a => { try { a.length ? localStorage.setItem(STOP, JSON.stringify(a.slice(-50))) : localStorage.removeItem(STOP); } catch (_) { /* no store */ } };
  async function sweep() { for (const x of stops()) { if (shared().some(l => l.sh.id === x.id)) { setStops(stops().filter(y => y.id !== x.id)); continue; } if (Date.now() - x.at < 9000) continue; try { await D.tell("listStop", { id: x.id }); setStops(stops().filter(y => y.id !== x.id)); } catch (_) { /* later */ } } }
  const dropped = l => { if (l.sh && l.sh.mine) { setStops(stops().concat({ id: l.sh.id, at: Date.now() })); setTimeout(sweep, 9500); } };
  const sync = () => { if (navigator.onLine === false) return; for (const l of shared()) sync1(l); if (stops().length) sweep(); }, later = () => { if (!shared().some(l => look(l) !== l.sh.h)) return; clearTimeout(timer); timer = setTimeout(sync, 900); };

  async function send(l) { const url = link(l), title = D.title(l); if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === "AbortError") return; } } try { await navigator.clipboard.writeText(url); say(T("Link copied. Send it to your family or friends.")); } catch (_) { say(T("Couldn't copy")); } }
  let making = false;
  async function share(l) {
    if (l.sh) return send(l); if (making) return; if (!can()) return say(T("This browser can't share a list. Send it as text instead.")); if (!D.session()) { say(T("Sign in first, then you can share the list. The others need no account.")); return window.kcAccount && kcAccount.open && kcAccount.open(); }
    const have = shared().filter(x => x.sh.mine).length; if (window.kcPlan && !kcPlan.room("lists", have)) return kcPlan.wall(T("Free shares {1} list. Pro has no KC limit.", kcPlan.FREE_LIMITS.lists), T("You already share {1} list. Stop sharing it first.", kcPlan.FREE_LIMITS.lists));
    making = true; const s = { id: Array.from(crypto.getRandomValues(new Uint8Array(24)), x => (x % 36).toString(36)).join(""), key: b64(crypto.getRandomValues(new Uint8Array(32))), v: 0, h: look(l), mine: 1 };
    try { const r = await D.tell("listShare", { id: s.id, proof: await proof(s), body: await seal(s, plain(l)) }); s.v = r.v; l.sh = s; D.keep(); D.fill(); await send(l); } catch (e) { say(T(/^(?:This list|You share|Please sign|Sign in)/.test(e.message) ? e.message : "That did not work. Check your internet and try again.")); } finally { making = false; }
  }
  async function stop(l) {
    const s = l.sh; if (!s) return; if (!s.mine) { delete l.sh; D.keep(); D.fill(); return say(T("You left the shared list. You keep your copy.")); }
    try { await D.tell("listStop", { id: s.id }); } catch (_) { return say(T("That did not work. Check your internet and try again.")); } delete l.sh; D.keep(); D.fill(); say(T("The link no longer works. Everyone keeps their own copy."));
  }
  /* somebody sent me a link */
  async function join(id, key) {
    const have = shared().find(l => l.sh.id === id); if (have) { sync1(have); return D.open("l:" + have.id); } if (!can()) return say(T("This browser can't open a shared list."));
    const s = { id, key, v: 0, h: "", mine: 0 }; let r; try { r = await D.tell("listGet", { id, proof: await proof(s), v: 0 }); } catch (_) { return say(T("That did not work. Check your internet and open the link again.")); }
    if (r.gone || !r.body) return say(T("This list is no longer shared, or the link is not complete.")); let x = null; try { x = D.listOf(await unseal(s, r.body)); } catch (_) { /* not the right key */ } if (!x) return say(T("This list is no longer shared, or the link is not complete."));
    x.id = D.id(); s.v = r.v; s.h = look(x); x.sh = s; D.L().list.push(x); D.keep(); D.again(); D.open("l:" + x.id); say(T("You see the same list now. What you change, the others see too."));
  }
  const hash1 = () => { const m = /^#list=([a-z0-9]{20,40})\.([A-Za-z0-9_-]{43})$/.exec(location.hash); if (!/^#list=/.test(location.hash)) return; try { history.replaceState(null, "", location.pathname + location.search); } catch (_) { /* stays in the address */ } if (m) join(m[1], m[2]); else say(T("This list is no longer shared, or the link is not complete.")); };
  addEventListener("hashchange", hash1); addEventListener("online", sync); document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); }); setInterval(() => { if (!document.hidden && D.showsShared()) sync(); }, 10000);
  const begin = () => { if (!(window.__keychat && window.__keychat.ready)) return void setTimeout(begin, 300); hash1(); sync(); }; window.kcLists = { share, send, stop, sync, later, dropped, link, look, _: { seal, unseal } }; begin();
})();
