(function() {
  "use strict";
  if (window.kcTool) return;
  const T = (s, ...a) => {
    try {
      return window.kcI18n ? kcI18n.t(s, ...a) : s;
    } catch (_) {
      return s;
    }
  }, esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const css = document.createElement("style");
  css.textContent = `
.ktb{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 4px}
html:root body .ktb button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;border:1px solid var(--kd-rule,var(--line));background:none;color:var(--kd-text,var(--text));font:inherit;font-size:16px;font-weight:600;line-height:1.2;cursor:pointer}
html:root body .ktb button.on{border-color:transparent;background:var(--kd-gold,#cda650);color:#14110a}
.ktb svg,#kcTool svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#kcTool{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;display:flex;flex-direction:column;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text))}
#kcTool[hidden]{display:none}
#kcTool header{display:flex;align-items:center;gap:4px;flex:none;padding:calc(env(safe-area-inset-top,0px) + 4px) 8px 4px;border-bottom:1px solid var(--kd-line,var(--line))}
#kcTool header b{flex:1;min-width:0;font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html:root body #kcTool header button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;height:44px;padding:0 10px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer}
html:root body #kcTool header button[hidden]{display:none}
#kcTool button:focus-visible,.ktb button:focus-visible{outline:2px solid var(--kd-gold,#cda650);outline-offset:2px}
#kcTool iframe{flex:1;min-height:0;width:100%;border:0;background:#fff}
[dir=rtl] #kcTool .back svg{transform:scaleX(-1)}
@media (prefers-reduced-motion:no-preference){#kcTool:not([hidden]){animation:ktin .32s cubic-bezier(.22,1,.36,1)}@keyframes ktin{from{transform:translateY(24px);opacity:0}}}`;
  document.head.append(css);
  const I = { back: '<path d="m14.5 5-7 7 7 7"/>', share: '<path d="M12 3.5v11M8 7.2l4-3.7 4 3.7"/><path d="M6.5 11.5h-1v8.5h13v-8.5h-1"/>', open: '<path d="M4.5 9V4.5H9M19.5 9V4.5H15M4.5 15v4.5H9M19.5 15v4.5H15"/>' }, svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  let el = null, from = null;
  function shell() {
    if (el) return el;
    el = document.createElement("div");
    el.id = "kcTool";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = `<header><button type="button" class="back">${svg("back")}</button><b dir="auto" data-noi18n></b><button type="button" class="sh"></button></header>`;
    el.querySelector(".back").onclick = close;
    el.querySelector(".sh").onclick = () => share();
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    });
    document.body.append(el);
    return el;
  }
  const nameOf = (a) => {
    const h = String(a.files["index.html"] || ""), m = /<title>([^<]{1,80})<\/title>/i.exec(h), d = document.createElement("textarea");
    d.innerHTML = m ? m[1] : a.title || "";
    return d.value;
  };
  function open(a) {
    a = a || A();
    const h = buildPage(a);
    if (h == null) return false;
    shell();
    from = document.activeElement;
    const n = nameOf(a), can = !!(a.tool && a.tool.share);
    el.setAttribute("aria-label", n);
    el.querySelector("header b").textContent = n;
    el.querySelector(".back").setAttribute("aria-label", T("Back"));
    const s = el.querySelector(".sh");
    s.hidden = !can;
    s.innerHTML = svg("share") + esc(T("Share"));
    const old = el.querySelector("iframe");
    if (old) old.remove();
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads");
    f.setAttribute("allow", "web-share; clipboard-write");
    f.title = n;
    f.srcdoc = typeof noFree === "function" ? noFree(h) : h;
    el.append(f);
    el.hidden = false;
    document.documentElement.style.overflow = "hidden";
    el.querySelector(".back").focus({ preventScroll: true });
    return true;
  }
  function close() {
    if (!el || el.hidden) return;
    el.hidden = true;
    const f = el.querySelector("iframe");
    if (f) f.remove();
    document.documentElement.style.overflow = "";
    try {
      if (from && from.isConnected) from.focus({ preventScroll: true });
    } catch (_) {
    }
  }
  async function same(a) {
    const t = a.tool;
    if (!t || !window.kcReady) return null;
    const look = a.look || t.look, R = await kcReady.make(t.idea, {}, { lang: t.lang || "en", config: t.config, look, words: t.words, url: t.url, made: t.made, id: a.id });
    if (!R) return null;
    const flat = (s) => String(s || "").replace(/\s+/g, "");
    return ["index.html", "script.js"].every((f) => flat(R.files[f]).replace(/<link[^>]*fonts\.googleapis[^>]*>/, "") === flat(a.files[f]).replace(/<link[^>]*fonts\.googleapis[^>]*>/, "")) && flat(R.files["style.css"]) === flat(a.files["style.css"]) ? R : null;
  }
  const pro = () => {
    try {
      return !!(window.kcPlan && kcPlan.pro() && !kcPlan.inTrial());
    } catch (_) {
      return false;
    }
  };
  async function share(a) {
    a = a || A();
    const n = nameOf(a);
    let url = "";
    try {
      await Promise.all([appKit(), toolKit()]);
      const R = await same(a);
      if (R) url = await kcReady.link(Object.assign({}, R, { extra: a.tool.extra }), { made: a.tool.made !== false || !pro() });
    } catch (_) {
    }
    if (!url) {
      if (window.kcShareSite) return kcShareSite();
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({ title: n, url });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied. Paste it into a chat, a post or your profile.");
    } catch (_) {
      prompt(T("Copy this link"), url);
    }
  }
  function row(a) {
    const d = document.createElement("div");
    d.className = "ktb";
    d.innerHTML = `<button type="button" class="on" data-t="open">${svg("open")}${esc(T("Open"))}</button>` + (a.tool.share ? `<button type="button" data-t="share">${svg("share")}${esc(T("Share"))}</button>` : "") + `<button type="button" data-styles="open">${esc(T("Change the look"))}</button>`;
    d.onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (b) b.dataset.t === "open" ? open(a) : share(a);
    };
    return d;
  }
  window.kcTool = { pro, open, close, share, row, same };
})();
