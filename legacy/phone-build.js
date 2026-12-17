(() => {
  "use strict";
  if (window.__kcPhoneBuild) return;
  window.__kcPhoneBuild = true;
  const $ = (s) => document.querySelector(s);
  const t = (s) => window.kcI18n ? window.kcI18n.t(s) : s;
  const css = document.createElement("style");
  css.textContent = `
#kcSym{display:flex;gap:6px;overflow-x:auto;padding:6px 12px;border-top:1px solid var(--line);background:var(--panel);scrollbar-width:none;flex:none}
#kcSym::-webkit-scrollbar{display:none}
#kcSym button{flex:none;min-width:38px;height:36px;padding:0 10px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--text);font:600 15px ui-monospace,Menlo,Consolas,monospace}
#kcSym button:active{transform:scale(.94)}
#kcSym .run{background:#1f9d55;border-color:#1f9d55;color:#fff;font-family:inherit;font-size:14px}
#kcRunOut{display:none;margin:0 12px 10px;max-height:34vh;overflow:auto;border-radius:10px;background:#0f1117;color:#d7f7d0;font:12.5px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:10px 12px;white-space:pre-wrap;flex:none}
#kcRunOut.show{display:block}
#kcRunOut .e{color:#ff8f8f}
.kc-share-site{background:#1f9d55!important;border-color:#1f9d55!important;color:#fff!important;font-weight:700}
.kc-starters{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:16px auto 0;max-width:520px}
.kc-starters button{border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:999px;padding:9px 14px;font-size:14px}
.kc-starters p{width:100%;text-align:center;color:var(--muted);font-size:13px;margin:0 0 2px}`;
  document.head.appendChild(css);
  const SYMS = ["Tab", "{", "}", "(", ")", "[", "]", "<", ">", "/", "=", '"', "'", ";", ":", ".", ",", "+", "-", "*", "!", "&", "|", "$", "#", "_", "`"];
  function insert(ed, txt) {
    var _a, _b;
    const a = (_a = ed.selectionStart) != null ? _a : ed.value.length, b = (_b = ed.selectionEnd) != null ? _b : a;
    ed.focus();
    ed.setRangeText(txt, a, b, "end");
    ed.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function mountBar() {
    const ed = $("#aEd");
    if (!ed || $("#kcSym")) return;
    const bar = document.createElement("div");
    bar.id = "kcSym";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", t("Code symbols"));
    const run = document.createElement("button");
    run.type = "button";
    run.className = "run";
    run.textContent = "\u25B6 " + t("Run");
    run.onclick = runFile;
    bar.appendChild(run);
    for (const s of SYMS) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = s === "Tab" ? "\u21E5" : s;
      b.setAttribute("aria-label", s);
      b.addEventListener("pointerdown", (e) => e.preventDefault());
      b.onclick = () => insert(ed, s === "Tab" ? "  " : s);
      bar.appendChild(b);
    }
    const out = document.createElement("div");
    out.id = "kcRunOut";
    out.setAttribute("aria-live", "polite");
    ed.after(bar);
    bar.after(out);
    syncRun();
  }
  function selName() {
    try {
      return typeof A === "function" && A().sel || "";
    } catch (_) {
      return "";
    }
  }
  function syncRun() {
    const r = $("#kcSym .run");
    if (!r) return;
    const n = selName();
    const d = /\.(m?js)$/i.test(n) || /\.html?$/i.test(n) ? "" : "none", x = "\u25B6 " + (/\.html?$/i.test(n) ? t("Preview") : t("Run"));
    if (r.style.display !== d) r.style.display = d;
    if (r.textContent !== x) r.textContent = x;
  }
  function runFile() {
    const n = selName(), ed = $("#aEd"), out = $("#kcRunOut");
    if (!ed || !out) return;
    if (/\.html?$/i.test(n)) {
      if (typeof openPreview === "function") openPreview();
      return;
    }
    out.innerHTML = "";
    out.classList.add("show");
    const line = (txt, err) => {
      const d = document.createElement("div");
      if (err) d.className = "e";
      d.textContent = txt;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
    };
    line("$ node " + (n || "script.js"));
    const pre = `(()=>{for(const k of ["indexedDB","caches"]){try{Object.defineProperty(self,k,{value:undefined})}catch(_){}}
const send=(k,a)=>postMessage({k,a:a.map(x=>{try{return typeof x==="string"?x:JSON.stringify(x)}catch(_){return String(x)}}).join(" ")});
["log","info","warn","error"].forEach(k=>{console[k]=(...a)=>send(k,a)});
self.addEventListener("unhandledrejection",e=>send("error",[String(e.reason)]));})();
`;
    const url = URL.createObjectURL(new Blob([pre + ed.value + "\n;setTimeout(()=>postMessage({k:'done'}),30);"], { type: "text/javascript" }));
    let w;
    try {
      w = new Worker(url);
    } catch (e) {
      line(String(e), true);
      URL.revokeObjectURL(url);
      return;
    }
    let got = false, done = false;
    const stop = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      w.terminate();
      URL.revokeObjectURL(url);
    };
    w.onmessage = (e) => {
      const d = e.data || {};
      if (d.k === "done") {
        if (!got) line("(no output)");
        line("\u2713 " + t("Finished"));
        stop();
        return;
      }
      got = true;
      line(d.a, d.k === "error");
    };
    w.onerror = (e) => {
      e.preventDefault();
      line((e.message || "Error") + (e.lineno ? " (line " + Math.max(1, e.lineno - 4) + ")" : ""), true);
      stop();
    };
    const timer = setTimeout(() => {
      line(t("Stopped after 5 seconds."), true);
      stop();
    }, 5e3);
  }
  function siteName() {
    const h = typeof buildPage === "function" && (window.buildPageClean || buildPage)() || "";
    const m = h.match(/<title>([^<]{1,60})<\/title>/i);
    return ((m ? m[1] : "my-site").trim().toLowerCase().replace(/[^a-z0-9\u0080-￿]+/gi, "-").replace(/^-|-$/g, "") || "my-site") + ".html";
  }
  async function shareSite() {
    const h = typeof buildPage === "function" ? (window.buildPageClean || buildPage)() : null;
    if (h == null) {
      (window.toast || alert)(t("No index.html yet"));
      return;
    }
    const name = siteName(), file = new File([h], name, { type: "text/html" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
    (window.toast || (() => {
    }))(t("Saved. Send the file to anyone: it opens in any browser."));
  }
  function mountShare() {
    const c = $("#preview .preview-controls");
    if (!c || c.querySelector(".kc-share-site")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "kc-share-site";
    b.textContent = t("Share site");
    b.onclick = shareSite;
    c.prepend(b);
  }
  const STARTERS = [
    ["Shop website", "Build a website for my shop with a menu and a WhatsApp order button", '<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5"/>'],
    ["Portfolio", "Make a one-page portfolio with my photo, skills and contact", '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],
    ["Quiz game", "Make a quiz game with 10 questions and a score", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>'],
    ["To-do app", "Build a to-do list app that saves on this phone", '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>'],
    ["Invitation", "Make a birthday invitation page with a countdown", '<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M12 10v11M3 14h18M12 10c-2-4-6-4-6-1.5S10 10 12 10zm0 0c2-4 6-4 6-1.5S14 10 12 10z"/>']
  ];
  function mountStarters() {
    const e = document.querySelector("#agent .ahempty");
    if (!e || e.querySelector(".kc-starters")) return;
    const box = document.createElement("div");
    box.className = "kc-starters lx-bento";
    const p = document.createElement("p");
    p.textContent = t("No computer needed. Try one:");
    box.appendChild(p);
    for (const [name, s, ico] of STARTERS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lx-tile";
      b.innerHTML = '<i><svg viewBox="0 0 24 24">' + ico + "</svg></i><b></b><span></span>";
      b.querySelector("b").textContent = t(name);
      b.querySelector("span").textContent = t(s);
      b.onclick = () => {
        const i = $("#aHIn") || $("#aIn");
        if (!i) return;
        i.value = t(s);
        i.dispatchEvent(new Event("input", { bubbles: true }));
        i.focus();
      };
      box.appendChild(b);
    }
    e.appendChild(box);
  }
  let queued = false;
  function tick() {
    queued = false;
    mountBar();
    mountShare();
    mountStarters();
    syncRun();
  }
  new MutationObserver(() => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(tick);
    }
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", (e) => {
    if (e.target.closest("#aFileList")) setTimeout(syncRun, 0);
  });
  tick();
  window.KCPhoneBuild = { shareSite, runFile, insert };
})();
