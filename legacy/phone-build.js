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
#kcSym button{flex:none;min-width:38px;height:36px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:600 16px ui-monospace,Menlo,Consolas,monospace}
#kcSym button:active{transform:scale(.94)}
#kcSym .run{background:#1f9d55;border-color:#1f9d55;color:#fff;font-family:inherit;font-size:14px}
#kcRunOut{display:none;margin:0 12px 10px;max-height:34vh;overflow:auto;border-radius:12px;background:#0f1117;color:#d7f7d0;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:10px 12px;white-space:pre-wrap;flex:none}
#kcRunOut.show{display:block}
#kcRunOut .e{color:#ff8f8f}
.kc-share-site{background:#1f9d55!important;border-color:#1f9d55!important;color:#fff!important;font-weight:600}
.kc-starters{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:16px auto 0;max-width:520px}
.kc-starters button{border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:999px;padding:9px 14px;font-size:14px}
.kc-more{grid-column:1/-1;margin:14px 0 4px}#aHist>.kc-more{margin:4px 0 14px}.kc-more>p{margin:0 0 10px!important;text-align:start!important;font-size:14px!important;font-weight:600!important;color:var(--kd-soft,var(--muted))!important}
.kc-more>div{display:flex;gap:8px;flex-wrap:wrap}#aHist>.kc-more>div{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:0 20px;scroll-padding:20px}#aHist>.kc-more>div::-webkit-scrollbar{display:none}
.kc-more button{flex:none;min-height:44px;border:1px solid var(--kd-rule,var(--line));background:var(--kd-plate,var(--panel));color:var(--kd-text,var(--text));border-radius:999px;padding:0 16px;font-family:inherit;font-size:14px;font-weight:500;line-height:1.2;cursor:pointer}
@media (min-width:821px){#aHist>.kc-more>div{flex-wrap:wrap;margin:0;padding:0}}
.kc-starters p{width:100%;text-align:center;color:var(--muted);font-size:14px;margin:0 0 2px}`;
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
  window.kcShareSite = shareSite;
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
    ["Shop website", "Build a website for my shop with a menu and a WhatsApp order button", "green", "register"],
    ["Portfolio", "Make a one-page portfolio with my photo, skills and contact", "blue", "camera"],
    ["Quiz game", "Make a quiz game with 10 questions and a score", "sun", "chess"],
    ["To-do app", "Build a to-do list app that saves on this phone", "coral", "clock"],
    ["Invitation", "Make a birthday invitation page with a countdown", "pink", "cake"]
  ];
  function mountStarters() {
    const e = document.querySelector("#agent .ahempty[data-first]");
    if (!e || e.querySelector(".kc-starters")) return;
    const box = document.createElement("div");
    box.className = "kc-starters kd-cards";
    if (!e.querySelector(".kd-ask")) {
      const h = document.createElement("h1");
      h.className = "kd-ask";
      h.textContent = t("What should we build?");
      e.prepend(h);
    }
    const p = document.createElement("p");
    p.textContent = t("No computer needed. Try one:");
    box.appendChild(p);
    for (const [name, s, w, art] of STARTERS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kd-card kd-w-" + w;
      b.innerHTML = "<b></b><span></span>" + (window.kcDesign ? kcDesign.pic(art) : "");
      b.querySelector("b").textContent = t(name);
      b.querySelector("span").textContent = t(s);
      b.onclick = () => start(name, s);
      box.appendChild(b);
    }
    box.appendChild(ideaRow(MORE, "More ideas"));
    e.appendChild(box);
    if (window.kcDesign && kcDesign.titles) kcDesign.titles(box);
    if (typeof kcExLoad === "function") kcExLoad().then((X) => {
      if (e.isConnected) X.strip(e, "make");
    }).catch(() => {
    });
  }
  function start(name, s) {
    const plain = () => {
      const i = $("#aHIn") || $("#aIn");
      if (!i) return;
      i.value = t(s || name);
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.focus();
    };
    if (typeof loadScript !== "function") return plain();
    loadScript("legacy/kc-start.js?v=2").then(() => {
      if (!kcStart.open(name)) plain();
    }).catch(plain);
  }
  const MORE = ["Logo", "Link page", "Expense tracker", "Invoice maker", "Appointment book", "Habit tracker", "Stock list", "Price calculator"];
  function ideaRow(list, title) {
    const d = document.createElement("div");
    d.className = "kc-more";
    const p = document.createElement("p");
    p.textContent = t(title);
    d.appendChild(p);
    const r = document.createElement("div");
    d.appendChild(r);
    for (const n of list) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t(n);
      b.onclick = () => start(n);
      r.appendChild(b);
    }
    return d;
  }
  function mountIdeas() {
    const h = $("#aHist");
    if (!h || h.querySelector(".ahempty,.kc-more") || !h.firstElementChild) return;
    const q = $("#aQ"), arch = [...h.querySelectorAll("h6")].some((x) => x.textContent === "Archived chats" || x.textContent === t("Archived chats"));
    if (q && q.value || arch) return;
    h.prepend(ideaRow(["Shop website", "Portfolio", "Logo", "Link page", "Expense tracker", "Invoice maker", "Appointment book", "Quiz game", "To-do app", "Habit tracker", "Stock list", "Price calculator", "Invitation"], "Start something new"));
  }
  let queued = false;
  function tick() {
    queued = false;
    mountBar();
    mountShare();
    mountStarters();
    mountIdeas();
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
