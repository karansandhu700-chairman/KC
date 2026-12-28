(function() {
  "use strict";
  if (window.__kcTasks) return;
  window.__kcTasks = true;
  const tr = (s) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const st = () => typeof S !== "undefined" && S ? S : null;
  const list = () => {
    const s = st();
    if (!s) return [];
    if (!Array.isArray(s.tasks)) s.tasks = [];
    return s.tasks;
  };
  const persist = () => {
    try {
      save();
    } catch (_) {
    }
  };
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let el = null, running = false;
  const localDay = (t) => {
    const d = new Date(t);
    return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  };
  const AGAIN = [5, 30, 120];
  function after(t, ok, wait) {
    if (!ok && !wait && (t.tries || 0) < AGAIN.length) {
      const at = Date.now() + AGAIN[t.tries || 0] * 6e4;
      if (t.freq === "once" || at < nextRun(t, Date.now())) {
        t.tries = (t.tries || 0) + 1;
        t.next = at;
        return;
      }
    }
    t.tries = 0;
    if (t.freq === "once") t.on = false;
    else t.next = nextRun(t, Date.now());
  }
  function nextRun(t, from) {
    const [h, m] = (t.time || "08:00").split(":").map(Number);
    const d = new Date(from);
    if (t.freq === "once") {
      const x = /* @__PURE__ */ new Date((t.date || localDay(from)) + "T" + (t.time || "08:00"));
      return x.getTime();
    }
    d.setSeconds(0, 0);
    d.setHours(h, m);
    if (t.freq === "weekly") {
      const want = +t.day || 0;
      let add = (want - d.getDay() + 7) % 7;
      if (add === 0 && d.getTime() <= from) add = 7;
      d.setDate(d.getDate() + add);
      return d.getTime();
    }
    if (d.getTime() <= from) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  const PARTS = ["The news in short", "An idea for my work", "Dinner for tonight", "A word in a new language", "Something worth knowing", "Plan my day"];
  const RULE = "\n\nTHIS IS THE PERSON'S SHORT MORNING PAGE. One part for each thing asked, in that order, each with a bold title and at most 60 words. The news: at most 3 items with their source links, only from the search results; if there are none, say so in one line. A plan: ask which three things matter today and offer to put them in order as a list with boxes. Use what you know about the person when it fits. Never invent news, weather or facts. No motivational talk.";
  const mine = () => list().find((t) => t.morning), said = () => {
    try {
      return localStorage.getItem("kc-morning-no") === "1";
    } catch (_) {
      return true;
    }
  };
  const wish = (L, about) => tr("Good morning! Put this together for me, short:") + "\n" + L.map((i) => "- " + tr(PARTS[i]) + (i === 0 && about ? ": " + about : "")).join("\n");
  function card() {
    const D = window.kcDesign, day = localDay(Date.now());
    if (!D || !st()) return "";
    const row = (id, small, big, go) => `<${go ? `button type="button" data-go="${E(go)}" data-at="1"` : "div"} class="kd-back kd-am kd-w-sun">${D.pic("morning")}<span><small>${E(small)}</small><b dir="auto">${E(big)}</b></span>${go ? D.ARROW : ""}</${go ? "button" : "div"}>`;
    const got = st().chats.find((c) => c.task && !c.read && !c.archived && localDay(c.updated || 0) === day);
    if (got) {
      const t = list().find((x) => x.id === got.task);
      return row(got.id, tr("Ready for you"), t ? t.title : got.title, got.id);
    }
    if (now && now.morning) return row("", tr("One moment\u2026"), tr("KC is putting your morning together"));
    if (mine() || said() || (window.kcDays || 0) < 3 || !chatsOf()) return "";
    return `<section class="kd-offer kd-w-blue">${D.pic("clock")}<b>${E(tr("Have your morning ready"))}</b><p>${E(tr("News, an idea, dinner: you choose what waits for you when you open KC."))}</p><div><button type="button" class="y" data-am="yes">${E(tr("Choose"))}</button><button type="button" data-am="no">${E(tr("No thanks"))}</button></div></section>`;
  }
  const chatsOf = () => st().chats.some((c) => (c.msgs || []).length > 1);
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-am]");
    if (!b) return;
    if (b.dataset.am === "yes") return openMorning();
    try {
      localStorage.setItem("kc-morning-no", "1");
    } catch (_) {
    }
    const o = b.closest(".kd-offer");
    if (o) o.remove();
  });
  function openMorning() {
    ui();
    el.hidden = false;
    morning();
  }
  function morning() {
    back(true, tr("My morning"));
    const t = mine(), on = t && t.parts || [0, 1];
    el.querySelector(".pb").innerHTML = (window.kcDesign ? kcDesign.scene("morning", "sun", tr("News, an idea, dinner: you choose what waits for you when you open KC.")) : "") + `
   <div class="kc-parts" role="group" aria-label="${E(tr("My morning"))}">${PARTS.map((p, i) => `<button type="button" class="b2" data-part="${i}" aria-pressed="${on.includes(i)}">${E(tr(p))}</button>`).join("")}</div>
   <label for="tkAbout">${E(tr("News about"))}</label><input type="text" id="tkAbout" maxlength="80" value="${E(t && t.about || "")}" placeholder="${E(tr("For example: my city, football, small business"))}">
   <label for="tkTime">${tr("Time")}</label><input type="time" id="tkTime" value="${E(t && t.time || "07:00")}">
   <p class="note" style="margin:12px 0 0">${E(tr("KC makes it when you open it after this time. No notices, and you can stop it here."))}</p>
   <div class="err" id="tkErr" role="alert"></div>
   <div class="row"><button class="b2 main" data-a="amsave">${tr("Save")}</button><button class="b2" data-a="back">${tr("Cancel")}</button></div>`;
  }
  function saveMorning() {
    const L = [...el.querySelectorAll(".kc-parts [aria-pressed=true]")].map((x) => +x.dataset.part), about = el.querySelector("#tkAbout").value.trim();
    if (!L.length) {
      el.querySelector("#tkErr").textContent = tr("Choose at least one.");
      return;
    }
    const old = mine(), t = Object.assign(old || { id: "t" + Date.now().toString(36), created: Date.now() }, { title: tr("My morning"), morning: true, parts: L, about, prompt: wish(L, about), freq: "daily", time: el.querySelector("#tkTime").value || "07:00", search: L.includes(0), on: true });
    t.next = nextRun(t, Date.now());
    if (!old) list().unshift(t);
    persist();
    close();
    toast(tr("Saved. The first one is coming now."));
    if (!(t.last && localDay(t.last) === localDay(Date.now()))) runTask(t, true);
    else try {
      renderAll();
    } catch (_) {
    }
  }
  function when(t) {
    const time = t.time || "08:00";
    return t.freq === "daily" ? tr("Every day at ") + time : t.freq === "weekly" ? tr("Every ") + tr(DAYS[+t.day || 0]) + tr(" at ") + time : tr("Once on ") + (t.date || "") + " " + time;
  }
  let now = null;
  async function runTask(t, manual) {
    now = t;
    const fresh = () => {
      try {
        if (document.querySelector("#thread .kd-home")) renderAll();
      } catch (_) {
      }
    };
    if (t.morning) fresh();
    try {
      return await run(t, manual);
    } finally {
      if (now === t) now = null;
      if (t.morning) fresh();
    }
  }
  async function run(t, manual) {
    if (typeof routeChat !== "function") return;
    const label = t.morning ? t.title : "\u23F0 " + t.title;
    if (t.agent) {
      if (!manual) {
        if (t.freq === "once") t.on = false;
        else t.next = nextRun(t, Date.now());
        persist();
      }
      let ok = true, wait = false;
      try {
        const text = await (await kcAgentLoad()).runTask(t);
        t.lastOk = true;
        t.lastErr = "";
        note(tr("Scheduled task finished: ") + t.title, text.slice(0, 120));
      } catch (e) {
        ok = false;
        wait = !!(e && e.waits);
        t.lastOk = false;
        t.lastErr = String(e && e.message || e).slice(0, 200);
        if (!wait) note(tr("Scheduled task couldn't run: ") + t.title, tr(t.lastErr));
      }
      t.last = Date.now();
      if (!manual) {
        if (!ok && !wait) t.on = true;
        after(t, ok, wait);
      }
      persist();
      if (el && !el.hidden) home();
      return;
    }
    try {
      const s0 = st();
      let sys = [(s0.system || "").trim(), (s0.memory || []).length ? "WHAT YOU KNOW ABOUT THE USER:\n- " + s0.memory.join("\n- ") : "", typeof LANG_RULE === "string" ? LANG_RULE : ""].filter(Boolean).join("\n\n");
      const r = await routeChat([{ role: "system", content: (sys ? sys + "\n\n" : "") + "This is a scheduled task the user set up earlier (" + when(t) + "). Do it now and give the finished result. Today is " + (/* @__PURE__ */ new Date()).toDateString() + "." + (t.morning ? RULE : "") }, { role: "user", content: t.prompt }], { vision: false, search: !!t.search }, () => {
      }, new AbortController().signal);
      const c = { id: "tk" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: (label + " \xB7 " + (/* @__PURE__ */ new Date()).toLocaleDateString()).slice(0, 60), msgs: [{ role: "user", content: t.prompt }, { role: "assistant", content: typeof memStrip === "function" ? memStrip(r.text || "").trim() : r.text || "", t: Date.now(), meta: r.meta, model: r.meta && r.meta.model, ts: Date.now() }], updated: Date.now(), task: t.id };
      st().chats.unshift(c);
      t.lastChat = c.id;
      t.lastOk = true;
      if (!t.morning) note(tr("Scheduled task finished: ") + t.title, (r.text || "").slice(0, 120));
    } catch (e) {
      t.lastOk = false;
      t.lastErr = String(e && e.message || e).slice(0, 200);
      note(tr("Scheduled task couldn't run: ") + t.title, t.lastErr);
    }
    t.last = Date.now();
    if (!manual) after(t, t.lastOk);
    persist();
    try {
      renderAll();
    } catch (_) {
    }
    if (el && !el.hidden) home();
  }
  function note(title, body) {
    try {
      toast(title);
    } catch (_) {
    }
    try {
      if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification(title, { body, icon: "icon-192.png" });
    } catch (_) {
    }
  }
  async function tick() {
    if (typeof kcAside !== "undefined" && kcAside) return;
    if (running || !st()) return;
    running = true;
    try {
      const now2 = Date.now();
      for (const t of list()) if (t.on && !t.away && t.next && t.next <= now2) {
        if (t.morning) {
          const a = new Date(now2);
          a.setHours(0, 0, 0, 0);
          if (now2 - nextRun(t, a.getTime() - 1) > 6 * 36e5) {
            t.next = nextRun(t, now2);
            persist();
            continue;
          }
        }
        await runTask(t, false);
      }
    } finally {
      running = false;
    }
  }
  const css = document.createElement("style");
  css.textContent = `#kcTasks{position:fixed;inset:0;z-index:9998;background:var(--bg,#fff);color:var(--text,#111);display:flex;flex-direction:column}
#kcTasks[hidden],#kcTasks [hidden]{display:none!important}
#kcTasks .pb{flex:1;overflow:auto}
#kcTasks .note{color:var(--muted,#65625a);font-size:14px;line-height:1.45;margin-bottom:12px}
#kcTasks .tk{border:1px solid var(--line,#e5e5e5);border-radius:12px;padding:12px 14px;margin-bottom:10px;background:var(--panel,#fff)}
#kcTasks .tk b{display:block}#kcTasks .tk small{color:var(--muted,#777);display:block;margin-top:2px}
#kcTasks .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
#kcTasks .b2{border:1px solid var(--line,#ddd);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;background:var(--panel,#fff);color:inherit}
#kcTasks .b2.main{background:var(--z-gold,#cda650)!important;color:#14110a!important;border-color:transparent!important;font-weight:600}
#kcTasks .b2.danger{color:var(--danger,#d93025)}
#kcTasks label{display:block;font-weight:600;margin:14px 0 6px}
#kcTasks input[type=text],#kcTasks textarea,#kcTasks select,#kcTasks input[type=time],#kcTasks input[type=date]{width:100%;box-sizing:border-box;border:1px solid var(--line,#ddd);border-radius:12px;padding:11px;font:inherit;background:var(--bg2,#fafafa);color:inherit}
#kcTasks textarea{min-height:90px}
#kcTasks .chk{display:flex;gap:8px;align-items:center;font-weight:400;margin-top:12px}
#kcTasks .err{color:var(--danger,#d93025);font-size:14px;min-height:18px;margin-top:8px}
#kcTasks .ok{color:var(--ok,#1a7f37)}#kcTasks .bad{color:var(--danger,#d93025)}
#kcTasks .tk.open{display:block;width:100%;text-align:start;color:inherit;font:inherit;cursor:pointer}#kcTasks .kc-parts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}html:root body #kcTasks .kc-parts .b2[aria-pressed=true]{background:var(--kd-text)!important;border-color:var(--kd-text)!important;color:var(--kd-ground)!important}
#kagNav,#workNav{display:flex!important}`;
  document.head.appendChild(css);
  function ui() {
    if (el) return;
    el = document.createElement("div");
    el.id = "kcTasks";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.innerHTML = `<div class="ph"><button class="ib" data-a="back" aria-label="${tr("Back")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b>${tr("Scheduled tasks")}</b><button class="ib" data-a="close" aria-label="${tr("Close")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="pb"></div>`;
    document.body.appendChild(el);
    el.addEventListener("click", onClick);
    el.addEventListener("change", (e) => {
      if (e.target.id === "tkFreq") freqVis();
    });
  }
  function back(on, title) {
    el.querySelector('[data-a="back"]').hidden = !on;
    el.querySelector(".ph b").textContent = title || tr("Scheduled tasks");
  }
  function home() {
    back(false);
    const T = list();
    el.querySelector(".pb").innerHTML = (window.kcDesign ? kcDesign.scene("clock", "sun", tr("Tasks run while KC is open, or the next time you open it.")) : `<div class="note">${tr("Tasks run while KC is open, or the next time you open it.")}</div>`) + `
   <button class="b2 main" data-a="new">+ ${tr("New scheduled task")}</button><div style="height:16px"></div>` + (T.length ? T.map((t) => `<div class="tk"><b>${E(t.title)}</b><small>${E(when(t))}${t.search ? " \xB7 " + tr("web search") : ""}${t.on ? "" : " \xB7 " + tr("paused")}</small>
     <small>${t.next && t.on ? tr("Next: ") + new Date(t.next).toLocaleString() : ""}${t.last ? ` \xB7 ${tr("Last run")}: <span class="${t.lastOk ? "ok" : "bad"}">${new Date(t.last).toLocaleString()}${t.lastOk ? "" : " (" + tr("failed") + ")"}</span>` : ""}</small>
     <div class="row"><button class="b2" data-run="${t.id}">${tr("Run now")}</button>${t.morning ? `<button class="b2" data-a="morning">${tr("Edit")}</button>` : ""}${t.lastChat ? `<button class="b2" data-see="${t.lastChat}">${tr("See result")}</button>` : ""}<button class="b2" data-tog="${t.id}">${t.on ? tr("Pause") : tr("Resume")}</button><button class="b2 danger" data-del="${t.id}">${tr("Delete")}</button></div></div>`).join("") : "") + (mine() && T.length > 1 ? "" : `<div class="tk-r">${mine() ? "" : `<button class="tk open" data-a="morning"><b>${tr("My morning")}</b><small>${tr("News, an idea, dinner: you choose what waits for you when you open KC.")}</small></button>`}${T.some((t) => !t.morning) ? "" : `<button class="tk open" data-a="posts"><b>${tr("Post ideas every Monday")}</b><small>${tr("Give me 3 Instagram post ideas for my bakery, with captions.")}</small></button>`}</div>`);
  }
  function form() {
    back(true);
    const today = localDay(Date.now());
    el.querySelector(".pb").innerHTML = `
   <label for="tkTitle">${tr("Name")}</label><input type="text" id="tkTitle" maxlength="60" placeholder="${E(tr("Morning post ideas"))}">
   <label for="tkPrompt">${tr("What should KC do?")}</label><textarea id="tkPrompt" placeholder="${E(tr("Give me 3 Instagram post ideas for my bakery, with captions."))}"></textarea>
   <label for="tkFreq">${tr("How often")}</label><select id="tkFreq"><option value="daily">${tr("Every day")}</option><option value="weekly">${tr("Every week")}</option><option value="once">${tr("Once")}</option></select>
   <div id="tkDayBox" hidden><label for="tkDay">${tr("Day")}</label><select id="tkDay">${DAYS.map((d, i) => `<option value="${i}">${tr(d)}</option>`).join("")}</select></div>
   <div id="tkDateBox" hidden><label for="tkDate">${tr("Date")}</label><input type="date" id="tkDate" value="${today}"></div>
   <label for="tkTime">${tr("Time")}</label><input type="time" id="tkTime" value="08:00">
   <label class="chk"><input type="checkbox" id="tkSearch"> ${tr("Use web search")}</label>
   <div class="err" id="tkErr"></div>
   <div class="row"><button class="b2 main" data-a="save">${tr("Save task")}</button><button class="b2" data-a="back">${tr("Cancel")}</button></div>`;
    freqVis();
  }
  function freqVis() {
    const f = el.querySelector("#tkFreq").value;
    el.querySelector("#tkDayBox").hidden = f !== "weekly";
    el.querySelector("#tkDateBox").hidden = f !== "once";
  }
  function saveForm() {
    const v = (id) => el.querySelector("#" + id).value.trim(), err = el.querySelector("#tkErr");
    const prompt = v("tkPrompt");
    if (!prompt) {
      err.textContent = tr("Write what KC should do.");
      return;
    }
    const t = { id: "t" + Date.now().toString(36), title: v("tkTitle") || prompt.slice(0, 40), prompt: prompt.slice(0, 2e3), freq: v("tkFreq"), day: +v("tkDay"), date: v("tkDate"), time: v("tkTime") || "08:00", search: el.querySelector("#tkSearch").checked, on: true, created: Date.now() };
    t.next = nextRun(t, Date.now());
    if (t.freq === "once" && t.next <= Date.now()) {
      err.textContent = tr("Pick a time in the future.");
      return;
    }
    list().unshift(t);
    persist();
    try {
      if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    } catch (_) {
    }
    try {
      toast(tr("Saved. Next run: ") + new Date(t.next).toLocaleString());
    } catch (_) {
    }
    home();
  }
  function onClick(e) {
    const g = (a) => e.target.closest(a);
    if (g('[data-a="close"]')) return close();
    if (g('[data-a="back"]')) return home();
    if (g('[data-a="new"]')) return form();
    const pt = g("[data-part]");
    if (pt) {
      pt.setAttribute("aria-pressed", String(pt.getAttribute("aria-pressed") !== "true"));
      return;
    }
    if (g('[data-a="morning"]')) return morning();
    if (g('[data-a="amsave"]')) return saveMorning();
    if (g('[data-a="posts"]')) {
      form();
      const v = (id, x) => {
        el.querySelector("#" + id).value = x;
      };
      v("tkTitle", tr("Post ideas every Monday"));
      v("tkPrompt", tr("Give me 3 Instagram post ideas for my bakery, with captions."));
      v("tkFreq", "weekly");
      v("tkDay", "1");
      freqVis();
      el.querySelector("#tkPrompt").focus();
      return;
    }
    if (g('[data-a="save"]')) return saveForm();
    const r = g("[data-run]");
    if (r) {
      const t = list().find((x) => x.id === r.dataset.run);
      if (t) {
        r.disabled = true;
        r.textContent = tr("Running\u2026");
        runTask(t, true);
      }
      return;
    }
    const s = g("[data-see]");
    if (s) {
      st().cur = s.dataset.see;
      close();
      try {
        renderAll();
        closeSide();
      } catch (_) {
      }
      return;
    }
    const tg = g("[data-tog]");
    if (tg) {
      const t = list().find((x) => x.id === tg.dataset.tog);
      if (t) {
        t.on = !t.on;
        if (t.on) t.next = nextRun(t, Date.now());
        persist();
        home();
      }
      return;
    }
    const d = g("[data-del]");
    if (d) {
      const prev = list().slice();
      st().tasks = prev.filter((x) => x.id !== d.dataset.del);
      persist();
      home();
      (window.kcUndoToast || function() {
      })(tr("Scheduled task deleted"), () => {
        st().tasks = prev;
        persist();
        home();
      });
    }
  }
  function open() {
    ui();
    el.hidden = false;
    home();
  }
  function close() {
    if (el) el.hidden = true;
  }
  function nav() {
    if (document.getElementById("kagNav")) return;
    const p = document.getElementById("projNav");
    if (!p || !p.parentNode) return setTimeout(nav, 300);
    const item = (id, icon, word, go) => {
      const b = document.createElement("button");
      b.className = "navitem";
      b.id = id;
      b.type = "button";
      b.style.setProperty("display", "flex", "important");
      b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${tr(word)}`;
      b.onclick = () => {
        go();
        try {
          closeSide();
        } catch (_) {
        }
      };
      return b;
    };
    p.parentNode.insertBefore(item("workNav", '<rect x="3.500" y="3.500" width="7" height="9" rx="1.5"/><rect x="13.500" y="3.500" width="7" height="5" rx="1.5"/><rect x="3.500" y="15.500" width="7" height="5" rx="1.5"/><rect x="13.500" y="11.500" width="7" height="9" rx="1.5"/>', "Your work", () => kcWorkOpen()), p);
    p.parentNode.insertBefore(item("kagNav", '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', "KC agent", () => kcAgentOpen()), p.nextSibling);
  }
  function boot() {
    if (!(window.__keychat && window.__keychat.ready)) return setTimeout(boot, 200);
    setTimeout(nav, 300);
    tick();
    setInterval(tick, 3e4);
    setTimeout(() => {
      const s = st();
      if (s && ((s.chats || []).some((c) => {
        const m = c.kcAgent && c.msgs[c.msgs.length - 1];
        return m && m.agent && /running|waiting/.test(m.agent.status);
      }) || list().some((t) => t.away) || (s.dropAway || []).length)) kcAgentLoad().then((A) => A.wake()).catch(() => {
      });
    }, 2500);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el && !el.hidden && !document.querySelector(".sheet.show")) close();
  });
  boot();
  window.kcTasks = { open, close, tick, nextRun, runTask, list, card, morning: openMorning };
})();
