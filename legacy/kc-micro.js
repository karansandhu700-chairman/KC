(function() {
  "use strict";
  if (window.__kcMicro) return;
  window.__kcMicro = true;
  const $ = (s, r) => (r || document).querySelector(s);
  const tr = (k, ...a) => {
    try {
      if (window.kcI18n) return window.kcI18n.t(k, ...a);
    } catch (_) {
    }
    return a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
  const MOD = MAC ? "\u2318" : "Ctrl";
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const K = () => window.__keychat || {};
  const css = document.createElement("style");
  css.textContent = `
h1,h2,h3,.card .hd h3,#kcGate h1{text-wrap:balance}
.kc-acc table,#aUsage,#aStats,#aUseTxt,.kc-num{font-variant-numeric:tabular-nums}
@supports (corner-shape:squircle){.card,.box,#kcCmd .kcm-box,#kcUndo{corner-shape:squircle}}
/* undo toast */
#kcUndo{position:fixed;left:50%;bottom:calc(var(--safeB,0px) + 168px);transform:translate(-50%,16px);z-index:100001;display:flex;align-items:center;gap:6px;
  max-width:calc(100vw - 32px);padding:6px 6px 6px 16px;border-radius:12px;background:var(--raise2,#222);color:var(--text,#fff);border:1px solid var(--line,#333);
  box-shadow:0 12px 32px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .22s cubic-bezier(.2,.8,.2,1);font-size:14px}
#kcUndo.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#kcUndo span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kcUndo button{min-height:44px;min-width:44px;padding:0 14px;border:0;border-radius:12px;background:transparent;color:var(--accent,#7aa2ff);font:inherit;font-weight:600}
#kcUndo button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
#kcUndo i{position:absolute;left:12px;right:12px;bottom:3px;height:2px;border-radius:2px;background:currentColor;opacity:.25;transform-origin:left}
#kcUndo.show i{animation:kcUndoBar var(--kcUndoMs,5000ms) linear forwards}
@keyframes kcUndoBar{to{transform:scaleX(0)}}
/* command menu */
#kcCmd{position:fixed;inset:0;z-index:100002;display:none;align-items:flex-start;justify-content:center;padding:12vh 12px 12px;background:rgba(0,0,0,.45)}
#kcCmd.show{display:flex}
#kcCmd .kcm-box{width:100%;max-width:560px;max-height:70vh;display:flex;flex-direction:column;background:var(--panel,#1a1a1a);color:var(--text,#fff);
  border:1px solid var(--line,#333);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.45);overflow:hidden;animation:kcCmdIn .16s cubic-bezier(.2,.8,.2,1)}
@keyframes kcCmdIn{from{opacity:0;transform:translateY(-6px) scale(.98)}}
#kcCmd input{border:0;border-bottom:1px solid var(--line,#333);background:transparent;color:inherit;font-size:16px;padding:16px 18px;outline:none}
#kcCmd ul{list-style:none;margin:0;padding:6px;overflow:auto}
#kcCmd li.h{font-size:12px;color:var(--muted,#999);padding:10px 12px 4px;text-transform:uppercase;letter-spacing:.04em}
#kcCmd li[role=option]{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;border-radius:12px;cursor:pointer}
#kcCmd li[role=option] span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kcCmd li[aria-selected=true]{background:var(--raise2,rgba(255,255,255,.08))}
#kcCmd kbd,.kc-kbd{font:600 12px/1 ui-sans-serif,system-ui;padding:4px 6px;border-radius:8px;border:1px solid var(--line,#444);color:var(--muted,#999);background:transparent;white-space:nowrap}
#kcCmd .none{padding:18px;color:var(--muted,#999);text-align:center}
#kcCmd .foot{display:flex;gap:14px;justify-content:flex-end;padding:8px 14px;border-top:1px solid var(--line,#333);font-size:12px;color:var(--muted,#999)}
@media (max-width:820px){#kcCmd{padding-top:8vh}#kcCmd .foot{display:none}}
/* swipe-to-close: the card follows the finger */
.sheet.kc-drag>.card{transition:none!important}
.sheet>.card.kc-back{transition:transform .26s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){#kcUndo,#kcCmd .kcm-box,.sheet>.card.kc-back{transition:none!important;animation:none!important}#kcUndo.show i{animation:none}}
`;
  document.head.appendChild(css);
  let undoEl = null, undoTimer = 0, undoFn = null;
  function undoToast(text, onUndo, ms) {
    ms = ms || 5e3;
    if (undoFn) {
      clearTimeout(undoTimer);
      undoFn = null;
    }
    if (!undoEl) {
      undoEl = document.createElement("div");
      undoEl.id = "kcUndo";
      undoEl.setAttribute("role", "status");
      undoEl.setAttribute("aria-live", "polite");
      undoEl.innerHTML = '<span></span><button type="button"></button><i aria-hidden="true"></i>';
      document.body.appendChild(undoEl);
      undoEl.querySelector("button").addEventListener("click", () => {
        const f = undoFn;
        hideUndo();
        if (f) f();
      });
    }
    undoEl.querySelector("span").textContent = text;
    const b = undoEl.querySelector("button");
    b.textContent = tr("Undo");
    b.setAttribute("aria-keyshortcuts", MAC ? "Meta+Z" : "Control+Z");
    undoEl.style.setProperty("--kcUndoMs", ms + "ms");
    undoEl.classList.remove("show");
    void undoEl.offsetWidth;
    undoEl.classList.add("show");
    undoFn = onUndo;
    undoTimer = setTimeout(hideUndo, ms);
  }
  function hideUndo() {
    clearTimeout(undoTimer);
    undoFn = null;
    if (undoEl) undoEl.classList.remove("show");
  }
  document.addEventListener("keydown", (e) => {
    if (undoFn && (e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest("input,textarea,[contenteditable]")) {
      e.preventDefault();
      const f = undoFn;
      hideUndo();
      f();
    }
  });
  window.kcUndoToast = undoToast;
  window.kcDeleteChat = function(id) {
    const k = K(), S = k.S;
    if (!S) return false;
    const i = S.chats.findIndex((c) => c.id === id);
    if (i < 0) return false;
    const chat = S.chats[i], wasCur = S.cur === id;
    S.chats.splice(i, 1);
    if (wasCur) S.cur = null;
    try {
      k.flush && k.flush();
    } catch (_) {
    }
    if (typeof window.renderAll === "function") window.renderAll();
    undoToast(tr("Chat deleted"), () => {
      S.chats.splice(Math.min(i, S.chats.length), 0, chat);
      if (wasCur) S.cur = id;
      try {
        k.flush && k.flush();
      } catch (_) {
      }
      if (typeof window.renderAll === "function") window.renderAll();
    });
    return true;
  };
  const click = (sel2) => () => {
    const el = $(sel2);
    if (el) el.click();
  };
  const COMMANDS = [
    { t: "New chat", k: [MOD, "\u21E7", "O"], run: () => {
      if (typeof window.newChat === "function") window.newChat();
    } },
    { t: "Search chats", run: () => {
      var _a;
      const app = $("#app");
      if (app && innerWidth <= 820) app.classList.add("open");
      const b = $("#searchBox");
      if (b && b.classList.contains("hidden")) (_a = $("#searchToggle")) == null ? void 0 : _a.click();
      setTimeout(() => {
        var _a2;
        return (_a2 = $("#q")) == null ? void 0 : _a2.focus();
      }, 60);
    } },
    { t: "Code", run: click("#agentBtn") },
    { t: "Create an image", run: click("#imageBtn") },
    { t: "Search the web", k: [MOD, "\u21E7", "S"], run: click("#searchBtn") },
    { t: "Temporary chat", run: click("#kcTempBtn") },
    { t: "Talk with KC", run: click("#voiceBtn") },
    { t: "AI models", run: () => {
      if (typeof window.renderRouting === "function") window.renderRouting();
      if (typeof window.openSheet === "function") window.openSheet("#routing");
    } },
    { t: "Plans", run: () => {
      var _a;
      if (window.kcPlan && window.kcPlan.open) window.kcPlan.open();
      else (_a = $("#plansNav")) == null ? void 0 : _a.click();
    } },
    { t: "Settings", run: click("#openSettings") },
    { t: "What KC can do", run: click("#helpBtn") },
    { t: "Focus the message box", k: [MOD, "/"], run: () => {
      var _a;
      return (_a = $("#input")) == null ? void 0 : _a.focus();
    } }
  ];
  let cmd = null, items = [], sel = 0, lastFocus = null;
  function buildCmd() {
    cmd = document.createElement("div");
    cmd.id = "kcCmd";
    cmd.setAttribute("role", "dialog");
    cmd.setAttribute("aria-modal", "true");
    cmd.setAttribute("aria-label", tr("Command menu"));
    cmd.innerHTML = `<div class="kcm-box"><input type="text" role="combobox" aria-expanded="true" aria-controls="kcCmdList" aria-autocomplete="list" autocomplete="off" spellcheck="false">
    <ul id="kcCmdList" role="listbox" aria-label="${esc(tr("Commands"))}"></ul>
    <div class="foot" aria-hidden="true"><span><kbd>\u2191</kbd> <kbd>\u2193</kbd></span><span><kbd>Enter</kbd></span><span><kbd>Esc</kbd></span></div></div>`;
    document.body.appendChild(cmd);
    const inp = $("input", cmd);
    inp.addEventListener("input", () => {
      sel = 0;
      draw();
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        move(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        move(-1);
      } else if (e.key === "Home" && !inp.value) {
        e.preventDefault();
        sel = 0;
        mark();
      } else if (e.key === "End" && !inp.value) {
        e.preventDefault();
        sel = items.length - 1;
        mark();
      } else if (e.key === "Enter") {
        e.preventDefault();
        pick(sel);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeCmd();
      } else if (e.key === "Tab") {
        e.preventDefault();
        move(e.shiftKey ? -1 : 1);
      }
    });
    cmd.addEventListener("click", (e) => {
      if (e.target === cmd) return closeCmd();
      const li = e.target.closest("li[data-i]");
      if (li) pick(+li.dataset.i);
    });
    cmd.addEventListener("pointermove", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li && +li.dataset.i !== sel) {
        sel = +li.dataset.i;
        mark();
      }
    });
  }
  function draw() {
    const q = $("input", cmd).value.trim().toLowerCase();
    const S = K().S;
    const chats = (S && S.chats || []).filter((c) => !c.archived && !c.temp);
    const cs = COMMANDS.filter((c) => !q || tr(c.t).toLowerCase().includes(q) || c.t.toLowerCase().includes(q));
    const ch = chats.filter((c) => q ? (c.title || "").toLowerCase().includes(q) : true).slice(0, q ? 12 : 6).map((c) => ({ t: c.title || tr("New chat"), raw: true, run: () => {
      S.cur = c.id;
      if (typeof window.renderAll === "function") window.renderAll();
      const app = $("#app");
      if (app) app.classList.remove("open");
    } }));
    items = [...cs, ...ch];
    let h = "", n = 0;
    const row = (c) => `<li role="option" id="kcCmdO${n}" data-i="${n++}" aria-selected="false"><span>${esc(c.raw ? c.t : tr(c.t))}</span>${c.k ? `<kbd aria-hidden="true">${c.k.join(" ")}</kbd>` : ""}</li>`;
    if (cs.length) h += `<li class="h" role="presentation">${esc(tr("Commands"))}</li>` + cs.map(row).join("");
    if (ch.length) h += `<li class="h" role="presentation">${esc(tr("Chats"))}</li>` + ch.map(row).join("");
    $("#kcCmdList").innerHTML = h || `<li class="none" role="presentation">${esc(tr("No matches"))}</li>`;
    if (sel >= items.length) sel = 0;
    mark();
  }
  function mark() {
    const inp = $("input", cmd);
    cmd.querySelectorAll("li[role=option]").forEach((li) => {
      const on = +li.dataset.i === sel;
      li.setAttribute("aria-selected", on);
      if (on) li.scrollIntoView({ block: "nearest" });
    });
    if (items.length) inp.setAttribute("aria-activedescendant", "kcCmdO" + sel);
    else inp.removeAttribute("aria-activedescendant");
  }
  function move(d) {
    if (!items.length) return;
    sel = (sel + d + items.length) % items.length;
    mark();
  }
  function pick(i) {
    const c = items[i];
    if (!c) return;
    closeCmd(true);
    setTimeout(() => {
      try {
        c.run();
      } catch (e) {
        console.warn(e);
      }
    }, 0);
  }
  function openCmd() {
    if (!cmd) buildCmd();
    if (cmd.classList.contains("show")) return closeCmd();
    lastFocus = document.activeElement;
    const inp = $("input", cmd);
    inp.placeholder = tr("Type a command or search chats");
    inp.setAttribute("aria-label", inp.placeholder);
    inp.value = "";
    sel = 0;
    draw();
    cmd.classList.add("show");
    inp.focus();
  }
  function closeCmd(keepFocus) {
    if (!cmd) return;
    cmd.classList.remove("show");
    if (!keepFocus && lastFocus && lastFocus.focus) try {
      lastFocus.focus();
    } catch (_) {
    }
  }
  window.kcCommandMenu = { open: openCmd, close: closeCmd };
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "k" && !e.shiftKey) {
      if ($("#kcGate")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      openCmd();
    } else if (k === "o" && e.shiftKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof window.newChat === "function") window.newChat();
    }
  }, true);
  function hints() {
    if (matchMedia("(hover:none)").matches) return;
    const set = (sel2, keys, label) => {
      const el = $(sel2);
      if (!el || el.dataset.kcHint) return;
      el.dataset.kcHint = 1;
      el.setAttribute("aria-keyshortcuts", keys);
      const t = el.getAttribute("title");
      if (!t) el.setAttribute("title", tr(label) + "  (" + keys.replace("Meta", MOD).replace("Control", MOD).replace(/\+/g, " ") + ")");
    };
    const m = MAC ? "Meta" : "Control";
    set("#newChat", m + "+Shift+O", "New chat");
    set("#newChat2", m + "+Shift+O", "New chat");
    set("#searchBtn", m + "+Shift+S", "Search the web");
    set("#input", m + "+/", "Message KC");
  }
  const openSheets = () => [...document.querySelectorAll(".sheet.show")];
  const layers = () => {
    var _a;
    return openSheets().length + (((_a = $("#app")) == null ? void 0 : _a.classList.contains("open")) && innerWidth <= 820 ? 1 : 0);
  };
  let pushed = false, ignorePop = 0, backT = 0;
  function sync() {
    const n = layers();
    if (n > 0 && !pushed) {
      try {
        history.pushState({ kcLayer: 1 }, "");
        pushed = true;
      } catch (_) {
      }
    } else if (n === 0 && pushed) {
      clearTimeout(backT);
      backT = setTimeout(() => {
        if (layers() === 0 && pushed) {
          pushed = false;
          ignorePop++;
          history.back();
        }
      }, 300);
    }
  }
  function closeTop() {
    const tool = $("#kcTool"), br = $("#kcB");
    if (tool && !tool.hidden) {
      window.kcTool.close();
      return;
    }
    if (br && !br.hidden) {
      window.kcBrowser.close();
      return;
    }
    const s = openSheets().pop();
    if (s) {
      if (s.id === "agent" && $("#aBackBtn") && getComputedStyle($("#aBackBtn")).display !== "none" && $("#aBackBtn").offsetParent) {
        $("#aBackBtn").click();
        return;
      }
      s.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      if (s.classList.contains("show")) s.classList.remove("show");
      return;
    }
    const app = $("#app");
    if (app && app.classList.contains("open")) app.classList.remove("open");
  }
  addEventListener("popstate", () => {
    if (ignorePop > 0) {
      ignorePop--;
      return;
    }
    if (!pushed) return;
    pushed = false;
    if (cmd && cmd.classList.contains("show")) {
      closeCmd();
    } else closeTop();
    setTimeout(sync, 0);
  });
  let syncQ = 0;
  new MutationObserver(() => {
    if (!syncQ) syncQ = requestAnimationFrame(() => {
      syncQ = 0;
      sync();
    });
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    if (drag || e.pointerType !== "touch" || innerWidth > 820) return;
    const card = e.target.closest(".sheet.show>.card");
    if (!card) return;
    const sheet = card.parentElement;
    if (!/end$/.test(getComputedStyle(sheet).alignItems)) return;
    const r = card.getBoundingClientRect();
    if (e.clientY - r.top > 72) return;
    if (e.target.closest("input,textarea,select,[contenteditable],iframe")) return;
    const m = new DOMMatrixReadOnly(getComputedStyle(card).transform), from = Math.max(0, m.m42 || 0);
    if (drag === null && from > 1 && card.classList.contains("kc-back")) {
      card.classList.remove("kc-back");
      card.style.transform = `translateY(${from}px)`;
      clearTimeout(card.kcT);
    }
    drag = { card, sheet, y0: e.clientY, from, path: [[e.timeStamp, e.clientY]], dy: from, id: e.pointerId, moved: from > 1 };
  }, { passive: true });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = e.clientY - drag.y0;
    drag.path.push([e.timeStamp, e.clientY]);
    if (drag.path.length > 8) drag.path.shift();
    if (!drag.moved && Math.abs(d) < 8) return;
    if (!drag.moved) {
      drag.moved = true;
      drag.y0 += Math.sign(d) * 8;
      drag.card.classList.remove("kc-back");
    }
    drag.sheet.classList.add("kc-drag");
    let y = drag.from + e.clientY - drag.y0;
    const h = drag.card.offsetHeight;
    if (y < 0) y = -(-y * h * 0.55) / (h + 0.55 * -y) * 0.3;
    drag.dy = y;
    drag.card.style.transform = `translateY(${y}px)`;
    drag.sheet.style.backgroundColor = `rgba(0,0,0,${Math.max(0.04, 0.42 * (1 - Math.max(0, y) / h))})`;
  }, { passive: true });
  function endDrag(e) {
    if (!drag || e && e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    d.sheet.classList.remove("kc-drag");
    const a = d.path[0], z = d.path[d.path.length - 1], v = e && e.type === "pointercancel" ? 0 : (z[1] - a[1]) / Math.max(1, z[0] - a[0]), h = d.card.offsetHeight;
    const close = d.dy + v * 320 > Math.min(220, h * 0.4), c = d.card;
    const reset = () => {
      c.style.transform = "";
      c.style.transitionDuration = "";
      d.sheet.style.backgroundColor = "";
      c.classList.remove("kc-back");
    };
    if (close) {
      const shut = () => {
        d.sheet.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        if (d.sheet.classList.contains("show")) d.sheet.classList.remove("show");
        reset();
      };
      if (calm()) return shut();
      const ms = Math.max(140, Math.min(300, v > 0.3 ? (h - d.dy) / v : 300));
      c.classList.add("kc-back");
      c.style.transitionDuration = ms + "ms";
      c.style.transform = `translateY(${h}px)`;
      d.sheet.style.backgroundColor = "rgba(0,0,0,0)";
      c.kcT = setTimeout(shut, ms);
    } else {
      c.classList.add("kc-back");
      c.style.transform = "";
      d.sheet.style.backgroundColor = "";
      c.kcT = setTimeout(() => c.classList.remove("kc-back"), 400);
    }
  }
  document.addEventListener("pointerup", endDrag, { passive: true });
  document.addEventListener("pointercancel", endDrag, { passive: true });
  function boot() {
    hints();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
