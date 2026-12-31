(function() {
  "use strict";
  if (window.kcWork) return;
  const $ = (s, r) => (r || document).querySelector(s), E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const T = (s, ...a) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s, ...a) : s;
    } catch (_) {
      return s;
    }
  };
  const css = `
.kw{max-width:var(--kd-col);margin:22px auto 0;padding:0 12px;box-sizing:border-box}@media (min-width:760px){html:root body .kd-home .kw{margin-inline:max(20px,calc((100% - var(--kd-col))/2));padding:0;width:auto;max-width:var(--kd-col)}}
.kw-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 6px}.kw-h h2{margin:0;font-size:18px;font-weight:600;line-height:1.25;color:var(--kd-text)}
html:root body .kw-h button{min-height:44px;padding:0 4px;border:0;background:none;color:var(--kd-mark);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.kw-r{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;margin-inline:-12px;padding:1px 12px 6px}.kw-r::-webkit-scrollbar{display:none}.kw-r .kw-c{flex:0 0 168px;scroll-snap-align:center}
html:root body .kw-c{display:block;min-width:0;padding:0;border:0;border-radius:12px;background:var(--kd-plate);color:var(--kd-text);text-align:start;font:inherit;cursor:pointer;overflow:hidden;box-shadow:0 0 0 1px var(--kd-line)}
.kw-c:focus-visible{outline:2px solid var(--kd-gold);outline-offset:2px}
.kw-v{display:block;position:relative;overflow:hidden;background:var(--kd-hover);pointer-events:none}.kw-v::before{content:"";display:block;padding-top:75%}
.kw-v>*{position:absolute;top:0;left:0;margin:0;transform-origin:0 0}.kw-v>img,.kw-v>video{width:100%;height:100%;object-fit:cover}.kw-v>iframe{border:0;background:#fff}
.kw-v>.kd-pic{top:auto;left:0;right:0;bottom:-4px;height:84%;text-align:center}.kw-v>.kd-pic img{display:inline-block}
.kw-v>svg{width:100%;height:100%}.kw-v .kpp{min-height:360px}.kw-v .kpx{max-height:none;overflow:visible}.kw-v .kpr{overflow:visible;padding:0;border-radius:0}.kw-v .kps{flex:0 0 100%;border:0;border-radius:0}
.kw-c b{display:block;overflow:hidden;padding:9px 11px 0;font-size:14px;font-weight:600;line-height:1.35;white-space:nowrap;text-overflow:ellipsis}.kw-c small{display:block;padding:0 11px 10px;color:var(--kd-soft);font-size:12px;line-height:1.5}
.kw-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}@media (min-width:700px){.kw-g{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}#kcWork .card{max-width:860px}}
#kcWork .bd{padding:4px 16px calc(24px + env(safe-area-inset-bottom,0px))}#kcWork .kw-none{margin:16px 0;font-size:16px;line-height:1.5;color:var(--kd-soft)}#kcWork .kw-more{margin-top:16px}
#kcWork .kw-f{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-inline:-16px;padding:2px 16px}#kcWork .kw-f::-webkit-scrollbar{display:none}
html:root body #kcWork .kw-f button{flex:none;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--kd-rule);background:none;color:var(--kd-text);font:inherit;font-size:14px;font-weight:500;cursor:pointer}html:root body #kcWork .kw-f button[aria-pressed=true]{background:var(--kd-text);border-color:var(--kd-text);color:var(--kd-ground)}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.kw-c img{transition:transform .4s var(--kd-ease)}.kw-c:hover .kw-v>img{transform:scale(1.03)}}`;
  {
    const st = document.createElement("style");
    st.textContent = css;
    document.head.append(st);
  }
  function when(t) {
    if (!t) return "";
    const l = document.documentElement.lang || "en", day = (x) => {
      const d = new Date(x);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    }, n = Math.round((day(t) - day(Date.now())) / 864e5);
    try {
      if (n > -7 && window.Intl && Intl.RelativeTimeFormat) {
        const s = new Intl.RelativeTimeFormat(l, { numeric: "auto" }).format(n, "day");
        if (s) return s.charAt(0).toLocaleUpperCase(l) + s.slice(1);
      }
    } catch (_) {
    }
    try {
      return new Date(t).toLocaleDateString(l, { day: "numeric", month: "short" });
    } catch (_) {
      return new Date(t).toDateString();
    }
  }
  const card = (w, i) => `<button type="button" class="kw-c" data-w="${i}"><span class="kw-v kpv" style="margin:0;max-width:none" aria-hidden="true"></span><b dir="auto" data-noi18n>${E(w.name || T("Untitled page"))}</b><small>${E(when(w.t))}</small></button>`;
  const jobs = [];
  let busy = false;
  function work() {
    if (busy || !jobs.length) return;
    busy = true;
    const [b, w] = jobs.shift();
    requestAnimationFrame(() => {
      Promise.resolve(b.isConnected && !b.firstChild ? draw(b, w) : 0).catch(() => instead(b, w)).then(() => setTimeout(() => {
        busy = false;
        work();
      }, 20));
    });
  }
  const eye = window.IntersectionObserver ? new IntersectionObserver((l) => {
    l.forEach((x) => {
      if (!x.isIntersecting) return;
      eye.unobserve(x.target);
      jobs.push([x.target, x.target.__w]);
    });
    work();
  }, { rootMargin: "200px" }) : null;
  const show = (root, L) => root.querySelectorAll("[data-w]").forEach((b) => {
    const v = $(".kw-v", b);
    v.__w = L[+b.dataset.w];
    b.onclick = () => open(v.__w);
    if (eye) eye.observe(v);
    else {
      jobs.push([v, v.__w]);
      work();
    }
  });
  const instead = (b, w) => {
    const [c, p] = w.k === "file" ? ["pink", "binder"] : w.k === "site" ? ["green", "site"] : ["coral", "image"];
    b.textContent = "";
    b.classList.add("kd-w-" + c);
    b.style.background = "var(--w)";
    b.innerHTML = window.kcDesign ? kcDesign.pic(p) : "";
  };
  const scale = (b, x, W) => {
    const k = b.clientWidth / W;
    x.style.width = W + "px";
    x.style.maxWidth = "none";
    x.style.transform = "scale(" + k + ")";
    return k;
  };
  async function draw(b, w) {
    const m = w.m;
    if (!b.clientWidth) return;
    if (w.k === "site") {
      const h = w.html != null ? FENCE + noFree(w.html) : noFree(await pageOf(w.a));
      const f = document.createElement("iframe");
      f.setAttribute("sandbox", "");
      f.tabIndex = -1;
      f.title = "";
      const k = scale(b, f, 390);
      f.style.height = Math.ceil(b.clientHeight / k) + "px";
      f.srcdoc = h;
      b.append(f);
      return;
    }
    if (m.image) {
      const i = new Image();
      i.alt = "";
      i.decoding = "async";
      i.onerror = () => instead(b, w);
      i.src = m.image;
      b.append(i);
      return;
    }
    if (m.video) {
      const v2 = document.createElement("video");
      v2.muted = true;
      v2.playsInline = true;
      v2.preload = "metadata";
      v2.onerror = () => instead(b, w);
      v2.src = m.video;
      b.append(v2);
      return;
    }
    if (m.logo) {
      const K = await logoMaker(), L = m.logo;
      b.innerHTML = K.svg(L, L.mine || K.six(L)[0], { square: true, bg: true });
      return;
    }
    const P = m.file.text ? await kcPaperLoad() : null;
    if (!P) return instead(b, w);
    const v = P.view(m.file, {}), r = $(".kpr", v), x = r || $(".kpp,.kpx,.kpz", v);
    if (!x) return instead(b, w);
    x.removeAttribute("tabindex");
    if (r) {
      while (r.children.length > 1) r.lastChild.remove();
      r.style.width = "100%";
      r.style.setProperty("--u", (b.clientWidth / 100).toFixed(3) + "px");
    } else scale(b, x, x.matches(".kpp") ? 430 : 360);
    b.append(x);
  }
  const FENCE = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' data:; img-src data: blob:; font-src data:">`;
  async function pageOf(a) {
    if (a.site && typeof siteWork === "function") await siteWork();
    const h = buildPage(a);
    if (h == null) throw new Error("no page");
    return h;
  }
  function open(w) {
    const s = $("#kcWork");
    if (s) s.classList.remove("show");
    try {
      closeSide();
    } catch (_) {
    }
    if (w.a) {
      document.getElementById("agentBtn").click();
      if (window.__codex && __codex.switchTo(w.a.id)) __codex.showChat();
      if (w.a.tool) Promise.all([appKit(), toolView()]).then(() => {
        if (A() === w.a && window.kcTool) kcTool.open(w.a);
      });
      return;
    }
    kcDesign.goTo(w.c, w.i);
    if (w.html != null) setTimeout(() => openArtifact(w.i, w.n), 60);
  }
  function strip(e) {
    if (!e || $(".kw", e)) return;
    const L = kcDesign.works().slice(0, 8);
    if (!L.length) return;
    const d = document.createElement("section");
    d.className = "kw";
    d.innerHTML = `<div class="kw-h"><h2>${E(T("Your work"))}</h2><button type="button">${E(T("See all"))}</button></div><div class="kw-r">${L.map(card).join("")}</div>`;
    $(".kw-h button", d).onclick = page;
    const x = $(".kx", e);
    x ? e.insertBefore(d, x) : e.append(d);
    show(d, L);
  }
  const KINDS = [["", "All"], ["file", "Files"], ["image", "Images"], ["site", "Websites and apps"]];
  let kind = "", many = 24;
  function page() {
    let s = $("#kcWork");
    if (!s) {
      s = document.createElement("div");
      s.className = "sheet";
      s.id = "kcWork";
      document.body.append(s);
      s.addEventListener("click", (e) => {
        if (e.target === s || e.target.closest("[data-close]")) s.classList.remove("show");
      });
      s.addEventListener("keydown", (e) => {
        if (e.key === "Escape") s.classList.remove("show");
      });
    }
    kind = "";
    many = 24;
    s.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${E(T("Your work"))}"><div class="hd"><b>${E(T("Your work"))}</b><button class="iconbtn" data-close aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"></div></div>`;
    list(s);
    openSheet("#kcWork");
  }
  function list(s) {
    const all = kcDesign.works(), L = all.filter((w) => !kind || w.k === kind), have = KINDS.filter((k) => !k[0] || all.some((w) => w.k === k[0])), bd = $(".bd", s);
    if (!all.length) {
      bd.innerHTML = kcDesign.scene("cabinet", "pink", T("What you make with KC is kept here: documents, pictures, websites.")) + `<button type="button" class="btn" style="margin-top:16px">${E(T("Make something"))}</button>`;
      $(".btn", bd).onclick = () => {
        s.classList.remove("show");
        try {
          closeSide();
        } catch (_) {
        }
        document.getElementById("newChat").click();
      };
      return;
    }
    bd.innerHTML = (have.length > 2 ? `<div class="kw-f" role="group">${have.map((k) => `<button type="button" data-k="${k[0]}" aria-pressed="${k[0] === kind}">${E(T(k[1]))}</button>`).join("")}</div>` : "") + `<div class="kw-g">${L.slice(0, many).map(card).join("")}</div>` + (L.length > many ? `<button type="button" class="btn ghost kw-more">${E(T("Show more"))}</button>` : "") + `<p class="kw-none" style="font-size:14px">${E(T("Kept on this device. It goes when you delete its chat."))}</p>`;
    bd.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => {
      kind = b.dataset.k;
      many = 24;
      list(s);
      const n = $(`[data-k="${kind}"]`, s);
      if (n) n.focus({ preventScroll: true });
    });
    const more = $(".kw-more", bd);
    if (more) more.onclick = () => {
      many += 24;
      list(s);
    };
    show(bd, L);
  }
  window.kcWork = { page, strip, when };
})();
