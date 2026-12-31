(function() {
  "use strict";
  if (window.kcStyles || typeof A !== "function") return;
  const T = (t, ...v) => window.kcI18n && kcI18n.t ? kcI18n.t(t, ...v) : v.reduce((s, x, i) => s.split("{" + (i + 1) + "}").join(x), t);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const LK = window.kcSiteLooks, KEY = "kc_fresh", HALF_DAY = 432e5, LOOKS = ["heritage", "market", "journal", "mosaic", "pulse", "archive", "pixel", "craft", "riot"];
  const today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), quiet = () => typeof S !== "undefined" && S.platinum && S.platinum.profile === "private" || !!(window.KeyChatLocalOnly && KeyChatLocalOnly.enabled);
  let feed = { styles: [], web: [], libs: [], log: [] };
  const txt = (v, n) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "", list = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], num = (v, a, b) => typeof v === "number" && v >= a && v <= b, day = (v) => /^\d{4}-\d\d-\d\d$/.test(v) ? v : "";
  function read(j) {
    if (!j || j.v !== 1) return null;
    const styles = list(j.styles, 24).filter((s) => s && /^[a-z0-9-]{3,60}$/.test(s.id) && txt(s.name, 40) && LOOKS.includes(s.look) && Array.isArray(s.hue) && num(s.hue[0], 0, 360) && num(s.hue[1], 0, 100) && LK.FONT_OK(s.font) && (s.font[5] === void 0 || num(s.font[5], 0.3, 1.2)) && LK.MOVES[s.move] !== void 0 && day(s.since)).map((s) => ({ id: s.id, name: txt(s.name, 40), look: s.look, hue: [+s.hue[0], +s.hue[1]], mode: /^(light|dark)$/.test(s.mode) ? s.mode : "", font: s.font.slice(0, 6), move: s.move, since: s.since }));
    if (!styles.length) return null;
    return { made: day(j.made), styles, web: list(j.web, 40).map((w) => ({ n: txt(w && w.n, 60), d: txt(w && w.d, 200) })).filter((w) => w.n), libs: list(j.libs, 40).filter((l) => l && /^https:\/\/cdn\.jsdelivr\.net\/npm\/[\w@./-]+$/.test(l.u)).map((l) => ({ n: txt(l.n, 40), v: txt(l.v, 20), u: l.u, g: txt(l.g, 20), d: txt(l.d, 60) })), log: list(j.log, 20) };
  }
  const kept = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (_) {
      return null;
    }
  };
  async function refresh() {
    const k = kept();
    if (k && Date.now() - k.at < HALF_DAY || quiet() || navigator.onLine === false) return;
    const url = window.KC_CONFIG && KC_CONFIG.accountsUrl;
    if (!url) return;
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 9e3), r = await fetch(url + "/fresh", { signal: c.signal });
      clearTimeout(t);
      const j = r.ok ? await r.json() : null, f = read(j);
      if (f && f.made >= (feed.made || "")) {
        feed = f;
        localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), j }));
        if (typeof renderAgent === "function" && A().site) renderAgent();
      }
    } catch (_) {
    }
  }
  const ready = (async () => {
    const k = kept(), a = k && read(k.j);
    if (a) feed = a;
    try {
      const r = await fetch("fresh.json"), b = r.ok ? read(await r.json()) : null;
      if (b && b.made > (feed.made || "")) feed = b;
    } catch (_) {
    }
    setTimeout(refresh, 1500);
    return feed;
  })();
  const KEYS = { three: /\b3-?d\b|three\.?js|webgl/i, "chart.js": /chart\.?js|\bcharts?\b.*librar/i, d3: /\bd3\b/i, gsap: /\bgsap\b|greensock/i, leaflet: /\b(leaflet|maps?)\b/i, phaser: /\bphaser\b|platformer|arcade|shooter/i, "matter-js": /physics|matter\.?js/i, p5: /\bp5\b|creative coding|generative/i, tone: /\b(synth|piano|drum|tone\.?js|music maker|sequencer)\b/i, vue: /\bvue\b/i, alpinejs: /\balpine/i, sortablejs: /kanban|sortable|drag/i, swiper: /\bswiper\b|slider|carousel/i, jspdf: /\bpdf\b/i, marked: /markdown/i, dayjs: /day\.?js/i, "canvas-confetti": /confetti/i, "@tailwindcss/browser": /tailwind/i };
  const NEWS = /modern|latest|newest|trend|animat|scroll|effect|premium|fancy|interactive|parallax|transition|award|2026|2027/i, GOOD = /scroll-driven|view transition|anchor|closedby|popover|field-sizing|sibling-|text-box|contrast-color|style quer|random\(\)|interpolate/i;
  function brief(text) {
    text = String(text || "");
    const L2 = feed.libs.filter((l) => KEYS[l.n] && KEYS[l.n].test(text)).slice(0, 4), W = NEWS.test(text) ? feed.web.filter((w) => GOOD.test(w.n)).slice(0, 7) : [];
    return (L2.length ? "\nCURRENT LIBRARY ADDRESSES (checked, use exactly these if you need a library): " + L2.map((l) => `${l.n} ${l.v} (${l.d}): ${l.u}${l.g === "module" ? ' as an ES module: import * as THREE from that address inside <script type="module">' : l.g ? " gives the global " + l.g : ""}`).join("; ") : "") + (W.length ? "\nNEW IN ALL CURRENT BROWSERS, use where it helps and wrap it in @supports so older phones still work: " + W.map((w) => w.n + ": " + w.d.replace(/^The .{0,60}? (CSS|HTML)( \w+)*? /, "").slice(0, 110)).join(" | ") : "");
  }
  const SW = () => window.kcSiteWork, KIT = () => window.kcAppKit, kindOf = (a) => a.site && a.files["index.html"] != null ? "site" : KIT() && KIT().isKit(a) ? "app" : "";
  const appHue = (h) => [h[0], Math.min(88, h[1] + 14), 44], appFace = (f) => [f[2].replace(/ /g, "+") + ":wght@400;600", `'${f[2]}'`, -0.02];
  const APPS = [["Ocean", "sky", "soft", "figtree"], ["Forest", "green", "round", "outfit"], ["Midnight", "ink", "crisp", "sora"], ["Berry", "rose", "round", "outfit"], ["Sunset", "orange", "soft", "grotesk"], ["Violet", "violet", "soft", "sora"], ["Teal", "teal", "crisp", "figtree"], ["Paper", "olive", "flat", "serif"], ["Plum", "plum", "soft", "serif"]], SHAPES = ["soft", "round", "crisp", "flat"];
  const knows = () => today() > (feed.made || "") ? today() : feed.made;
  const seen = (a) => a.stylesSeen || "", isNew = (a, s) => s.since > seen(a) || Date.now() - Date.parse(s.since) < 6048e5;
  const ownHue = (a) => a.site && (a.site.hue || a.site.brandHue) || "";
  function cards(a, mine2) {
    if (kindOf(a) === "app") {
      const now = Object.assign({}, a.look);
      return [{ id: "now", now: true, name: T("Now"), job: now }, ...feed.styles.slice(0, 8).map((s2) => ({ id: s2.id, name: s2.name.split(" ")[0] + " " + s2.font[2].split(" ")[0], fresh: isNew(a, s2), job: { hue: appHue(s2.hue), shape: SHAPES[(s2.id.length + s2.hue[0]) % 4], face: appFace(s2.font) } })), ...APPS.map((x) => ({ id: "app-" + x[0], name: x[0], job: { hue: x[1], shape: x[2], face: x[3] } }))];
    }
    const W = SW(), s = a.site, rank = W.order(a), h = mine2 ? ownHue(a) : "", at2 = (l) => rank.indexOf(l);
    const fresh = feed.styles.filter((x) => W.allowed(a, x.look) && !(s.style && s.style.id === x.id)).map((x) => ({ id: x.id, name: x.name, fresh: isNew(a, x), job: { look: x.look, hue: h || x.hue, mode: x.mode, style: { id: x.id, name: x.name, font: x.font, move: x.move } } }));
    const left = fresh.sort((x, y) => y.fresh - x.fresh || at2(x.job.look) - at2(y.job.look)), mix = [];
    while (left.length) {
      const i = left.findIndex((x) => !mix.length || x.job.look !== mix[mix.length - 1].job.look);
      mix.push(left.splice(i < 0 ? 0 : i, 1)[0]);
    }
    const own = rank.filter((l) => W.allowed(a, l) && (l !== s.look || s.style)).map((l) => ({ id: "look-" + l, name: W.NAME[l], fresh: !!(LK.LOOKS[l] && LK.LOOKS[l].since) && isNew(a, LK.LOOKS[l]), job: { look: l, hue: h, mode: "", style: null } }));
    return [{ id: "now", now: true, name: W.styleName(s), job: { look: s.look, hue: ownHue(a), mode: s.mode, style: s.style || null } }, ...own.filter((x) => x.fresh), ...mix, ...own.filter((x) => !x.fresh)];
  }
  function picture(a, job2, small2) {
    if (kindOf(a) === "site") return SW().preview(a, job2, small2).html;
    const b = { id: "look-" + a.id, msgs: [], files: Object.assign({}, a.files, small2 || {}), look: Object.assign({}, a.look), appStore: a.appStore };
    KIT().relook(b, job2);
    return window.buildPage(b, "index.html");
  }
  async function smaller(a) {
    const o = {};
    await Promise.all(Object.keys(a.files).filter((k) => /^data:image\/(jpe?g|png|webp)/i.test(String(a.files[k]).slice(0, 30)) && a.files[k].length > 6e4).slice(0, 16).map((k) => new Promise((d) => {
      const i = new Image();
      i.onload = () => {
        try {
          const f = Math.min(1, 560 / i.width), c = document.createElement("canvas");
          c.width = Math.max(1, i.width * f);
          c.height = Math.max(1, i.height * f);
          c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
          const png = /^data:image\/png/i.test(a.files[k]), u = c.toDataURL(png ? "image/png" : "image/jpeg", 0.78);
          if (u.length < a.files[k].length) o[k] = u;
        } catch (_) {
        }
        d();
      };
      i.onerror = d;
      i.src = a.files[k];
    })));
    return o;
  }
  const css = document.createElement("style");
  css.textContent = `
#kcG{position:fixed;inset:0;z-index:10010;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));display:flex;flex-direction:column;font-family:inherit;font-size:16px;font-weight:400;line-height:1.45}
#kcG[hidden],#kcG [hidden]{display:none!important}
#kcG button,#kcG select{font:inherit;color:inherit;cursor:pointer}
#kcG button:focus-visible,#kcG select:focus-visible{outline:2px solid var(--kd-gold,#cda650);outline-offset:2px}
#kcG .gh{display:flex;align-items:center;gap:4px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px 16px;min-height:60px}
#kcG .gh h2{flex:1;min-width:0;margin:0;font-family:"Bricolage Grotesque",sans-serif;font-size:18px;font-weight:800;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kcG .gi{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;background:none;border-radius:12px}
#kcG .gi svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}[dir=rtl] #kcG .gi .g-flip{transform:scaleX(-1)}
#kcG .gs{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 16px calc(28px + env(safe-area-inset-bottom,0px))}
#kcG .gw{max-width:1180px;margin:0 auto}
#kcG .gp{margin:0 0 16px;color:var(--kd-soft,var(--muted));max-width:46em}
#kcG .gt{display:inline-flex;gap:0;margin:0 0 18px;border:1px solid var(--kd-rule,var(--line));border-radius:999px;padding:3px}
#kcG .gt button{border:0;background:none;border-radius:999px;min-height:38px;padding:0 16px;font-size:14px;font-weight:500}#kcG .gt button[aria-pressed=true]{background:var(--kd-text,var(--text));color:var(--kd-ground,var(--bg))}
#kcG .gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px}
#kcG .gg.g-wide{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:26px 22px}
#kcG .gc{border:0;background:none;padding:0;text-align:start;display:block;width:100%}
#kcG .gv{display:block;position:relative;overflow:hidden;border-radius:12px;border:1px solid var(--kd-line,var(--line));background:var(--kd-plate,var(--panel));aspect-ratio:3/4.6}
#kcG .g-wide .gv{aspect-ratio:4/2.9}
#kcG .gc:hover .gv{border-color:var(--kd-gold,#cda650)}#kcG .gc.g-on .gv{outline:2px solid var(--kd-gold,#cda650);outline-offset:2px}
#kcG .gv iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0;pointer-events:none;background:#fff}
#kcG .gn{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:14px;font-weight:600;line-height:1.3}
#kcG .gn small,#kcG .g-new{font-size:12px;font-weight:600;padding:2px 9px;border-radius:999px;background:var(--kd-gold,#cda650);color:var(--kd-ink,#14110a);flex:none}#kcG .gn small.g-now{background:none;border:1px solid var(--kd-rule,var(--line));color:inherit}
#kcG .g-one{flex:1;min-height:0;display:flex;flex-direction:column}
#kcG .g-stage{flex:1;min-height:0;position:relative;overflow:hidden;background:var(--kd-plate,var(--panel));display:flex;justify-content:center}
#kcG .g-stage iframe{border:0;background:#fff;height:100%;width:100%;flex:none}
#kcG .g-stage.g-phone iframe{width:390px;max-width:100%}
#kcG .gb{padding:10px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--kd-line,var(--line));display:grid;gap:10px}
#kcG .gr{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;align-items:center;margin-inline:-4px}#kcG .gr::-webkit-scrollbar{display:none}
#kcG .g-dot{width:44px;height:44px;flex:none;border:0;background:none;padding:8px;border-radius:50%}#kcG .g-dot i{display:block;width:28px;height:28px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(128,128,128,.4)}#kcG .g-dot[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--kd-gold,#cda650)}
#kcG .g-sel{display:grid;grid-template-columns:1fr 1fr;gap:10px}#kcG .g-sel label{display:grid;gap:4px;font-size:12px;color:var(--kd-soft,var(--muted));min-width:0}
#kcG .g-sel select{min-height:44px;width:100%;min-width:0;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-plate,var(--panel));padding:0 12px;font-size:16px;color:var(--kd-text,var(--text));text-overflow:ellipsis}
#kcG .g-act{display:flex;gap:8px;align-items:center}#kcG .g-use{flex:1;min-height:48px;border:0;border-radius:999px;background:var(--kd-gold,#cda650);color:var(--kd-ink,#14110a);font-weight:600;padding:0 18px}#kcG .g-use:disabled{opacity:.55}
@media (min-width:900px){#kcG .gb{grid-template-columns:auto minmax(280px,380px) auto;align-items:end;justify-content:center;gap:28px;padding-inline:28px}#kcG .g-act{min-width:320px}#kcG .gr{flex-wrap:wrap;max-width:520px}}
@media (max-height:620px){#kcG .g-sel{display:none}}
.kcd-all{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.kcd-all button{min-height:44px;border-radius:999px;border:1px solid var(--line);background:var(--panel,transparent);padding:0 18px;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:8px}.kcd-all button.k-yes{background:var(--kd-gold,#cda650);color:var(--kd-ink,#14110a);border-color:transparent}.kcd-all button small{font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--kd-gold,#cda650);color:var(--kd-ink,#14110a)}
.kcd-ask{border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:grid;gap:12px}.kcd-ask p{margin:0}`;
  document.head.appendChild(css);
  const ic = (d, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ""}>${d}</svg>`, BACK = ic('<path d="M19 12H5M11 6l-6 6 6 6"/>', "g-flip"), SHUT = ic('<path d="M6 6l12 12M18 6 6 18"/>'), PREV = ic('<path d="m15 5-7 7 7 7"/>', "g-flip"), NEXT = ic('<path d="m9 5 7 7-7 7"/>', "g-flip"), LAP = ic('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>'), PHONE = ic('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 6h2"/>');
  let el = null, P = null, L = [], at = -1, job = null, small = {}, mine = true, eye = null, onPhone = false, turn = 0;
  const wide = () => innerWidth >= 900;
  function shell() {
    if (el) return;
    el = document.createElement("div");
    el.id = "kcG";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    document.body.appendChild(el);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-g]");
      if (!b) return;
      const k = b.dataset.g;
      if (k === "shut") close();
      else if (k === "all") grid();
      else if (k === "card") one(+b.dataset.i);
      else if (k === "mine" || k === "theirs") {
        mine = k === "mine";
        L = cards(P, mine);
        grid();
      } else if (k === "prev" || k === "next") one((at + (k === "next" ? 1 : L.length - 1)) % L.length);
      else if (k === "size") {
        onPhone = !onPhone;
        show();
      } else if (k === "hue") {
        job.hue = b.dataset.h ? JSON.parse(b.dataset.h) : "";
        show();
      } else if (k === "use") use();
    });
    el.addEventListener("change", (e) => {
      const k = e.target.dataset.c, v = e.target.value;
      if (k === "font") {
        if (kindOf(P) === "app") job.face = JSON.parse(v);
        else job.style = v ? Object.assign({}, job.style || { move: "still" }, { font: JSON.parse(v) }) : null;
      } else if (k === "move") job.style = Object.assign({}, job.style || {}, { move: v });
      else if (k === "shape") job.shape = v;
      show();
    });
    addEventListener("keydown", (e) => {
      if (el.hidden) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        at >= 0 ? grid() : close();
      } else if (at >= 0 && !/SELECT/.test(document.activeElement && document.activeElement.tagName) && (e.key === "ArrowRight" || e.key === "ArrowLeft")) one((at + (e.key === "ArrowRight" ? 1 : L.length - 1)) % L.length);
      else if (e.key === "Tab") {
        const f = [...el.querySelectorAll("button,select")].filter((x) => x.offsetParent && !x.disabled), i = f.indexOf(document.activeElement);
        if (f.length && (i < 0 || e.shiftKey && i === 0 || !e.shiftKey && i === f.length - 1)) {
          e.preventDefault();
          f[e.shiftKey ? f.length - 1 : 0].focus();
        }
      }
    }, true);
    let t;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!el.hidden) at < 0 ? size() : show(true);
      }, 150);
    });
  }
  const head = (t, back) => `<div class="gh">${back ? `<button class="gi" data-g="all" aria-label="${esc(T("Back"))}">${BACK}</button>` : ""}<h2>${t}</h2>${back && wide() ? `<button class="gi" data-g="size" aria-label="${esc(onPhone ? T("Computer") : T("Phone"))}">${onPhone ? LAP : PHONE}</button>` : ""}<button class="gi" data-g="shut" aria-label="${esc(T("Close"))}">${SHUT}</button></div>`;
  function size() {
    const w = wide() && kindOf(P) === "site";
    el.querySelectorAll(".gv iframe").forEach((f) => {
      const b = f.parentNode, W = w ? 1280 : 390, k = b.clientWidth / W;
      f.style.width = W + "px";
      f.style.height = Math.ceil(b.clientHeight / k) + "px";
      f.style.transform = `scale(${k})`;
    });
  }
  function grid() {
    at = -1;
    job = null;
    turn++;
    const w = wide() && kindOf(P) === "site", own = kindOf(P) === "site" && ownHue(P);
    el.innerHTML = head(esc(T("Choose a design"))) + `<div class="gs"><div class="gw"><p class="gp">${esc(kindOf(P) === "site" ? T("Your own website in every design. The words, prices and photos stay the same. Tap one to see it large.") : T("Your own app in every design. What it does and what you saved stay the same. Tap one to see it large."))}</p>
  ${own ? `<div class="gt" role="group"><button data-g="mine" aria-pressed="${mine}">${esc(T("My colour"))}</button><button data-g="theirs" aria-pressed="${!mine}">${esc(T("New colours"))}</button></div>` : ""}
  <div class="gg${w ? " g-wide" : ""}">${L.map((c2, i) => `<button class="gc${c2.now ? " g-on" : ""}" data-g="card" data-i="${i}"><span class="gv"></span><span class="gn"><span data-noi18n>${esc(c2.name)}</span>${c2.now ? `<small class="g-now">${esc(T("In use"))}</small>` : c2.fresh ? `<small>${esc(T("New"))}</small>` : ""}</span></button>`).join("")}</div></div></div>`;
    if (eye) eye.disconnect();
    const site = kindOf(P) === "site", jobs = [];
    let busy = false;
    const work = () => {
      if (busy || !jobs.length) return;
      busy = true;
      const b = jobs.shift();
      requestAnimationFrame(() => {
        if (b.isConnected && !b.firstChild && b.dataset.on) {
          const f = document.createElement("iframe");
          f.setAttribute("sandbox", site ? "" : "allow-scripts");
          f.tabIndex = -1;
          f.setAttribute("aria-hidden", "true");
          f.title = "";
          try {
            f.srcdoc = picture(P, L[+b.parentNode.dataset.i].job, small);
          } catch (e) {
            console.warn("kc-styles", e);
          }
          b.appendChild(f);
          size();
        }
        setTimeout(() => {
          busy = false;
          work();
        }, 30);
      });
    };
    eye = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const b = e.target;
        if (e.isIntersecting) {
          b.dataset.on = "1";
          if (!b.firstChild) jobs.push(b);
        } else {
          delete b.dataset.on;
          if (b.firstChild && L.length > 12) b.textContent = "";
        }
      });
      work();
    }, { root: el.querySelector(".gs"), rootMargin: "260px" });
    el.querySelectorAll(".gv").forEach((b) => eye.observe(b));
    const c = el.querySelector('[data-g="shut"]');
    if (c) c.focus({ preventScroll: true });
  }
  function one(i) {
    at = i;
    job = JSON.parse(JSON.stringify(L[i].job));
    if (kindOf(P) === "site" && !job.hue) job.hue = "";
    show();
  }
  const HUE = ["burgundy", "red", "orange", "gold", "green", "teal", "blue", "purple", "magenta", "black"];
  function letters() {
    const o = [], put = (n, v) => {
      if (!o.some((x) => x[0] === n)) o.push([n, v]);
    };
    if (kindOf(P) === "app") {
      const F = KIT().FACES;
      Object.keys(F).forEach((k) => put(k === "plain" ? T("The phone's own letters") : F[k][1].replace(/'/g, ""), k));
      feed.styles.forEach((s) => put(s.font[2], appFace(s.font)));
      return o.map(([n, v]) => [n, JSON.stringify(v)]);
    }
    put(T("The design's own letters"), "");
    feed.styles.forEach((s) => put(s.font[0], JSON.stringify(s.font)));
    return o;
  }
  function show(sizeOnly) {
    const c = L[at], site = kindOf(P) === "site";
    if (!c) return;
    const my = ++turn;
    let html = "";
    try {
      html = picture(P, job, site ? null : small);
    } catch (e) {
      console.warn("kc-styles", e);
    }
    const y = el.querySelector(".gr"), row2 = y ? y.scrollLeft : 0, focus = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset : null, fk = focus && (focus.c ? `[data-c="${focus.c}"]` : focus.g && focus.g !== "card" && focus.g !== "hue" ? `[data-g="${focus.g}"]` : "");
    const same = (a, b) => JSON.stringify(a || "") === JSON.stringify(b || ""), dots = site ? [...ownHue(P) && !HUE.includes(ownHue(P)) ? [ownHue(P)] : [], ...c.job.hue && !same(c.job.hue, ownHue(P)) && !HUE.includes(c.job.hue) ? [c.job.hue] : [], ...HUE] : [...Array.isArray(c.job.hue) ? [c.job.hue] : [], ...Object.keys(KIT().HUES)];
    const paint = (h) => site ? LK.tokens(h, "light").solid : KIT().tokens({ hue: h }).light.accent, name = (h) => typeof h === "string" ? h.replace(/^./, (x) => x.toUpperCase()) : T("Own colour"), opt = (o, v) => o.map(([n, x]) => `<option value="${esc(x)}"${x === v ? " selected" : ""}>${esc(n)}</option>`).join("");
    const F = letters(), fv = site ? job.style && job.style.font ? JSON.stringify(job.style.font) : "" : JSON.stringify(job.face), cinema = site && job.look === "cinema";
    if (fv && !F.some((x) => x[1] === fv)) F.push([site ? job.style.font[0] : Array.isArray(job.face) ? job.face[1].replace(/'/g, "") : String(job.face), fv]);
    const second = site ? `<label>${esc(T("Movement"))}<select data-c="move"${cinema ? " disabled" : ""}>${opt([[T("Still"), "still"], [T("Photos glide"), "drift"], [T("Photos zoom out"), "zoom"], [T("Photos open up"), "open"]], job.style && job.style.move || "still")}</select></label>` : `<label>${esc(T("Corners"))}<select data-c="shape">${opt([[T("Soft"), "soft"], [T("Round"), "round"], [T("Crisp"), "crisp"], [T("Square"), "flat"]], job.shape)}</select></label>`;
    el.innerHTML = head(`<span data-noi18n>${esc(c.name)}</span> ${c.fresh ? `<span class="g-new">${esc(T("New"))}</span>` : ""}`, true) + `<div class="g-one"><div class="g-stage${wide() && onPhone || !site && wide() ? " g-phone" : ""}"></div><div class="gb">
  <div class="gr" role="group" aria-label="${esc(T("Colour"))}">${dots.map((h) => `<button class="g-dot" data-g="hue" data-h='${esc(JSON.stringify(h))}' aria-label="${esc(name(h))}" aria-pressed="${same(h, job.hue || ownHue(P))}"><i style="--c:${paint(h)}"></i></button>`).join("")}</div>
  <div class="g-sel"><label>${esc(T("Letters"))}<select data-c="font"${cinema ? " disabled" : ""}>${opt(F, fv)}</select></label>${second}</div>
  <div class="g-act"><button class="gi" data-g="prev" aria-label="${esc(T("Previous"))}">${PREV}</button><button class="g-use" data-g="use"${c.now && same(job, c.job) ? " disabled" : ""}>${esc(c.now && same(job, c.job) ? T("This is your design now") : T("Use this design"))}</button><button class="gi" data-g="next" aria-label="${esc(T("Next"))}">${NEXT}</button></div></div></div>`;
    const st = el.querySelector(".g-stage"), f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts allow-forms allow-modals");
    f.title = c.name;
    f.srcdoc = html.replace(/<a /g, "<a data-x ").replace(/<\/body>/i, "<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!/^#/.test(a.getAttribute('href')))e.preventDefault()},true)<\/script></body>");
    if (site && wide() && !onPhone && st.clientWidth < 1280) {
      const k = st.clientWidth / 1280;
      f.style.cssText = `width:1280px;height:${st.clientHeight / k}px;transform:scale(${k});transform-origin:0 0;position:absolute;left:0;top:0`;
    }
    st.appendChild(f);
    const r = el.querySelector(".gr");
    if (r) {
      r.scrollLeft = row2;
      const on = r.querySelector("[aria-pressed=true]");
      if (on && !row2) r.scrollLeft = Math.max(0, on.offsetLeft - 60);
    }
    const back = fk && el.querySelector(fk) || el.querySelector(".g-use:not(:disabled)") || el.querySelector('[data-g="next"]');
    if (back && my === turn) back.focus({ preventScroll: true });
  }
  function use() {
    const a = P, c = L[at], j = job;
    if (typeof BUSY !== "undefined" && BUSY[a.id]) {
      toast(T("Code is still working. Try again when it has finished."));
      return;
    }
    let by = false;
    if (kindOf(a) === "site") by = SW().wear(a, Object.assign({ mode: "" }, j));
    else KIT().relook(a, j);
    a.stylesSeen = knows();
    save();
    close();
    renderAgent();
    if (window.kcBrowser && document.getElementById("kcB") && !document.getElementById("kcB").hidden) kcBrowser.refresh();
    toast(by ? T('New design. Changes made in the code itself are not part of it: say "undo" to get them back.') : kindOf(a) === "site" ? T('New design. Say "undo" to go back.') : T("New design. Your data stays the same."));
  }
  async function open() {
    const a = A();
    if (!kindOf(a)) {
      if (typeof toast === "function") toast(T("Build a website or an app first, then you can try designs on it."));
      return false;
    }
    await ready;
    shell();
    P = a;
    mine = true;
    L = cards(a, mine);
    small = {};
    el.setAttribute("aria-label", T("Choose a design"));
    el.hidden = false;
    document.documentElement.style.overflow = "hidden";
    small = await smaller(a);
    if (!el.hidden) grid();
    a.stylesSeen = knows();
    save();
    return true;
  }
  function close() {
    if (!el || el.hidden) return;
    if (eye) eye.disconnect();
    el.hidden = true;
    el.innerHTML = "";
    at = -1;
    const B = document.getElementById("kcB");
    if (!B || B.hidden) document.documentElement.style.overflow = "";
    if (typeof renderAgent === "function") renderAgent();
  }
  const waiting = (a) => seen(a) ? feed.styles.filter((s) => s.since > seen(a) && (!a.site || SW().allowed(a, s.look))).length : 0;
  function row(a) {
    if (!kindOf(a) || a.tool && a.msgs.some((m) => m.app)) return null;
    if (!a.stylesSeen) {
      a.stylesSeen = knows();
    }
    const n = waiting(a), d = document.createElement("div");
    if (n && a.stylesNo !== feed.made) {
      d.className = "kcd-ask";
      d.innerHTML = `<p>${esc(kindOf(a) === "site" ? T("{1} new designs have arrived since you last looked. Do you want to see your website in them?", n) : T("{1} new designs have arrived since you last looked. Do you want to see your app in them?", n))}</p><div class="kcd-all"><button class="k-yes" data-styles="open">${esc(T("Show me"))}</button><button data-styles="no">${esc(T("Not now"))}</button></div>`;
      return d;
    }
    d.className = "kcd-all";
    d.innerHTML = `<button data-styles="open">${esc(T("See all designs"))}</button>`;
    return d;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-styles]");
    if (!b) return;
    if (b.dataset.styles === "no") {
      A().stylesNo = feed.made;
      save();
      renderAgent();
    } else open();
  });
  const before = renderAgent;
  renderAgent = function() {
    const r = before.apply(this, arguments);
    try {
      const a = A(), log = document.getElementById("aLog"), old = log && log.querySelector(".kcs");
      if (old) old.remove();
      if (log && kindOf(a) && !(typeof BUSY !== "undefined" && BUSY[a.id]) && a.mode !== "plan" && a.msgs.length) {
        const d = row(a);
        if (d) {
          d.classList.add("kcs");
          const box = log.querySelector(".kcd");
          if (box) box.appendChild(d);
          else {
            const w = document.createElement("div");
            w.className = "kcd kcs";
            w.appendChild(d);
            log.insertBefore(w, log.querySelector(".aqueue"));
          }
          log.scrollTop = log.scrollHeight;
        }
      }
    } catch (e) {
      console.warn("kc-styles", e);
    }
    return r;
  };
  window.kcStyles = { open, close, brief, ready, feed: () => feed, read, cards, kindOf };
  ready.then(() => {
    try {
      renderAgent();
    } catch (_) {
    }
  });
})();
