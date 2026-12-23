(function() {
  "use strict";
  if (window.__kcAccount) return;
  window.__kcAccount = true;
  const C = window.KC_CONFIG || {};
  const CFG = { url: C.accountsUrl || "", clientId: C.googleClientId || "" };
  if (!CFG.url) {
    window.kcAccount = { on: false };
    return;
  }
  const KEY = "kc-account-v1";
  const q = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const tr = (k, ...a) => window.kcI18n ? window.kcI18n.t(k, ...a) : a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
  function say(t) {
    try {
      if (typeof toast === "function") toast(t);
    } catch (e) {
    }
  }
  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function save(a) {
    try {
      a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY);
    } catch (e) {
    }
  }
  let A = load();
  async function call(action, data) {
    let r, j;
    const body = Object.assign({ action }, data || {});
    if (window.kcIdem && !body.idem) body.idem = window.kcIdem(action, data);
    try {
      r = await fetch(CFG.url, { method: "POST", body: JSON.stringify(body) });
    } catch (e) {
      throw new Error(navigator.onLine === false ? tr("You're offline. Connect to the internet and try again.") : tr("KC's account server isn't answering right now. Please try again in a minute."));
    }
    try {
      j = await r.json();
    } catch (e) {
      throw new Error(tr("KC's server didn't answer properly. Please try again in a minute."));
    }
    if (!j.ok) {
      if (/sign in again/i.test(j.error || "")) {
        save(null);
        A = null;
        left();
        gate();
      }
      throw new Error(j.error || tr("Something went wrong"));
    }
    return j;
  }
  function context() {
    let plan = "free", until = "", lic = "";
    try {
      const p = JSON.parse(localStorage.getItem("kc-plan-v1") || "{}");
      if (p.pro) {
        plan = p.licYear ? "year" : p.licUntil ? "month" : "life";
        until = p.licUntil || "";
      }
      lic = p.lic || "";
    } catch (e) {
    }
    const lang = (document.documentElement.lang || navigator.language || "").slice(0, 12);
    let country = "";
    try {
      const r = (navigator.language || "").split("-")[1];
      if (r) country = new Intl.DisplayNames(["en"], { type: "region" }).of(r.toUpperCase());
    } catch (e) {
    }
    let tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {
    }
    return { plan, until, lic, lang, country, tz };
  }
  const css = document.createElement("style");
  css.textContent = `
#kcGate{position:fixed;inset:0;z-index:100000;color-scheme:dark;--text:#f4ecdc;--muted:#b3a78f;--line:rgba(255,255,255,.14);--accent:#d6b46a;--bg:#0b0a09;
  background:#050404;color:var(--text);display:flex;align-items:flex-start;justify-content:center;
  padding:max(24px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));overflow:auto;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent}
#kcGate .g-bg{position:fixed;inset:0;pointer-events:none;overflow:hidden}
/* Soft glows come from radial gradients, not filter:blur(90px): a huge animated blur was repainted every frame and made the first screen crawl */
#kcGate .g-bg i{position:absolute;border-radius:50%;opacity:.25;animation:gDrift 18s ease-in-out infinite alternate}
#kcGate .g-bg .o1{width:70vmax;height:70vmax;left:-25vmax;top:-20vmax;background:radial-gradient(closest-side,#3a2a0f 30%,transparent)}
#kcGate .g-bg .o2{width:60vmax;height:60vmax;right:-25vmax;top:25vh;background:radial-gradient(closest-side,#5a4218 30%,transparent);animation-duration:22s;animation-delay:-6s}
#kcGate .g-bg .o3{width:50vmax;height:50vmax;left:5vw;bottom:-28vmax;background:radial-gradient(closest-side,#8a6a28 30%,transparent);opacity:.15;animation-duration:26s;animation-delay:-12s}
@keyframes gDrift{to{transform:translate3d(6vmax,-5vmax,0) scale(1.12)}}
#kcGate .g-code{display:none}
/* The gate is opaque and covers the home screen: stop the tiles' WebGL behind it until it closes */
body:has(#kcGate) liquid-metal-card{display:none}
#kcGate .g-intro{position:fixed;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;outline:none;
  background:radial-gradient(60% 40% at 50% 46%,rgba(214,180,106,.18),transparent 65%),radial-gradient(100% 100% at 50% 0%,#161210 0%,#0a0908 40%,#050404 100%);overflow:hidden;transition:opacity .45s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
#kcGate .g-intro.out{opacity:0;transform:translate3d(0,-40vh,0);pointer-events:none}
#kcGate .g-intro>.g-glow,#kcGate .g-intro>.g-line{position:relative}
#kcGate .g-intro .g-wm{position:absolute;top:max(28px,env(safe-area-inset-top));font-weight:700;letter-spacing:.42em;font-size:15px;color:rgba(246,230,189,.85);padding-left:.42em}
#kcGate .g-glow{position:relative;width:min(64vw,300px);aspect-ratio:1;animation:gBreathe 4s ease-in-out infinite alternate}
#kcGate .g-glow img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 26px rgba(214,180,106,.45)) drop-shadow(0 0 70px rgba(184,145,63,.28))}
#kcGate .g-glow:after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(255,248,225,.75) 50%,transparent 65%);background-size:300% 100%;
  -webkit-mask:url(kc-mark.png) center/contain no-repeat;mask:url(kc-mark.png) center/contain no-repeat;mix-blend-mode:screen;animation:gShine 5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){#kcGate .g-glow,#kcGate .g-glow:after{animation:none}}
@keyframes gShine{0%{background-position:100% 0}60%,100%{background-position:-50% 0}}
@keyframes gBreathe{to{transform:scale(1.03)}}
#kcGate .g-intro .g-line{margin:14px 24px 0;font-size:17px;color:var(--muted);max-width:320px;text-wrap:balance}
#kcGate .g-hint{position:absolute;bottom:max(34px,calc(env(safe-area-inset-bottom) + 18px));display:flex;flex-direction:column;align-items:center;gap:10px;font-weight:600;font-size:17px;color:#f1e5c8}
#kcGate .g-hint svg{width:26px;height:26px;animation:gBob 1.6s ease-in-out infinite}
#kcGate .g-hint .g-bar{width:120px;height:5px;border-radius:3px;background:rgba(255,255,255,.4);margin-top:12px}
@keyframes gBob{50%{transform:translateY(-8px);opacity:.55}}
#kcGate .g-card{position:relative;z-index:1;width:100%;max-width:400px;text-align:center;margin:auto 0}
#kcGate .g-hub{margin:4px 0 8px}
#kcGate .g-tag{font-size:clamp(28px,8vw,36px);font-weight:800;line-height:1.1;letter-spacing:-.02em;margin:0 0 10px;text-wrap:balance}
#kcGate .g-tag b{background:linear-gradient(90deg,#f6e6bd,#c9a24f);-webkit-background-clip:text;background-clip:text;color:transparent}
#kcGate .g-tagsub{color:var(--muted);font-size:15.5px;line-height:1.45;margin:0 auto 6px;max-width:340px;text-wrap:balance}
#kcGate .g-stage{position:relative;width:100%;aspect-ratio:1/.92;max-height:400px;margin:0 auto}
#kcGate .g-bub{position:absolute;left:50%;top:50%;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);will-change:transform}
#kcGate .g-bub>span{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;padding:2px;box-sizing:border-box;
  background:linear-gradient(135deg,#f6e6bd,#b8913f);box-shadow:0 10px 26px rgba(60,40,10,.45);animation:gFloat var(--d,6s) ease-in-out infinite alternate;animation-delay:var(--dl,0s)}
#kcGate .g-bub>span>em{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 30% 25%,#2a2318,#14110c);font-style:normal;font-weight:700;font-size:calc(var(--s)*.36);color:#f6e6bd}
#kcGate .g-bub svg{width:46%;height:46%}
@keyframes gFloat{from{transform:translate3d(0,-7px,0)}to{transform:translate3d(0,9px,0)}}
#kcGate .g-orb{position:absolute;left:50%;top:50%;width:min(46%,190px);aspect-ratio:1;transform:translate(-50%,-50%);border:0;padding:0;background:none;color:#1a1408;cursor:pointer;touch-action:pan-y;-webkit-tap-highlight-color:transparent}
#kcGate .g-orb:focus-visible{outline:none}
#kcGate .g-orb:focus-visible .g-face{outline:3px solid #fff;outline-offset:6px}
#kcGate .g-orb .g-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(214,180,106,.55);animation:gPulse 3s ease-out infinite;pointer-events:none}
#kcGate .g-orb .g-ring:nth-child(2){animation-delay:1s}#kcGate .g-orb .g-ring:nth-child(3){animation-delay:2s}
@keyframes gPulse{from{transform:scale(.8);opacity:.8}to{transform:scale(1.7);opacity:0}}
#kcGate .g-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:50%;
  background:linear-gradient(140deg,var(--c1),var(--c2));box-shadow:0 0 0 1px rgba(255,255,255,.18) inset,0 18px 50px -8px var(--c2),0 0 80px -10px var(--c1);
  transition:border-radius .6s cubic-bezier(.34,1.56,.64,1),transform .6s cubic-bezier(.34,1.56,.64,1),background .5s ease,box-shadow .5s ease}
#kcGate .g-orb[data-m="1"] .g-face{border-radius:32%;transform:rotate(45deg)}
#kcGate .g-orb[data-m="2"] .g-face{border-radius:50% 50% 50% 18%}
#kcGate .g-face>div{display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .6s cubic-bezier(.34,1.56,.64,1)}
#kcGate .g-orb[data-m="1"] .g-face>div{transform:rotate(-45deg)}
#kcGate .g-face svg{width:30%;height:auto}
#kcGate .g-face b{font-size:clamp(15px,4.4vw,19px);letter-spacing:.14em;text-transform:uppercase;font-weight:800}
#kcGate .g-face.swap>div{animation:gSwap .45s cubic-bezier(.2,.8,.2,1)}
@keyframes gSwap{from{opacity:0;transform:scale(.6)}}
#kcGate .g-orb:active .g-face{scale:.95}
#kcGate .g-cap{min-height:44px;margin:2px auto 8px;max-width:320px;font-size:15.5px;font-weight:500;color:#efe4cc;text-wrap:balance}
#kcGate .g-cap.swap{animation:gCap .4s ease}
@keyframes gCap{from{opacity:0;transform:translateY(8px)}}
#kcGate .g-dots{display:flex;justify-content:center;gap:8px;margin:0 0 26px}
#kcGate .g-dots i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.22);transition:width .35s cubic-bezier(.2,.8,.2,1),background .35s}
#kcGate .g-dots i.on{width:26px;background:linear-gradient(90deg,#f6e6bd,#c9a24f)}
#kcGate .g-form-wrap{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);border-radius:28px;padding:22px 18px 14px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
#kcGate h1{font-size:24px;margin:0 0 6px;letter-spacing:-.02em}
#kcGate .g-sub{color:var(--muted);margin:0 0 20px;font-size:15px;line-height:1.45}
#kcGate .g-google{display:flex;justify-content:center;min-height:44px;margin-bottom:14px}
#kcGate .g-google:empty{display:none}
#kcGate [hidden]{display:none!important}
#kcGate .g-or{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:12px;margin:8px 0 14px}
#kcGate .g-or:before,#kcGate .g-or:after{content:"";flex:1;height:1px;background:var(--line)}
#kcGate .g-f{text-align:start;margin-bottom:12px}
#kcGate .g-f label{display:block;font-size:13px;font-weight:600;color:var(--muted);margin:0 0 6px 4px;letter-spacing:.01em}
#kcGate input{width:100%;box-sizing:border-box;font-size:16px;padding:15px 16px;border:1px solid var(--line);border-radius:18px;background:rgba(20,15,8,.55);color:inherit;transition:border-color .2s,box-shadow .2s}
#kcGate input::placeholder{color:rgba(179,167,143,.6)}
#kcGate input:focus{outline:none;border-color:#d6b46a;box-shadow:0 0 0 4px rgba(214,180,106,.22)}
#kcGate button.g-btn{width:100%;border:0;border-radius:20px;padding:16px;font-size:16.5px;font-weight:700;color:#1a1408;background:linear-gradient(100deg,#b8913f,#d6b46a 50%,#f0d48f);
  box-shadow:0 12px 30px -10px rgba(214,180,106,.55);cursor:pointer;transition:transform .15s,box-shadow .2s,opacity .2s}
#kcGate button.g-btn:active{transform:scale(.98)}
#kcGate button.g-btn:disabled{opacity:.6}
#kcGate #gSkip{width:100%;margin-top:10px;border:1px solid rgba(214,180,106,.45);border-radius:20px;font-size:16px;font-weight:600;min-height:52px}
#kcGate button.g-link{background:none;border:0;color:#e2c98c;font-size:14px;margin-top:6px;min-height:44px;padding:10px 12px;cursor:pointer}
#kcGate .g-err{color:#ff9aa0;font-size:14px;line-height:1.45;margin:10px 0 0}
#kcGate .g-err:empty{display:none}
#kcGate .g-priv{font-size:12px;color:var(--muted);line-height:1.5;margin-top:18px;text-align:start;opacity:.85}
@media (prefers-reduced-motion:reduce){#kcGate *,#kcGate *::before{animation:none!important;transition-duration:.01ms!important}}
.kc-acc .bd{overflow:auto;padding:8px 16px 20px}
.kc-acc table{border-collapse:collapse;font-size:12.5px;width:100%}
.kc-acc th,.kc-acc td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:start;white-space:nowrap}
.kc-acc th{position:sticky;top:0;background:var(--panel,var(--bg))}
.kc-acc .row{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.kc-acc .stat{font-size:28px;font-weight:800;margin:0 0 2px}
.kc-sk{display:grid;gap:10px;padding:6px 0}
.kc-sk div{height:34px;border-radius:10px;background:linear-gradient(90deg,var(--raise2,rgba(127,127,127,.12)) 25%,rgba(127,127,127,.22) 50%,var(--raise2,rgba(127,127,127,.12)) 75%);background-size:300% 100%;animation:kcSk 1.3s ease-in-out infinite}
.kc-sk div:first-child{width:45%;height:26px}
@keyframes kcSk{from{background-position:100% 0}to{background-position:0 0}}
@media (prefers-reduced-motion:reduce){.kc-sk div{animation:none}}
`;
  document.head.appendChild(css);
  const SKEL = () => `<div class="kc-sk" role="status" aria-busy="true" aria-label="${esc(tr("Loading\u2026"))}">${"<div></div>".repeat(6)}</div>`;
  const CODE = `const kc = await KC.start({ lang: navigator.language });

async function answer(prompt, chat) {
  const model = brain.pick(prompt, { speed: "fast" });
  const reply = await model.stream(chat.with(prompt));
  for await (const words of reply) ui.type(words);
  return memory.keep(chat.id, reply.text);
}

async function build(site) {
  const page = await studio.draft(site.brief);
  preview.open(page, { phone: true, desktop: true });
  return publish.when(site.owner.says("ship it"));
}

async function create(idea) {
  const image = await studio.image(idea, { size: "1024x1024" });
  return gallery.save(image, { private: true });
}`;
  const ICO = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const BUBBLES = [
    [-157, 0.88, 0.22, 56, 5.6, "\u0905"],
    [-112, 0.9, 0.12, 46, 6.4, ICO('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>')],
    [-62, 0.9, 0.3, 58, 5.2, "Aa"],
    [-18, 0.9, 0.16, 46, 7, ICO('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>')],
    [26, 0.9, 0.26, 54, 6, "\u3042"],
    [72, 0.9, 0.1, 46, 6.8, ICO('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>')],
    [118, 0.9, 0.2, 56, 5.4, "\u0639"],
    [162, 0.9, 0.14, 46, 6.6, ICO('<path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/>')]
  ];
  const MODES = [
    { k: "Chat", c: "Chat, write and research in any language", c1: "#9a7428", c2: "#e8c977", i: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' },
    { k: "Build", c: "Build websites and apps, and watch them live", c1: "#7a5a1e", c2: "#d6b46a", i: '<path d="m8 8-5 4 5 4M16 8l5 4-5 4"/>' },
    { k: "Create", c: "Make images, posters and videos", c1: "#b8913f", c2: "#f6e6bd", i: '<path d="M12 3l2.2 5.6L20 10l-4.6 3.6L17 20l-5-3.2L7 20l1.6-6.4L4 10l5.8-1.4z"/>' }
  ];
  const buzz = (ms) => {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {
    }
  };
  const still = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return false;
    }
  };
  function intro(root) {
    const el = q("#gIntro", root);
    if (!el) return;
    let y0 = null, t0 = 0, dy = 0, gone = false;
    const go = (key) => {
      if (gone) return;
      gone = true;
      buzz(12);
      el.style.transform = "";
      el.style.opacity = "";
      el.classList.add("out");
      setTimeout(() => {
        el.remove();
        const o = key === true && q("#gOrb", root);
        if (o) try {
          o.focus({ preventScroll: true });
        } catch (e) {
        }
      }, still() ? 0 : 480);
    };
    el.addEventListener("pointerdown", (e) => {
      y0 = e.clientY;
      t0 = performance.now();
      dy = 0;
      el.style.transition = "none";
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {
      }
    });
    el.addEventListener("pointermove", (e) => {
      if (y0 == null) return;
      dy = Math.min(0, e.clientY - y0);
      el.style.transform = `translate3d(0,${dy * 0.6}px,0)`;
      el.style.opacity = String(1 + dy / innerHeight);
    });
    const up = () => {
      if (y0 == null) return;
      const v = dy / Math.max(1, performance.now() - t0);
      y0 = null;
      el.style.transition = "";
      if (dy > -8 || dy < -innerHeight * 0.16 || v < -0.55) go();
      else {
        el.style.transform = "";
        el.style.opacity = "";
      }
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", () => {
      y0 = null;
      el.style.transition = "";
      el.style.transform = "";
      el.style.opacity = "";
    });
    el.addEventListener("keydown", (e) => {
      if (["Enter", " ", "ArrowUp", "ArrowDown", "PageDown"].includes(e.key)) {
        e.preventDefault();
        go(true);
      }
    });
    el.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > 6) go();
    }, { passive: true });
    setTimeout(() => {
      try {
        el.focus({ preventScroll: true });
      } catch (e) {
      }
    }, 50);
  }
  function hub(root) {
    const orb = q("#gOrb", root), face = q("#gFace", root), cap = q("#gCap", root), dots = [...root.querySelectorAll(".g-dots i")], stage = q("#gStage", root);
    if (!orb) return;
    let m = 0;
    const set = (n, feel) => {
      m = (n + MODES.length) % MODES.length;
      const M = MODES[m];
      orb.dataset.m = m;
      face.style.setProperty("--c1", M.c1);
      face.style.setProperty("--c2", M.c2);
      face.firstElementChild.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${M.i}</svg><b>${esc(tr(M.k))}</b>`;
      cap.textContent = tr(M.c);
      dots.forEach((d, i) => d.classList.toggle("on", i === m));
      orb.setAttribute("aria-label", tr(M.k) + ". " + tr(M.c));
      if (feel) {
        buzz(10);
        face.classList.remove("swap");
        cap.classList.remove("swap");
        void face.offsetWidth;
        face.classList.add("swap");
        cap.classList.add("swap");
      }
    };
    set(0, false);
    let sx = null, sy = 0, moved = false;
    orb.addEventListener("pointerdown", (e) => {
      sx = e.clientX;
      sy = e.clientY;
      moved = false;
    });
    orb.addEventListener("pointerup", (e) => {
      if (sx == null) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(e.clientY - sy)) {
        moved = true;
        set(m + (dx < 0 ? 1 : -1), true);
      }
      sx = null;
    });
    orb.addEventListener("click", (e) => {
      if (moved) {
        moved = false;
        return;
      }
      set(m + 1, true);
    });
    orb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        set(m + 1, true);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        set(m - 1, true);
      }
    });
    const bubs = [...stage.querySelectorAll(".g-bub")];
    const place = () => {
      if (!root.isConnected) return;
      const w = stage.clientWidth / 2, h = stage.clientHeight / 2, sc = root.scrollTop;
      bubs.forEach((b) => {
        const a = b.dataset.a * Math.PI / 180, r = +b.dataset.r, z = +b.dataset.z;
        b.style.transform = `translate3d(${Math.cos(a) * w * r * 0.92}px,${Math.sin(a) * h * r * 0.92 - sc * z}px,0)`;
      });
    };
    let raf = 0;
    const tick = () => {
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        place();
      });
    };
    place();
    root.addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
  }
  let gateEl = null;
  function skipGate() {
    try {
      localStorage.setItem("kc-gate-skipped", "1");
      localStorage.setItem("kc-welcomed", "1");
    } catch (_) {
    }
    if (gateEl) {
      gateEl.remove();
      gateEl = null;
    }
    const w = document.getElementById("welcome");
    if (w) w.classList.remove("show");
  }
  function fromLink() {
    let p;
    try {
      p = new URLSearchParams(location.search);
    } catch (_) {
      return;
    }
    const to = p.get("open"), ask = (p.get("ask") || "").slice(0, 500);
    if (to !== "cv" && to !== "chat" && !ask) return;
    skipGate();
    p.delete("open");
    p.delete("ask");
    const rest = p.toString();
    try {
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    } catch (_) {
    }
    setTimeout(() => {
      if (to === "cv" && window.kcResume) kcResume.open();
      const box = document.getElementById("input");
      if (ask && box && !box.value) {
        box.value = ask;
        box.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, 0);
  }
  function gate(explicit) {
    if (A && A.session) {
      if (gateEl) {
        gateEl.remove();
        gateEl = null;
      }
      return;
    }
    try {
      if (!explicit && localStorage.getItem("kc-gate-skipped") === "1") return;
    } catch (_) {
    }
    if (gateEl) return;
    const mouse = !!(window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches), hint = tr(mouse ? "Start free" : "Swipe up to get started");
    gateEl = document.createElement("div");
    gateEl.id = "kcGate";
    gateEl.innerHTML = `<div class="g-bg" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><pre class="g-code">${esc(CODE + "\n\n" + CODE)}</pre></div>
  <div class="g-intro" id="gIntro" role="button" tabindex="0" aria-label="${esc(hint)}">
    <pre class="g-code" aria-hidden="true">${esc(CODE + "\n\n" + CODE)}</pre>
    <div class="g-wm" aria-hidden="true">KC</div>
    <div class="g-glow"><img src="kc-mark.png" alt="KC" width="300" height="300" decoding="async"></div>
    <p class="g-line">${tr("Your AI for chat, code and websites.")}</p>
    <div class="g-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg><span>${hint}</span><i class="g-bar" aria-hidden="true"></i></div>
  </div>
  <div class="g-card">
    <section class="g-hub" id="gVal">
      <p class="g-tag">${tr("KC, where AI meets your everyday life").replace(/^KC/, "<b>KC</b>")}</p>
      <p class="g-tagsub">${tr("Your words, your language, your rhythm. One AI that chats, builds and creates with you.")}</p>
      <div class="g-stage" id="gStage">
        ${BUBBLES.map((b) => `<div class="g-bub" aria-hidden="true" style="--s:${b[3]}px;--d:${b[4]}s;--dl:${-b[4] * b[2]}s" data-a="${b[0]}" data-r="${b[1]}" data-z="${b[2]}"><span><em>${b[5]}</em></span></div>`).join("")}
        <button type="button" class="g-orb" id="gOrb" data-m="0"><i class="g-ring"></i><i class="g-ring"></i><i class="g-ring"></i><span class="g-face" id="gFace"><div></div></span></button>
      </div>
      <p class="g-cap" id="gCap" aria-live="polite"></p>
      <div class="g-dots" aria-hidden="true"><i></i><i></i><i></i></div>
    </section>
    <div class="g-form-wrap">
    <h1 id="gTitle">${tr("Create your KC account")}</h1>
    <p class="g-sub" id="gSub">${tr("Free. Use your own email and make your own password. The same login works on the website, Android and iPhone.")}</p>
    <div class="g-google" id="gGoogle"></div>
    <div class="g-or" id="gOr" hidden>${tr("or")}</div>
    <form id="gForm" onsubmit="return false">
      <div class="g-f" id="gNameF"><label for="gName">${tr("Your name (optional)")}</label><input id="gName" autocomplete="name"></div>
      <div class="g-f"><label for="gEmail">${tr("Your email")}</label><input id="gEmail" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" required></div>
      <div class="g-f" id="gCodeF" hidden><label for="gCode">${tr("Recovery code")}</label><input id="gCode" autocomplete="off" autocapitalize="characters"></div>
      <div class="g-f"><label for="gPw" id="gPwL">${tr("Make a password (8+ characters)")}</label><input id="gPw" type="password" autocomplete="new-password" required></div>
      <button class="g-btn" id="gGo" type="submit">${tr("Create account")}</button>
      <div class="g-err" id="gErr" role="alert"></div>
    </form>
    <button class="g-link" id="gSwap">${tr("Already have an account? Sign in")}</button><br>
    <button class="g-link" id="gForgot" hidden>${tr("Forgot password?")}</button>
    <button class="g-link" id="gSkip">${tr("Try without an account")}</button>
    <div id="gRec" hidden><p><b>${tr("Save your recovery code")}</b></p><p class="g-sub" style="margin-bottom:10px">${tr("If you forget your password, this code lets you set a new one. It is shown only once. Write it down or screenshot it.")}</p>
      <div id="gRecCode" style="font:700 20px/1.6 ui-monospace,Menlo,monospace;letter-spacing:1px;border:1px solid var(--line);border-radius:16px;padding:12px;margin-bottom:14px;user-select:all;-webkit-user-select:all"></div>
      <button class="g-btn" id="gRecOk">${tr("I've saved it")}</button></div>
    </div>
    <p class="g-priv">${tr("KC keeps your email, name, country, language and plan so we can run your account and support you. Your password is stored only as a scrambled hash. Your chats are saved on your phone. Your messages go to an AI company so it can write the answer. You can delete your account any time in the menu, under Account.")}</p>
  </div>`;
    document.body.appendChild(gateEl);
    if (explicit) {
      const g = q("#gIntro", gateEl);
      if (g) g.remove();
    } else intro(gateEl);
    hub(gateEl);
    let mode = "signup";
    const err = (t) => {
      q("#gErr", gateEl).textContent = t || "";
    };
    const show = (m) => {
      mode = m;
      err("");
      const T = {
        signup: ["Create your KC account", "Free. Use your own email and make your own password. The same login works on the website, Android and iPhone.", "Create account", "Already have an account? Sign in", "Make a password (8+ characters)"],
        login: ["Sign in to KC", "Use the email and password you made for KC.", "Sign in", "New to KC? Create an account", "Your password"],
        reset: ["Set a new password", "Type your email, the recovery code you saved, and a new password.", "Save new password", "Back to sign in", "New password (8+ characters)"]
      }[m];
      q("#gTitle", gateEl).textContent = tr(T[0]);
      q("#gSub", gateEl).textContent = tr(T[1]);
      q("#gGo", gateEl).textContent = tr(T[2]);
      q("#gSwap", gateEl).textContent = tr(T[3]);
      q("#gPwL", gateEl).textContent = tr(T[4]);
      q("#gPw", gateEl).autocomplete = m === "login" ? "current-password" : "new-password";
      q("#gNameF", gateEl).hidden = q("#gVal", gateEl).hidden = m !== "signup";
      q("#gCodeF", gateEl).hidden = m !== "reset";
      q("#gForgot", gateEl).hidden = m !== "login";
      gateEl.dispatchEvent(new Event("scroll"));
    };
    q("#gSwap", gateEl).onclick = () => show(mode === "signup" ? "login" : mode === "login" ? "signup" : "login");
    q("#gForgot", gateEl).onclick = () => show("reset");
    q("#gSkip", gateEl).onclick = () => {
      skipGate();
      say(tr("Using KC without an account. Sign in any time in the menu."));
    };
    q("#gForm", gateEl).addEventListener("submit", async () => {
      const email = q("#gEmail", gateEl).value.trim(), pw = q("#gPw", gateEl).value;
      err("");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(tr("Type a valid email."));
      if (pw.length < (mode === "login" ? 1 : 8)) return err(tr("Use at least 8 characters for your password."));
      const go = q("#gGo", gateEl);
      try {
        go.disabled = true;
        const base = Object.assign({ email, password: pw }, context());
        const j = mode === "signup" ? await call("signup", Object.assign(base, { name: q("#gName", gateEl).value.trim() })) : mode === "login" ? await call("login", base) : await call("resetPassword", Object.assign(base, { code: q("#gCode", gateEl).value }));
        q("#gPw", gateEl).value = "";
        if (j.recovery) {
          q("#gSkip", gateEl).hidden = q("#gForm", gateEl).hidden = q("#gSwap", gateEl).hidden = q("#gForgot", gateEl).hidden = true;
          q("#gRecCode", gateEl).textContent = j.recovery;
          q("#gRec", gateEl).hidden = false;
          q("#gRecOk", gateEl).onclick = () => done(j);
        } else done(j);
      } catch (e) {
        err(e.message);
      } finally {
        if (go) go.disabled = false;
      }
    });
    if (explicit) show("login");
    googleButton();
  }
  function googleButton() {
    if (!CFG.clientId) return;
    const draw = () => {
      try {
        google.accounts.id.initialize({ client_id: CFG.clientId, callback: async (r) => {
          try {
            const j = await call("google", Object.assign({ idToken: r.credential }, context()));
            done(j);
          } catch (e) {
            const el = gateEl && q("#gErr", gateEl);
            if (el) el.textContent = e.message;
          }
        } });
        const box = gateEl && q("#gGoogle", gateEl);
        if (box) google.accounts.id.renderButton(box, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width: 300 });
        const or = gateEl && q("#gOr", gateEl);
        if (or) or.hidden = false;
      } catch (e) {
      }
    };
    if (window.google && google.accounts) return draw();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = draw;
    document.head.appendChild(s);
  }
  function done(j) {
    A = { session: j.session, email: j.email, name: j.name || "", owner: !!j.owner, ping: Date.now() };
    try {
      localStorage.removeItem("kc-gate-skipped");
    } catch (_) {
    }
    save(A);
    gate();
    nav();
    say(tr("Signed in as {1}", j.email));
  }
  function sheetEl(id, title) {
    let s = q("#" + id);
    if (s) return s;
    s = document.createElement("div");
    s.className = "sheet kc-acc";
    s.id = id;
    s.setAttribute("data-size", "full");
    s.innerHTML = `<div class="card"><div class="hd"><b>${esc(title)}</b><button class="iconbtn" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"></div></div>`;
    s.addEventListener("click", (e) => {
      if (e.target === s || e.target.closest("[data-close]")) s.classList.remove("show");
    });
    document.body.appendChild(s);
    return s;
  }
  function left() {
    window.dispatchEvent(new Event("kc-signed-out"));
  }
  function openAccount() {
    if (!A || !A.session) {
      gate(true);
      return;
    }
    const s = sheetEl("kcAccount", tr("Account"));
    q(".bd", s).innerHTML = `<p><b>${esc(A.name || A.email)}</b><br><span style="color:var(--muted)">${esc(A.email)}</span></p>
    <div class="row"><button class="btn ghost" data-a="pw">${tr("Change password")}</button><button class="btn ghost" data-a="out">${tr("Sign out")}</button><button class="btn ghost" data-a="del" style="color:#d33">${tr("Delete my account")}</button></div>
    <p style="font-size:12.5px;color:var(--muted)">${tr("Deleting removes your email, name and plan from KC's customer list. Your chats stay on this phone.")}</p>`;
    if (A.owner) {
      const own = document.createElement("div");
      own.className = "row";
      own.id = "kcOwner";
      [[tr("Payments"), () => openPayments("pending")], [tr("Customers"), openCustomers], [tr("App errors"), () => openErrors("open")]].concat(window.kcEarn ? [[tr("Earn (owner only)"), () => kcEarn.open()]] : []).forEach(([t, f]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn ghost";
        b.textContent = t;
        b.onclick = () => {
          s.classList.remove("show");
          f();
        };
        own.append(b);
      });
      q(".bd", s).append(own);
    }
    q(".bd", s).onclick = async (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      if (b.dataset.a === "pw") {
        const old = prompt(tr("Your current password"));
        if (old === null) return;
        const nw = prompt(tr("New password (8+ characters)"));
        if (!nw) return;
        try {
          const j = await call("changePassword", { session: A.session, old, password: nw });
          if (j.session) {
            A.session = j.session;
            save(A);
          }
          say(tr("Password changed. Your other devices are signed out."));
        } catch (err) {
          say(err.message);
        }
      }
      if (b.dataset.a === "out") {
        save(null);
        A = null;
        left();
        s.classList.remove("show");
        nav();
        gate();
      }
      if (b.dataset.a === "del") {
        if (!confirm(tr("Delete your KC account? This cannot be undone.") + (document.documentElement.classList.contains("kc-store") ? "\n\n" + tr("A subscription bought through Apple or Google keeps charging until you cancel it in your phone's subscription settings.") : ""))) return;
        try {
          await call("deleteAccount", { session: A.session });
          save(null);
          A = null;
          left();
          s.classList.remove("show");
          nav();
          gate();
          say(tr("Your account is deleted"));
        } catch (err) {
          say(err.message);
        }
      }
    };
    s.classList.add("show");
  }
  let LAST = {};
  const fresh = () => {
    if (LAST.who !== A.session) LAST = { who: A.session };
  };
  async function openCustomers() {
    fresh();
    const s = sheetEl("kcCustomers", tr("Customers"));
    const bd = q(".bd", s);
    if (LAST.list) drawCustomers(bd, LAST.list);
    else bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("list", { session: A.session });
      LAST.list = j;
      drawCustomers(bd, j);
    } catch (err) {
      if (!LAST.list) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else say(err.message);
    }
  }
  function drawCustomers(bd, j) {
    const pc = Math.max(j.head.indexOf("Plan"), 0);
    const total = j.total != null ? j.total : j.rows.length, pro = j.pro != null ? j.pro : j.rows.filter((r) => /^Pro/.test(r[pc] || "")).length, more = j.rows.length < total;
    bd.innerHTML = `<div class="row" style="gap:24px"><div><div class="stat">${total}</div>${tr("customers")}</div><div><div class="stat">${pro}</div>${tr("on Pro")}</div></div>
      <div class="row"><button class="btn" data-a="pdf">${tr("Download PDF")}</button></div>
      <div style="overflow:auto"><table><thead><tr>${j.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${j.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${more ? `<div class="row"><button class="btn ghost" data-a="more">${tr("Show more")} (${j.rows.length} / ${total})</button></div>` : ""}`;
    q("[data-a=pdf]", bd).onclick = async () => {
      try {
        say(tr("Making the PDF\u2026"));
        const p = await call("pdf", { session: A.session });
        const bin = atob(p.base64), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u8], { type: "application/pdf" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = p.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4e3);
      } catch (err) {
        say(err.message);
      }
    };
    const mb = q("[data-a=more]", bd);
    if (mb) mb.onclick = async () => {
      mb.disabled = true;
      try {
        const p = await call("list", { session: A.session, offset: j.rows.length });
        j.rows = j.rows.concat(p.rows);
        j.total = p.rows.length ? p.total : j.rows.length;
        j.pro = p.pro;
        drawCustomers(bd, j);
      } catch (err) {
        mb.disabled = false;
        say(err.message);
      }
    };
  }
  async function openErrors(status) {
    status = status === "fixed" ? "fixed" : "open";
    fresh();
    const s = sheetEl("kcErrors", tr("App errors"));
    const bd = q(".bd", s), key = "err-" + status;
    if (LAST[key]) drawErrors(bd, status, LAST[key]);
    else bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("errors", { session: A.session, status });
      LAST[key] = j;
      drawErrors(bd, status, j);
    } catch (err) {
      if (!LAST[key]) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else say(err.message);
    }
  }
  function drawErrors(bd, status, j) {
    const ago = (t) => {
      const m = Math.round((Date.now() - t) / 6e4);
      return m < 60 ? m + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d";
    };
    const tab = (k, l) => `<button class="btn ${status === k ? "" : "ghost"}" data-tab="${k}">${l}</button>`;
    bd.innerHTML = `<div class="row">${tab("open", tr("Open"))}${tab("fixed", tr("Fixed"))}</div>
      <p style="color:var(--muted);font-size:13px">${status === "open" ? j.rows.length ? tr("Errors customers hit, newest first. Nobody had to report them.") : tr("No open errors. KC is clean right now.") : tr("Marked fixed. If one comes back it moves to Open again.")}</p>
      ${j.rows.map((r) => `<div class="kc-err" style="border:1px solid var(--line,#3333);border-radius:12px;padding:10px 12px;margin:8px 0">
        <b style="word-break:break-word">${esc(r.message)}</b>
        <div style="font-size:12.5px;color:var(--muted);margin-top:4px">${r.count} ${tr("times")} \xB7 ${r.users} ${tr("phones")} \xB7 ${tr("last")} ${ago(r.last_at)} \xB7 ${esc(r.page || "")} \xB7 v${esc(r.app_ver || "?")}</div>
        ${r.steps ? `<div style="font-size:12.5px;margin-top:4px">${tr("Steps")}: ${esc(r.steps)}</div>` : ""}
        <details style="font-size:12px;margin-top:4px"><summary>${tr("Details")}</summary><div style="word-break:break-all">${esc(r.source || "")}<br>${esc(r.ua || "")}</div><pre style="white-space:pre-wrap;font-size:11px">${esc(r.stack || "")}</pre></details>
        ${status === "open" ? `<button class="btn ghost" data-fix="${esc(r.fp)}" style="margin-top:6px">${tr("Mark fixed")}</button>` : ""}
      </div>`).join("")}`;
    bd.onclick = async (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        openErrors(t.dataset.tab);
        return;
      }
      const f = e.target.closest("[data-fix]");
      if (f) {
        const card = f.closest(".kc-err"), at = card.nextSibling, parent = card.parentNode, fp = f.dataset.fix;
        const kept = LAST["err-open"] && LAST["err-open"].rows.slice();
        card.remove();
        if (kept) LAST["err-open"].rows = kept.filter((r) => r.fp !== fp);
        delete LAST["err-fixed"];
        say(tr("Marked fixed"));
        try {
          await call("errorFixed", { session: A.session, fp });
        } catch (err) {
          parent.insertBefore(card, at);
          if (kept) LAST["err-open"].rows = kept;
          say(err.message);
        }
      }
    };
  }
  const money = (a, c) => {
    c = String(c || "usd").toUpperCase();
    try {
      return new Intl.NumberFormat(void 0, { style: "currency", currency: c, maximumFractionDigits: 2 }).format(Number(a) || 0);
    } catch (_) {
      return a + " " + c;
    }
  };
  const agoTxt = (t) => {
    const m = Math.max(0, Math.round((Date.now() - t) / 6e4));
    return m < 60 ? m + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d";
  };
  function payBadge(n) {
    const b = q("#paymentsNav");
    if (!b) return;
    let d = q(".kc-paybadge", b);
    if (!n) {
      if (d) d.remove();
      return;
    }
    if (!d) {
      d = document.createElement("span");
      d.className = "kc-paybadge";
      d.style.cssText = "margin-left:auto;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--accent,#d4af37);color:#111;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center";
      b.appendChild(d);
    }
    d.textContent = n > 99 ? "99+" : String(n);
  }
  async function payWatch() {
    if (!(A && A.owner && A.session) || document.hidden) return;
    payLast = Date.now();
    try {
      const j = await call("pendingPayments", { session: A.session, status: "pending" });
      LAST.who = A.session;
      LAST["pay-pending"] = j;
      payBadge(j.pending);
      let seen = [];
      try {
        seen = JSON.parse(localStorage.getItem("kc-pay-seen") || "[]");
      } catch (_) {
      }
      const fresh2 = j.claims.filter((c) => !seen.includes(c.id));
      if (fresh2.length) {
        const c = fresh2[0];
        say(fresh2.length === 1 ? tr("New payment to confirm: {1} from {2}. Check Revolut, then open Payments.", money(c.amount, c.currency), c.email) : tr("{1} new payments to confirm. Check Revolut, then open Payments.", fresh2.length));
        try {
          localStorage.setItem("kc-pay-seen", JSON.stringify(j.claims.map((c2) => c2.id).slice(0, 200)));
        } catch (_) {
        }
      }
      if (q("#kcPayments.show")) openPayments(PAYTAB, true);
    } catch (_) {
    }
  }
  let PAYTAB = "pending";
  async function openPayments(status, quiet) {
    status = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    PAYTAB = status;
    fresh();
    const s = sheetEl("kcPayments", tr("Payments"));
    const bd = q(".bd", s), key = "pay-" + status;
    if (LAST[key]) drawPayments(bd, status, LAST[key]);
    else if (!quiet) bd.innerHTML = SKEL();
    s.classList.add("show");
    try {
      const j = await call("pendingPayments", { session: A.session, status });
      LAST[key] = j;
      payBadge(j.pending);
      drawPayments(bd, status, j);
    } catch (err) {
      if (!LAST[key]) bd.innerHTML = `<p>${esc(err.message)}</p>`;
      else if (!quiet) say(err.message);
    }
  }
  function drawPayments(bd, status, j) {
    const tab = (k, l) => `<button class="btn ${status === k ? "" : "ghost"}" data-ptab="${k}">${l}${k === "pending" && j.pending ? " \xB7 " + j.pending : ""}</button>`;
    const month = (j.month || []).map((m) => money(m.total, m.currency)).join(" + ") || money(0, "usd");
    const card = (c) => {
      const h = c.history || { claims: 1, rejected: 0 }, left2 = Math.ceil((c.provisional_until - Date.now()) / 864e5);
      const warn = h.rejected ? `<div style="color:#e5a33a;font-size:12.5px;margin-top:4px">${tr("Rejected before: {1} time(s). Check carefully.", h.rejected)}</div>` : "";
      return `<div class="kc-pay" data-id="${c.id}" style="border:1px solid var(--line,#3333);border-radius:14px;padding:12px 14px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:20px">${esc(money(c.amount, c.currency))}</b><span style="color:var(--muted);font-size:12.5px">${esc(agoTxt(c.created_at))}</span></div>
      <div style="margin-top:2px;word-break:break-all">${esc(c.email)}</div>
      <div style="color:var(--muted);font-size:12.5px;margin-top:2px">${c.plan === "year" ? tr("Yearly") : tr("Monthly")} \xB7 ${h.claims} ${tr("payment(s) so far")}${status === "pending" ? " \xB7 " + (left2 > 0 ? tr("short Pro ends in {1} d", left2) : tr("short Pro has ended")) : ""}</div>
      ${warn}
      ${status === "pending" ? `<div class="row" style="margin-top:10px;gap:8px"><button class="btn" data-pok="${c.id}">${tr("Received, confirm")}</button><button class="btn ghost" data-pno="${c.id}">${tr("Not received")}</button></div>` : ""}
    </div>`;
    };
    bd.innerHTML = `<div class="row" style="gap:24px;margin-bottom:6px"><div><div class="stat">${j.pending || 0}</div>${tr("to confirm")}</div><div><div class="stat" style="font-size:20px">${esc(month)}</div>${tr("confirmed this month")}</div></div>
    <div class="row">${tab("pending", tr("To confirm"))}${tab("approved", tr("Confirmed"))}${tab("rejected", tr("Rejected"))}</div>
    <p style="color:var(--muted);font-size:13px">${status === "pending" ? j.claims.length ? tr("Open Revolut, find a payment of this amount, then confirm it here. The customer already has Pro for 7 days; confirming gives the full month or year.") : tr("Nothing to confirm. New payments show here and KC tells you.") : ""}</p>
    ${j.claims.map(card).join("")}`;
    bd.onclick = async (e) => {
      const t = e.target.closest("[data-ptab]");
      if (t) {
        openPayments(t.dataset.ptab);
        return;
      }
      const okB = e.target.closest("[data-pok]"), noB = e.target.closest("[data-pno]");
      if (!okB && !noB) return;
      const id = Number((okB || noB).dataset[okB ? "pok" : "pno"]);
      const kept = { ...j, claims: j.claims.slice() }, now = { ...j, claims: j.claims.filter((c) => c.id !== id), pending: Math.max(0, (j.pending || 1) - 1) };
      LAST["pay-pending"] = now;
      payBadge(now.pending);
      drawPayments(bd, status, now);
      delete LAST["pay-approved"];
      delete LAST["pay-rejected"];
      const back = () => {
        LAST["pay-pending"] = kept;
        payBadge(kept.pending);
        if (bd.isConnected) drawPayments(bd, status, kept);
      };
      const send = async () => {
        try {
          await call(okB ? "approvePayment" : "rejectPayment", { session: A.session, id });
        } catch (err) {
          back();
          say(err.message);
        }
      };
      if (okB) {
        say(tr("Confirmed. Their full Pro is on."));
        send();
        return;
      }
      if (!window.kcUndoToast) {
        say(tr("Rejected. Pro is off for them."));
        send();
        return;
      }
      let undone = false, sent = false;
      const go = () => {
        if (undone || sent) return;
        sent = true;
        send();
      };
      const T = setTimeout(go, 6e3);
      addEventListener("pagehide", go, { once: true });
      window.kcUndoToast(tr("Rejected. Pro is off for them."), () => {
        if (sent) return;
        undone = true;
        clearTimeout(T);
        back();
      }, 6e3);
    };
  }
  function navBtn(id, label, icon, fn) {
    let b = q("#" + id);
    if (b) return b;
    b = document.createElement("button");
    b.className = "navitem";
    b.id = id;
    b.type = "button";
    b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${esc(label)}`;
    const after = q("#plansNav") || q("#earnNav") || q("#agentNav");
    if (after && after.parentNode) after.parentNode.insertBefore(b, after.nextSibling);
    b.onclick = () => {
      fn();
      try {
        if (typeof closeSide === "function") closeSide();
      } catch (e) {
      }
    };
    return b;
  }
  function nav() {
    const acc = navBtn("accountNav", tr("Account"), '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', openAccount);
    acc.hidden = false;
    acc.lastChild.textContent = A ? tr("Account") : tr("Sign in");
    const cus = navBtn("customersNav", tr("Customers"), '<path d="M16 19c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 19c0-1.9-1.3-3.5-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>', openCustomers);
    cus.hidden = !(A && A.owner);
    const er = navBtn("errorsNav", tr("App errors"), '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', () => openErrors("open"));
    er.hidden = !(A && A.owner);
    const pay = navBtn("paymentsNav", tr("Payments"), '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', () => openPayments("pending"));
    pay.hidden = !(A && A.owner);
    if (A && A.owner && !payTimer) {
      payTimer = setInterval(payWatch, 30 * 60 * 1e3);
      setTimeout(payWatch, 4e3);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() - payLast > 5 * 60 * 1e3) payWatch();
      });
    }
  }
  let payTimer = 0, payLast = 0;
  function start() {
    fromLink();
    nav();
    gate();
    if (A && A.session && Date.now() - (A.ping || 0) > 6 * 36e5) {
      call("ping", Object.assign({ session: A.session }, context())).then((j) => {
        A.owner = !!j.owner;
        A.ping = Date.now();
        save(A);
        nav();
        if (j.revoked && window.kcPlan && kcPlan.drop) kcPlan.drop();
      }).catch(() => {
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else setTimeout(start, 0);
  window.kcAccount = { on: true, user: () => A, open: openAccount, customers: openCustomers, errors: openErrors, payments: openPayments, context, finish: done };
})();
