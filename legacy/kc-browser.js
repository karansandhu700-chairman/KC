(function() {
  "use strict";
  if (window.__kcBrowser) return;
  window.__kcBrowser = true;
  if (typeof A !== "function") return;
  const DEV = { phone: { w: 390, h: 844 }, tablet: { w: 820, h: 1180 }, laptop: { w: 1280, h: 800 } };
  const MODES = ["phone", "tablet", "laptop", "both"];
  let cur = "index.html", hist = [], size = "phone", land = false, errs = [], el = null, frames = [], nonce = "", lastHtml = "";
  const css = document.createElement("style");
  css.textContent = `
#kcB{--ink:#0e1014;--bar:#15181e;--well:#1d2128;--line:#2a2f39;--tx:#ece8df;--mute:#8d94a1;--gold:#c8a15a;--gold2:#e6cd96;--bad:#ff8a7a;
 position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;background:var(--ink);color:var(--tx);
 font:14px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#kcB[hidden],#kcB [hidden]{display:none!important}
#kcB button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#kcB button:focus-visible,#kcB select:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#kcB .bar{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;background:var(--bar)}
#kcB .ib{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;background:none;border:0;color:var(--mute);transition:color .15s,background .15s}
#kcB .ib:hover{color:var(--tx);background:var(--well)}
#kcB .ib:disabled{opacity:.3;pointer-events:none}
#kcB .ib.on{color:var(--gold2);background:var(--well)}
#kcB svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#kcB .addr{flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:var(--well);border-radius:12px;padding:0 12px;height:38px}
#kcB .addr svg{width:13px;height:13px;stroke:var(--gold);stroke-width:2.2;flex:none}
#kcB .addr select{flex:1;min-width:0;border:0;background:none;font:inherit;font-size:14px;color:var(--tx);appearance:none;-webkit-appearance:none;text-overflow:ellipsis;letter-spacing:.01em}
#kcB .addr select option{background:var(--bar)}
#kcB .tools{display:flex;align-items:center;gap:8px;padding:0 10px 10px;background:var(--bar);border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
#kcB .tools::-webkit-scrollbar{display:none}
#kcB .seg{display:flex;background:var(--ink);border-radius:12px;padding:3px;flex:none;border:1px solid var(--line)}
#kcB .seg button{border:0;background:none;border-radius:8px;padding:6px 12px;font-size:14px;color:var(--mute);display:flex;align-items:center;gap:6px;transition:color .15s,background .15s}
#kcB .seg button svg{width:16px;height:16px;flex:none}#kcB .seg{position:relative}#kcB .seg button{position:relative;z-index:1}
/* only the chosen one says its name, the others wait as pictures */
#kcB .seg button{gap:0}#kcB .seg button span{max-width:0;opacity:0;overflow:hidden;white-space:nowrap}#kcB .seg button.on span{max-width:110px;opacity:1;margin-inline-start:7px}@media (prefers-reduced-motion:no-preference){#kcB .seg button span{transition:max-width .3s cubic-bezier(.22,1,.36,1),opacity .2s,margin .3s cubic-bezier(.22,1,.36,1)}}#kcB .seg .kd-pill{display:none}
#kcB .seg button.on{background:var(--well);color:var(--gold2);box-shadow:inset 0 0 0 1px #c8a15a33}
#kcB .pill{border:1px solid var(--line);border-radius:12px;padding:7px 12px;font-size:14px;background:none;color:var(--mute);flex:none;white-space:nowrap;display:flex;align-items:center;gap:6px}
#kcB .pill:hover{color:var(--tx)}
#kcB .pill.bad{border-color:#ff8a7a55;color:var(--bad)}
#kcB .pill.good{color:#9fd3a8}
#kcB .pill[data-b="errs"]{flex:0 1 auto;min-width:0;overflow:hidden}
#kcB .pill .dot{flex:none}
#kcB .pill .w{min-width:0;overflow:hidden;text-overflow:ellipsis}
#kcB .pill .dot{width:6px;height:6px;border-radius:50%;background:currentColor}
#kcB .stage{flex:1;min-height:0;position:relative;overflow:hidden;
 background:radial-gradient(120% 70% at 50% -10%,#c8a15a1f,transparent 60%),radial-gradient(60% 40% at 50% 105%,#ffffff0a,transparent 70%),var(--ink)}
#kcB .rig{position:absolute;left:50%;top:50%;transform-origin:center center;display:flex;align-items:flex-end;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#kcB .dev{position:relative;flex:none}
#kcB .scr{position:relative;overflow:hidden;background:#fff;display:flex;flex-direction:column}
#kcB .scr iframe{flex:1;min-height:0}
#kcB .sb{flex:none;height:54px;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 34px;background:#fff;color:#000;font:600 16px/1 -apple-system,system-ui,sans-serif;letter-spacing:-.01em}
#kcB .sb svg{width:auto;height:12px;stroke:none;fill:#000}
#kcB .dev.tablet .sb{height:26px;padding:0 22px;font-size:12px}
#kcB .dev.tablet .sb svg{height:10px}
#kcB .dev.phone.land .scr{padding:0 48px;background:#fff}
#kcB .scr iframe{display:block;border:0;width:100%;height:100%;background:#fff}
/* phone: titanium band, glass edge, island, buttons */
#kcB .dev.phone,#kcB .dev.tablet{padding:var(--bz);border-radius:var(--r);
 background:linear-gradient(145deg,#4a4d55,#24262c 30%,#17181c 60%,#3b3e45);
 box-shadow:0 0 0 1.5px #5c606a,inset 0 0 0 2px #0a0a0c,0 40px 80px -20px #000c,0 0 120px -40px #c8a15a40}
#kcB .dev.phone{--bz:13px;--r:62px}
#kcB .dev.tablet{--bz:20px;--r:44px}
#kcB .dev.phone .scr{border-radius:49px}
#kcB .dev.tablet .scr{border-radius:20px}
#kcB .dev.phone::before{content:"";position:absolute;z-index:2;left:50%;top:calc(var(--bz) + 11px);width:122px;height:35px;margin-left:-61px;border-radius:20px;background:#000}
#kcB .dev.phone.land::before{left:calc(var(--bz) + 11px);top:50%;width:35px;height:122px;margin:-61px 0 0}
#kcB .dev.phone::after{content:"";position:absolute;left:-4px;top:170px;width:4px;height:64px;border-radius:2px 0 0 2px;background:#3a3d44;box-shadow:0 84px 0 #3a3d44}
#kcB .dev.phone.land::after{display:none}
/* laptop: lid with bezel and camera, aluminium base */
#kcB .dev.laptop{padding:0 90px}
#kcB .dev.laptop .lid{padding:22px 22px 26px;border-radius:20px 20px 8px 8px;background:#0b0c0f;box-shadow:0 0 0 2px #3c4049,0 40px 90px -30px #000d,0 0 140px -50px #c8a15a40}
#kcB .dev.laptop .lid::before{content:"";position:absolute;left:50%;top:8px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:#22262e;box-shadow:inset 0 0 0 2px #15171c}
#kcB .dev.laptop .scr{border-radius:4px}
#kcB .dev.laptop .base{height:26px;margin:0 -90px;border-radius:2px 2px 20px 20px;background:linear-gradient(#c9ccd3,#9a9ea8 45%,#6d717a);box-shadow:0 30px 50px -10px #000c}
#kcB .dev.laptop .base::before{content:"";display:block;width:200px;height:9px;margin:0 auto;border-radius:0 0 12px 12px;background:#878b94}
#kcB .rig.both .dev.phone{margin-left:-150px;margin-right:-158px;margin-bottom:-10px;transform:scale(.62);transform-origin:left bottom;z-index:3}
#kcB .rig.both.stack{display:block}#kcB .rig.both.stack .dev.phone{position:absolute;margin:0;transform-origin:left top}
#kcB .errs{max-height:30vh;overflow:auto;background:#1a1212;border-bottom:1px solid #ff8a7a33;color:#ffc2b8;font:12px/1.55 ui-monospace,Menlo,monospace;padding:10px 14px;white-space:pre-wrap}
#kcB .errs[hidden]{display:none}
#kcB .fixb{margin-top:10px;border:0;border-radius:12px;padding:8px 14px;background:var(--gold);color:#17130b;font:600 14px/1 -apple-system,system-ui,sans-serif}
/* share preview sheet */
#kcB .kcb-sheet{position:absolute;inset:auto 0 0 0;z-index:5;background:var(--bar);border-top:1px solid var(--line);border-radius:20px 20px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom,0px) + 18px);box-shadow:0 -30px 60px -20px #000a;max-height:80%;overflow:auto;animation:kcBup .3s cubic-bezier(.2,.8,.2,1)}
@keyframes kcBup{from{transform:translateY(30px);opacity:0}}
#kcB .kcb-sheet h3{margin:0 0 4px;font-size:16px;font-weight:600;letter-spacing:-.01em}
#kcB .kcb-sheet .sub{margin:0 0 16px;color:var(--mute);font-size:14px}
#kcB .chat{max-width:380px;margin:0 auto;padding:16px;border-radius:12px;background:#0b141a;background-image:radial-gradient(#ffffff08 1px,transparent 1px);background-size:14px 14px}
#kcB .bub{margin-left:auto;max-width:300px;background:#005c4b;border-radius:12px 2px 12px 12px;padding:4px;color:#e9edef;font-size:14px}
#kcB .card{background:#025144;border-radius:8px;overflow:hidden}
#kcB .card img{display:block;width:100%;max-height:170px;object-fit:cover;background:#033}
#kcB .card .noimg{height:90px;display:grid;place-items:center;color:#8fb5ad;font-size:12px;background:#03443a}
#kcB .card b{display:block;padding:8px 10px 2px;font-size:14px;font-weight:600}
#kcB .card p{margin:0;padding:0 10px 4px;color:#b7cfca;font-size:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#kcB .card small{display:block;padding:0 10px 8px;color:#8fb5ad;font-size:12px}
#kcB .bub .u{display:block;padding:6px 6px 2px;color:#53bdeb;word-break:break-all}
#kcB .tips{list-style:none;margin:16px auto 0;padding:0;max-width:380px;font-size:14px;color:var(--mute)}
#kcB .tips li{display:flex;gap:8px;padding:6px 0;border-top:1px solid var(--line)}
#kcB .tips li::before{content:"";flex:none;width:6px;height:6px;margin-top:6px;border-radius:50%;background:var(--gold)}
#kcB .tips li.ok::before{background:#7fc28b}
@media (max-width:560px){#kcB .pill.ic span{display:none}#kcB .seg button{padding:7px 9px}#kcB .pill.ic{padding:7px 8px}#kcB .tools{gap:4px;padding:0 6px 10px}}
@media (prefers-reduced-motion:reduce){#kcB .rig,#kcB .kcb-sheet{transition:none;animation:none}}
`;
  document.head.appendChild(css);
  const I = {
    back: '<path d="m15 18-6-6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    reload: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 5.5h2"/>',
    tablet: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    laptop: '<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    both: '<rect x="2.5" y="4.5" width="13" height="9" rx="1.2"/><path d="M1.5 17h10"/><rect x="15.5" y="9" width="7" height="12" rx="1.6"/>',
    rotate: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7"/><rect x="8" y="12" width="8" height="9" rx="1.5"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 13v5.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V13"/>',
    looks: '<rect x="3.5" y="3.5" width="7.5" height="10" rx="2"/><rect x="14" y="3.5" width="6.5" height="6" rx="2"/><rect x="3.5" y="16.5" width="7.5" height="4" rx="1.6"/><rect x="14" y="12.5" width="6.5" height="8" rx="2"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24">${I[k]}</svg>`;
  const tr = (s) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  function files() {
    return A().files || {};
  }
  function pages() {
    return Object.keys(files()).filter((n) => /\.html?$/i.test(n)).sort((a, b) => a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b));
  }
  function resolve(from, href) {
    try {
      const u = new URL(href, "https://site.local/" + from);
      return decodeURIComponent(u.pathname.replace(/^\//, "")) || "index.html";
    } catch (_) {
      return null;
    }
  }
  function build(name) {
    const F = files();
    if (F[name] == null) return null;
    let h = (window.buildPageClean || buildPage)(A(), name);
    if (h == null) return null;
    nonce = Math.random().toString(36).slice(2);
    const probe = `<script>(function(){${WIDE_PROBE};var N=${JSON.stringify(nonce)};function s(t,d){try{parent.postMessage({kcB:N,t:t,d:d},"*")}catch(e){}}
window.addEventListener("error",function(e){var t=e.target,u=t&&t.tagName&&(t.src||t.href||"");
if(!e.message&&t&&t.getAttribute&&(t.tagName==="LINK"&&/^(https?:)?\\/\\//.test(u)||!/^(https?:|data:|blob:|\\/\\/)/.test(t.getAttribute("src")||t.getAttribute("href")||"")))return; /* files missing from the project are named by pageFaults */ /* a web font that did not load on this connection is no mistake in the site */
s("err",(e.message||"A file failed to load"+(u?": "+String(u).slice(0,120):""))+(e.lineno?" @@"+e.lineno:""))},true);
window.addEventListener("unhandledrejection",function(e){s("err","Promise: "+((e.reason&&e.reason.message)||e.reason))});
var ce=console.error;console.error=function(){s("err",[].map.call(arguments,String).join(" "));ce.apply(console,arguments)};
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href")||"";
if(/^#/.test(h))return; if(/^(https?:|mailto:|tel:|sms:|whatsapp:)/i.test(h)){a.target="_blank";a.rel="noopener";return;}
e.preventDefault();s("nav",h)},true);
window.addEventListener("load",function(){setTimeout(function(){var w=kcWide();if(w)s("wide",w)},700)});})()<\/script>`;
    const shim = window.kcAppRun && typeof A === "function" ? kcAppRun.shim(A()) : "";
    return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (m) => m + shim + probe) : shim + probe + h;
  }
  const LABEL = { phone: "Phone", tablet: "Tablet", laptop: "Laptop", both: "Laptop + phone" };
  function ui() {
    if (el) return;
    el = document.createElement("div");
    el.id = "kcB";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", tr("Browser preview"));
    el.innerHTML = `<div class="bar"><button class="ib" data-b="close" aria-label="${tr("Close")}">${svg("close")}</button>
    <button class="ib" data-b="back" aria-label="${tr("Back")}">${svg("back")}</button>
    <label class="addr">${svg("lock")}<select aria-label="${tr("Page")}"></select></label>
    <button class="ib" data-b="reload" aria-label="${tr("Reload")}">${svg("reload")}</button></div>
    <div class="tools"><div class="seg" role="tablist" aria-label="${tr("Device")}">${MODES.map((k) => `<button data-s="${k}" role="tab" aria-label="${tr(LABEL[k])}">${svg(k)}<span>${tr(k === "both" ? "Both" : LABEL[k])}</span></button>`).join("")}</div>
    <button class="ib" data-b="rotate" aria-label="${tr("Rotate")}" title="${tr("Rotate")}">${svg("rotate")}</button>
    <button class="pill" data-b="errs"></button>
    <button class="pill ic" data-b="looks" aria-label="${tr("Designs")}">${svg("looks")}<span>${tr("Designs")}</span></button>
    <button class="pill ic" data-b="share" aria-label="${tr("Share preview")}">${svg("share")}<span>${tr("Share preview")}</span></button>
    <button class="pill ic" data-b="tab" aria-label="${tr("New tab")}">${svg("open")}<span>${tr("New tab")}</span></button></div>
    <div class="errs" hidden><div class="et"></div><button class="fixb" data-b="fix">${tr("Ask AI to fix")}</button></div>
    <div class="stage"><div class="rig"></div></div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (e) => {
      const s = e.target.closest("[data-s]");
      if (s) {
        size = s.dataset.s;
        if (size === "laptop" || size === "both") land = false;
        mount();
        paint();
        return;
      }
      const b = e.target.closest("[data-b]");
      if (!b) return;
      const k = b.dataset.b;
      if (k === "close") close();
      else if (k === "back") {
        if (hist.length) {
          cur = hist.pop();
          load();
        }
      } else if (k === "reload") load();
      else if (k === "rotate") {
        land = !land;
        mount();
        paint();
      } else if (k === "errs") {
        const box = el.querySelector(".errs");
        box.hidden = !box.hidden || !errs.length;
      } else if (k === "looks") kcStyles.open();
      else if (k === "share") sharePreview();
      else if (k === "shut") {
        const sh = el.querySelector(".kcb-sheet");
        if (sh) sh.remove();
      } else if (k === "tab") openTab();
      else if (k === "fix") askFix();
    });
    el.querySelector("select").addEventListener("change", (e) => go(e.target.value));
    addEventListener("message", (e) => {
      if (!e.data || e.data.kcB !== nonce || !frames.some((f) => f.contentWindow === e.source)) return;
      if (e.data.t === "err") {
        const m = String(e.data.d).slice(0, 300).replace(/ @@(\d+)$/, (x, n) => errPlace(lastHtml, +n, A()));
        if (!errs.includes(m)) errs.push(m);
        paintErrs();
      } else if (e.data.t === "wide") {
        const m = wideText(e.data.d);
        if (!errs.includes(m)) errs.push(m);
        paintErrs();
      } else if (e.data.t === "nav") {
        const f = resolve(cur, e.data.d);
        if (f && files()[f] != null) go(f);
        else {
          errs.push(tr("Link goes to a page that doesn't exist yet: ") + e.data.d);
          paintErrs();
        }
      }
    });
    addEventListener("resize", () => {
      if (!el.hidden) fit();
    });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el && !el.hidden) {
        const sh = el.querySelector(".kcb-sheet");
        if (sh) sh.remove();
        else close();
      }
    });
  }
  function paintErrs() {
    const b = el.querySelector('[data-b="errs"]'), box = el.querySelector(".errs");
    b.className = "pill " + (errs.length ? "bad" : "good");
    b.innerHTML = `<span class="dot"></span><span class="w">` + (errs.length ? `${errs.length} ${tr(errs.length === 1 ? "error" : "errors")}` : tr("No errors")) + "</span>";
    box.querySelector(".et").textContent = errs.join("\n");
    if (!errs.length) box.hidden = true;
    const w = b.querySelector(".w");
    b.setAttribute("aria-label", w.textContent);
    if (w.scrollWidth > w.clientWidth) w.textContent = errs.length ? String(errs.length) : "\u2713";
  }
  function devHtml(kind) {
    const d = DEV[kind], l = land && kind !== "laptop", w = l ? d.h : d.w, h = l ? d.w : d.h;
    const bar = kind !== "laptop" && !l ? `<div class="sb" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 64 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/><path d="M30 3.2a9 9 0 0 1 11 0l-1.5 1.6a7 7 0 0 0-8 0zM32.3 5.8a5.5 5.5 0 0 1 6.4 0L35.5 9z"/><rect x="46" y="1" width="16" height="10" rx="3" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="48" y="3" width="12" height="6" rx="1.5"/><rect x="62.6" y="4" width="1.4" height="4" rx=".7" fill-opacity=".4"/></svg></div>` : "";
    const scr = `<div class="scr" style="width:${w}px;height:${h}px">${bar}<iframe title="${tr("Your site")} (${tr(LABEL[kind])})" sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-popups-to-escape-sandbox"></iframe></div>`;
    return kind === "laptop" ? `<div class="dev laptop"><div class="lid" style="position:relative">${scr}</div><div class="base"></div></div>` : `<div class="dev ${kind}${l ? " land" : ""}">${scr}</div>`;
  }
  function mount() {
    const rig = el.querySelector(".rig");
    rig.className = "rig" + (size === "both" ? " both" : "");
    rig.innerHTML = size === "both" ? devHtml("laptop") + devHtml("phone") : devHtml(size);
    frames = [...rig.querySelectorAll("iframe")];
    frames.forEach((f) => {
      f.srcdoc = lastHtml;
    });
    fit();
  }
  function paint() {
    el.querySelectorAll("[data-s]").forEach((b) => {
      const on = b.dataset.s === size;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on);
    });
    el.querySelector('[data-b="looks"]').hidden = !(window.kcStyles && kcStyles.kindOf(A()));
    const r = el.querySelector('[data-b="rotate"]');
    r.hidden = size === "laptop" || size === "both";
    r.classList.toggle("on", land);
  }
  function fit() {
    const stage = el.querySelector(".stage"), rig = el.querySelector(".rig");
    rig.style.transform = "none";
    rig.style.height = "";
    const two = size === "both" && stage.clientHeight > stage.clientWidth * 1.1;
    rig.classList.toggle("stack", two);
    if (two) {
      const [L, P] = rig.children, sL = (stage.clientWidth - 24) / L.offsetWidth, gap = 16 / sL, sP = Math.min(1, (stage.clientWidth - 40) / P.offsetWidth, (stage.clientHeight - 44 - L.offsetHeight * sL) / P.offsetHeight), k = sP / sL;
      P.style.transform = `scale(${k})`;
      P.style.top = L.offsetHeight + gap + "px";
      P.style.left = (L.offsetWidth - P.offsetWidth * k) / 2 + "px";
      rig.style.height = L.offsetHeight + gap + P.offsetHeight * k + "px";
      rig.style.transform = `translate(-50%,-50%) scale(${sL})`;
      return;
    }
    const ph = rig.querySelector(".dev.phone");
    if (ph) ph.style.cssText = "";
    const W = rig.offsetWidth, H = rig.offsetHeight, pad = size === "phone" && !land ? 28 : 40;
    const sc = Math.min(1, (stage.clientWidth - pad) / W, (stage.clientHeight - pad) / H);
    rig.style.transform = `translate(-50%,-50%) scale(${sc})`;
  }
  function load() {
    const html = build(cur);
    const sel = el.querySelector("select"), list = pages();
    sel.innerHTML = list.map((n) => `<option value="${n.replace(/"/g, "&quot;")}"${n === cur ? " selected" : ""}>preview.kc/${n === "index.html" ? "" : n}</option>`).join("");
    el.querySelector('[data-b="back"]').disabled = !hist.length;
    errs = files()[cur] != null ? pageFaults(A(), cur) : [];
    paintErrs();
    lastHtml = html == null ? `<p style="font:16px system-ui,sans-serif;padding:24px">${tr("This page doesn't exist yet.")}</p>` : html;
    mount();
    paint();
  }
  function sharePreview() {
    const old = el.querySelector(".kcb-sheet");
    if (old) {
      old.remove();
      return;
    }
    const doc = new DOMParser().parseFromString(files()[cur] || "", "text/html");
    const meta = (n) => {
      const m = doc.querySelector(`meta[property="${n}"],meta[name="${n}"]`);
      return m ? (m.getAttribute("content") || "").trim() : "";
    };
    const title = meta("og:title") || (doc.title || "").trim(), desc = meta("og:description") || meta("description"), img = meta("og:image");
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const imgOk = /^https:\/\//i.test(img);
    const tips = [
      [!!title, title ? tr("Title is set") : tr("Add a <title> so the link has a name")],
      [!!desc, desc ? tr("Description is set") : tr('Add <meta name="description"> so people know what it is')],
      [imgOk, imgOk ? tr("Picture is set") : img ? tr("og:image must be a full https:// link to show") : tr('Add <meta property="og:image"> with a 1200\xD7630 picture')]
    ];
    const sh = document.createElement("div");
    sh.className = "kcb-sheet";
    sh.setAttribute("role", "dialog");
    sh.setAttribute("aria-label", tr("Share preview"));
    sh.innerHTML = `<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1"><h3>${tr("Share preview")}</h3><p class="sub">${tr("How the link to this page looks when you send it in a chat. Read from your page's own tags.")}</p></div>
    <button class="ib" data-b="shut" aria-label="${tr("Close")}">${svg("close")}</button></div>
    <div class="chat"><div class="bub"><div class="card">${imgOk ? `<img alt="" loading="lazy" decoding="async" src="${esc(img)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=noimg>${esc(tr("Picture could not load"))}</div>'">` : `<div class="noimg">${tr("No picture")}</div>`}
      <b>${esc(title || tr("Untitled page"))}</b>${desc ? `<p>${esc(desc)}</p>` : ""}<small>your-site.puter.site</small></div><span class="u">https://your-site.puter.site/${cur === "index.html" ? "" : esc(cur)}</span></div></div>
    <ul class="tips">${tips.map(([ok, t]) => `<li class="${ok ? "ok" : ""}">${esc(t)}</li>`).join("")}</ul>`;
    el.querySelector(".stage").appendChild(sh);
  }
  function askFix() {
    const inp = document.getElementById("aIn"), go2 = document.getElementById("aGo");
    if (!inp || !go2 || !errs.length) return;
    const msg = "The page " + cur + " shows these errors in the browser preview. Find the cause and fix them:\n" + errs.slice(0, 5).join("\n");
    close();
    inp.value = msg;
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    go2.click();
  }
  function go(name) {
    if (name === cur) return load();
    hist.push(cur);
    cur = name;
    load();
  }
  function openTab() {
    const html = build(cur);
    if (html == null) return;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const w = window.open(url, "_blank", "noopener");
    if (!w && typeof toast === "function") toast(tr("Allow pop-ups to open it in a new tab."));
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
  }
  function open(page) {
    if (!pages().length) {
      if (typeof toast === "function") toast(tr("No page yet. Ask Code to build one."));
      return false;
    }
    ui();
    hist = [];
    cur = page && files()[page] != null ? page : files()["index.html"] != null ? "index.html" : pages()[0];
    el.hidden = false;
    document.documentElement.style.overflow = "hidden";
    land = false;
    load();
    return true;
  }
  function close() {
    if (!el) return;
    el.hidden = true;
    const sh = el.querySelector(".kcb-sheet");
    if (sh) sh.remove();
    frames.forEach((f) => {
      f.srcdoc = "";
    });
    document.documentElement.style.overflow = "";
  }
  window.kcBrowser = { open, close, refresh: () => {
    if (el && !el.hidden) load();
  } };
})();
