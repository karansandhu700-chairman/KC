(function() {
  "use strict";
  if (window.kcAgent) return;
  const K = window.kcAgentCore, $ = (s, r) => (r || document).querySelector(s);
  const T = (s, ...a) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
    } catch (_) {
      return s;
    }
  };
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const COST = 5;
  const mind = () => S.kcAgent = K.mind(S.kcAgent), RUN = {};
  const closed = () => S.platinum && S.platinum.profile === "private" || window.KeyChatLocalOnly && window.KeyChatLocalOnly.enabled;
  const server = () => (window.KC_CONFIG && window.KC_CONFIG.accountsUrl || "").replace(/\/+$/, ""), session = () => {
    try {
      return kcSession();
    } catch (_) {
      return "";
    }
  };
  const ICO = { ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', no: '<path d="M12 6v7M12 17.500v.1"/>', dot: '<circle cx="12" cy="12" r="3"/>', x: '<path d="M7 7l10 10M17 7L7 17"/>', bin: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>' };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
  const calc = (code) => window.kcEngine.calc(code);
  async function search(q, signal) {
    if (closed()) return [];
    let has = false;
    try {
      has = candidates({ search: true }).length > 0;
    } catch (_) {
    }
    if (has) try {
      const r = await routeChat([{ role: "user", content: "Search the web for: " + q + "\n\nReport what you find in at most 250 words, with the source address after each fact." }], { vision: false, search: true }, () => {
      }, signal);
      if (r && r.text) return [{ title: "Web search", url: "", text: r.text }];
    } catch (e) {
      if (e.stopped) throw e;
    }
    return window.kcFreeSearch ? window.kcFreeSearch.search(q, signal) : [];
  }
  const ownerPass = () => window.kcAccount && kcAccount.pass ? kcAccount.pass() : void 0;
  async function read(url, signal) {
    if (closed() || !server()) return null;
    return window.kcEngine.read(url, signal, ownerPass());
  }
  const facts = () => (S.memory || []).slice(-15).map((x) => String(x).slice(0, 160));
  const offline = () => navigator.onLine === false, noNet = () => Object.assign(new Error("No internet connection."), { busy: true, offline: true }), newDay = () => Math.floor(Date.now() / 864e5 + 1) * 864e5 + 3e5;
  function why(e) {
    if (e.stopped) return e;
    if (offline()) return noNet();
    if (/^\d{3}\b|TypeError|is not a function|JSON/.test(e.message)) e.message = "The AI gave no answer for this step.";
    if (e.limit) {
      e.busy = true;
      e.again = e.again || newDay();
    }
    return e;
  }
  function hands(job, signal, changed) {
    return {
      mind: mind(),
      facts: facts(),
      room: session() ? 27e3 : 13e3,
      today: (/* @__PURE__ */ new Date()).toDateString(),
      changed,
      calc,
      search,
      read: (u, s) => read(u, s).catch((e) => {
        if (s && s.aborted) throw e;
        return null;
      }),
      ask: (messages, o) => offline() ? Promise.reject(noNet()) : routeChat(messages, {
        vision: false,
        search: false,
        noAuto: true,
        maxTokens: o.think ? 2600 : o.max,
        task: o.think && o.bare ? "code" : ""
        /* the second look is another model's */
      }, () => {
      }, signal).catch((e) => {
        throw why(e);
      }),
      draw: async (words, s) => {
        try {
          return (await generateImage(words, s)).data;
        } catch (e) {
          if (s && s.aborted) throw e;
          const w = String(e && e.message || "");
          throw new Error(/^[A-Z].{12,}/.test(w) && !/fetch|HTTP|JSON|^\w+Error/.test(w) ? w : "The picture could not be drawn this time.");
        }
      }
    };
  }
  const jobOf = (c) => {
    const m = c && c.msgs[c.msgs.length - 1];
    return m && m.agent ? m : null;
  };
  const running = (c) => {
    const m = jobOf(c);
    return !!(m && RUN[m.agent.id]);
  };
  function start(goal, o) {
    o = o || {};
    const say = String(goal || "").trim();
    if (!say) return Promise.resolve(null);
    if (Object.keys(RUN).length >= 2) {
      toast(T("Two jobs are already running. Wait for one to finish."));
      return Promise.resolve(null);
    }
    if (!o.free && window.kcPlan && !kcPlan.useOrWall("chat", COST)) return Promise.resolve(null);
    let c = o.chat;
    if (!c) {
      c = { id: uid(), title: (o.title || say).slice(0, 48), msgs: [], updated: Date.now(), kcAgent: true };
      if (o.agentId) c.agentId = o.agentId;
      if (o.task) c.task = o.task;
      S.chats.unshift(c);
    }
    const old = jobOf(c);
    if (old && old.agent.status === "waiting") stop(old.agent.id);
    c.kcAgent = true;
    if (!o.quiet) S.cur = c.id;
    const last = [...c.msgs].reverse().find((m2) => m2.agent && (m2.agent.status === "done" || m2.agent.status === "partly"));
    const job = K.start(say, { files: o.files, name: o.name, role: o.role, plan: o.plan, before: last ? { goal: last.agent.goal, text: K.all(last.agent), wrong: last.agent.liked === -1, web: (last.agent.seen || []).length > 0 || last.agent.steps.some((s) => s.use === "search" || s.use === "read") } : null });
    job.paid = !o.free;
    const m = { role: "assistant", content: "", agent: job, t: Date.now() };
    c.msgs.push({ role: "user", content: say, t: Date.now() }, m);
    c.updated = Date.now();
    save();
    try {
      renderAll();
    } catch (_) {
    }
    return go(c, m);
  }
  async function go(c, m) {
    const job = m.agent, ctl = new AbortController();
    if (RUN[job.id]) return m;
    RUN[job.id] = ctl;
    job.status = "running";
    job.error = "";
    let kept = 0;
    try {
      keepAwake(true);
    } catch (_) {
    }
    const beat = setInterval(() => {
      job.beat = Date.now();
    }, 2e4);
    await K.run(job, hands(job, ctl.signal, (j) => {
      j.beat = Date.now();
      if (Date.now() - kept > 1500) {
        kept = Date.now();
        save();
      }
      paint(m);
    }), ctl.signal);
    clearInterval(beat);
    delete RUN[job.id];
    if (!Object.keys(RUN).length && typeof busy !== "undefined" && !busy) try {
      keepAwake(false);
    } catch (_) {
    }
    finish(c, m);
    passOn();
    return m;
  }
  const WAITS = [0.2, 0.5, 1, 3, 10, 30], timers = {}, steps = (j) => j.steps.filter((s) => s.state === "done").length + (j.steps.length ? 1 : 0);
  function rest(c, m) {
    const j = m.agent;
    if (!j.busy || jobOf(c) !== m) return false;
    const n = steps(j);
    if (n > (j.reached || 0)) {
      j.reached = n;
      j.tries = 0;
    }
    if (j.why === "offline") {
      j.next_at = Date.now() + 6e4;
      j.status = "waiting";
      arm(j);
      return true;
    }
    if ((j.tries || 0) >= WAITS.length) return false;
    j.next_at = Math.max(j.again ? j.again + Math.random() * 3e5 : 0, Date.now() + WAITS[j.tries || 0] * 6e4);
    j.tries = (j.tries || 0) + 1;
    j.status = "waiting";
    arm(j);
    return true;
  }
  function arm(j) {
    clearTimeout(timers[j.id]);
    timers[j.id] = setTimeout(() => {
      if (j.why === "offline" && offline()) {
        j.next_at = Date.now() + 6e4;
        return arm(j);
      }
      const f = find(j.id);
      if (f && f.m.agent.status === "waiting" && jobOf(f.c) === f.m) go(f.c, f.m);
    }, Math.min(2e9, Math.max(300, j.next_at - Date.now())));
  }
  const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  function finish(c, m) {
    const job = m.agent;
    let ready = job.status === "done" || job.status === "partly";
    const t = c.task && autos().find((x) => x.id === c.task);
    delete job.beat;
    const body = () => K.main(job) || (ready ? job.steps.filter((s) => K.shown(s) && s.state === "done" && s.out && (s.make === "email" || s.make === "message")).map((s) => s.out).join("\n\n") || T("Your work is ready below.") : K.made(job) ? T("Finished so far:") : "");
    if (job.status === "failed" && rest(c, m)) {
      m.content = body();
      c.updated = Date.now();
      save();
      try {
        renderAll();
      } catch (_) {
      }
      if (page && !page.hidden) home();
      return;
    }
    if (job.status === "failed" && K.made(job)) K.settle(job);
    ready = job.status === "done" || job.status === "partly";
    if (ready && t) {
      t.lastOk = true;
      t.lastErr = "";
    }
    m.content = body();
    m.meta = job.meta && { provider: job.meta.provider, model: job.meta.model, p: job.meta.p, ms: job.ms };
    delete job.meta;
    if (!ready && window.kcPlan && job.paid && (job.calls < 1 || job.status === "failed" && !K.made(job))) try {
      job.paid = false;
      job.owed = true;
      kcPlan.giveBack("chat", COST);
    } catch (_) {
    }
    c.updated = Date.now();
    save();
    try {
      renderAll();
    } catch (_) {
    }
    if (page && !page.hidden) home();
  }
  function stop(id) {
    if (RUN[id]) return RUN[id].abort();
    const f = find(id);
    if (f && f.m.agent.status === "waiting") {
      clearTimeout(timers[id]);
      f.m.agent.status = "stopped";
      f.m.agent.error = "";
      finish(f.c, f.m);
    }
  }
  function follow(c, text, files) {
    const box = $("#input");
    if (box && asks != null) {
      box.placeholder = asks;
      asks = null;
    }
    if (running(c)) {
      toast(T("KC agent is still working on the last job."));
      return true;
    }
    const a = window.KCAgents && KCAgents.agentOf && KCAgents.agentOf(c);
    start(text, { chat: c, files, name: a && a.name, role: a && a.instructions });
    return true;
  }
  const PHASE = { plan: "Making a plan", work: "Doing the work", check: "Checking the result", fix: "Improving it" };
  const TOOL = { search: "searching", read: "searching", calc: "solving", write: "composing" };
  const stepRow = (s, live) => `<li class="${s.state}"><i>${s.state === "done" ? svg("ok") : s.state === "fail" ? svg("no") : live && s.state === "run" ? "" : svg("dot")}</i><span><bdi>${E(s.do)}</bdi>${s.sub ? `<small>${E(s.sub)}</small>` : ""}</span></li>`;
  function top(job) {
    const live = job.status === "running" && RUN[job.id], ready = job.status === "done" || job.status === "partly";
    if (live) {
      const words = T(PHASE[job.phase] || "Making a plan"), cur = job.steps.find((s) => s.state === "run");
      return `<div class="kag-now">${window.kcDesign ? kcDesign.thinking(words, cur ? TOOL[cur.use] : job.phase === "check" ? "searching" : "solving") : E(words)}<button class="btn ghost" data-kag="stop" type="button">${E(T("Stop"))}</button></div>${job.steps.length ? `<ol>${job.steps.map((s) => stepRow(s, true)).join("")}</ol>` : ""}`;
    }
    const rows = job.steps.length ? `<ol>${job.steps.map((s) => stepRow(s)).join("")}</ol>` : "";
    if (job.status === "waiting") {
      const off = job.why === "offline", day = job.why === "limit", soon = job.next_at - Date.now() < 5e4;
      return `<div class="kag-end bad"><b>${E(T(off ? "Waiting for the internet" : day ? "Today's free AI is used up" : "The AI is busy right now"))}</b>${day && job.error ? `<p>${E(T(job.error))}</p>` : ""}<p>${E(off ? T("KC agent carries on by itself when you are online again.") : soon ? T("KC agent carries on by itself in a few seconds.") : T("KC agent carries on by itself at {1}, while KC is open.", clock(job.next_at)))}</p>${rows}<div class="kag-two"><button class="btn" data-kag="go" type="button">${E(T("Try again"))}</button><button class="btn ghost" data-kag="stop" type="button">${E(T("Stop"))}</button></div></div>`;
    }
    if (!ready) return `<div class="kag-end bad"><b>${E(T(job.status === "failed" ? "This did not work" : "Stopped"))}</b>${job.error ? `<p>${E(T(job.error))}</p>` : ""}${rows}${job.owed && job.status === "failed" ? `<p>${E(T("This try was not counted. Try again in a minute, or ask for less at once."))}</p>` : ""}<button class="btn" data-kag="go" type="button">${E(T(job.steps.some((s) => s.state === "done") ? "Carry on" : "Try again"))}</button></div>`;
    const good = job.checks.filter((c) => c && c.ok).length;
    return `<details class="kag-how ${job.status}"><summary><i>${svg(job.status === "done" ? "ok" : "no")}</i><b>${E(T(job.status === "partly" ? (job.miss || []).length ? "Something is still missing" : "Not everything is right yet" : job.checked ? "Done and checked" : "Done, but not checked a second time"))}</b><small>${job.checked && !(job.miss || []).length ? good + "/" + job.done.length : ""}</small></summary>
      ${job.checked ? `<h4>${E(T("Checked against your goal"))}</h4><ul>${job.done.map((d, i) => `<li class="${job.checks[i] && job.checks[i].ok ? "done" : "fail"}"><i>${svg(job.checks[i] && job.checks[i].ok ? "ok" : "no")}</i><span><bdi>${E(d)}</bdi></span></li>`).join("")}</ul>` : ""}
      <h4>${E(T("How it was done"))}</h4><ol>${job.steps.map((s) => stepRow(s)).join("")}${job.round ? `<li class="done"><i>${svg("ok")}</i><span>${E(T("Improving it"))}: ${job.round}\xD7</span></li>` : ""}</ol>
      ${job.assumed.length ? `<h4>${E(T("It had to assume"))}</h4><ul class="plain">${job.assumed.map((a) => `<li><bdi>${E(a)}</bdi></li>`).join("")}</ul>` : ""}</details>
      ${(job.lost || []).length ? `<p class="kag-note"><b>${E(T("Nothing was found for this"))}</b> ${job.lost.map((d) => `<bdi>${E(d)}</bdi>`).join(", ")}</p>` : ""}${job.status === "partly" && !(job.miss || []).length ? `<ul class="kag-open">${job.done.map((d, i) => job.checks[i] && !job.checks[i].ok ? `<li><bdi>${E(d)}</bdi></li>` : "").join("")}</ul>` : ""}`;
  }
  const fileName = (s) => {
    const h = (/^#\s+(.+)$/m.exec(s.out) || [])[1] || s.title || s.do;
    return (window.KCTools ? KCTools.fileName(h.replace(/[*_`#[\]]/g, "")) : "kc") + "." + s.make;
  };
  function end(job) {
    const ready = job.status === "done" || job.status === "partly";
    if (!ready && (job.status === "running" || !K.made(job))) return "";
    const P = [];
    job.steps.forEach((s, i) => {
      if (!K.shown(s) || s.state !== "done") return;
      if (K.FILES[s.make]) {
        const n = fileName(s);
        P.push(`<button class="btn filedl" data-dl="agent" data-kag="file" data-n="${i}" type="button" title="${E(n)}"><span>${E(T("Download {1}", n))}</span></button><details class="kag-in"><summary>${E(T("Show what is in it"))}</summary><div class="b" dir="auto">${md(s.out)}</div></details>`);
      } else if (s.make === "email") {
        const p = window.KCTools && KCTools.emailParts(s.out), to = (job.goal.match(/[^\s<>,;:"'()]+@[^\s<>,;:"'()]+\.[a-z]{2,}/gi) || []).slice(0, 5);
        if (p) P.push(`<div class="mailacts"><a class="btn" href="${E(KCTools.mailtoLink(to, p.subject, p.body))}">${E(T("Open in email app"))}</a><a class="btn ghost" href="${E(KCTools.gmailLink(to, p.subject, p.body))}" target="_blank" rel="noopener">${E(T("Open in Gmail"))}</a></div>`);
      } else if (s.make === "message") P.push(`<div class="mailacts"><button class="btn" data-kag="share" data-n="${i}" type="button">${E(T("Share"))}</button></div>`);
      else if (s.make === "image" && s.pic) P.push(`<img class="genimg" src="${E(s.pic)}" alt="${E(s.do)}"><button class="btn ghost" data-kag="pic" data-n="${i}" type="button">${E(T("Download full size"))}</button>`);
      else if (s.make === "site") P.push(`<details class="kag-in"><summary>${E(T("Show what is in it"))}</summary><div class="b" dir="auto">${md(s.out)}</div></details><button class="btn" data-kag="site" data-n="${i}" type="button">${E(T("Build it in Code"))}</button>`);
    });
    if (ready && job.needs && job.needs.length) P.push(`<p class="kag-note"><b>${E(T("You still need to fill in"))}</b> ${job.needs.map(E).join(" ")}</p>`);
    if (job.learned) P.push(`<p class="kag-note"><b>${E(T("Learned for next time"))}</b> <bdi>${E(job.learned.do)}</bdi></p>`);
    if (job.miss && job.miss.length) {
      const L = job.steps.filter((s) => K.shown(s) && s.state !== "done"), pic = L.length === 1 && L[0].make === "image", said = [...new Set(L.map((s) => s.err).concat(job.error).filter(Boolean))].slice(0, 1);
      P.push(`<div class="kag-end bad kag-miss"><b>${E(T("Still missing"))}</b><ul class="kag-open">${L.map((s) => `<li><bdi>${E(s.do)}</bdi></li>`).join("")}</ul>${said.map((x) => `<p>${E(T(x))}</p>`).join("")}${L.filter((s) => s.half).map((s) => `<details class="kag-in"><summary>${E(T("Show the unfinished part"))}</summary><div class="b" dir="auto">${md(s.half)}</div></details>`).join("")}<button class="btn" data-kag="go" type="button">${E(T(pic ? "Try the picture again" : "Finish the rest"))}</button></div>`);
    }
    if (!ready) return P.join("");
    P.push(`<div class="kag-ask">${job.liked ? "" : `<span>${E(T("Was this right?"))}</span><button class="btn ghost" data-kag="yes" type="button">${E(T("Yes, exactly"))}</button>`}<button class="btn ghost" data-kag="change" type="button">${E(T("Change something"))}</button><button class="btn ghost" data-kag="repeat" type="button">${E(T("Repeat by itself"))}</button></div>`);
    if (job.next) P.push(`<button class="kag-next" data-kag="next" type="button">${E(job.next)}</button>`);
    return P.join("");
  }
  let asks = null;
  const find = (id) => {
    for (const c of S.chats) for (const m of c.msgs || []) if (m.agent && m.agent.id === id) return { c, m };
    return null;
  };
  function paint(m, root) {
    (root || document).querySelectorAll(`.kagslot[data-job="${m.agent.id}"]`).forEach((el) => {
      const part = el.dataset.part, open2 = el.querySelector("details.kag-how[open]");
      const now = el.querySelector(".kag-now"), html = part === "top" ? top(m.agent) : end(m.agent);
      if (part === "top" && now && RUN[m.agent.id]) {
        const words = T(PHASE[m.agent.phase] || "Making a plan"), s = now.querySelector(".kd-say");
        if (s && window.kcDesign) kcDesign.say(s, words);
        let ol = el.querySelector("ol");
        if (!ol && m.agent.steps.length) {
          ol = document.createElement("ol");
          el.appendChild(ol);
        }
        if (ol) ol.innerHTML = m.agent.steps.map((x) => stepRow(x, true)).join("");
        return;
      }
      el.innerHTML = html;
      if (open2) {
        const d = el.querySelector("details.kag-how");
        if (d) d.open = true;
      }
      if (typeof enhance === "function") el.querySelectorAll(".b").forEach(enhance);
      if (window.kcDesign && kcDesign.wake) kcDesign.wake();
    });
  }
  function fill(root, msgs) {
    root.querySelectorAll(".kagslot:empty").forEach((el) => {
      const m = msgs[+el.dataset.i];
      if (m && m.agent) paint(m, root);
    });
  }
  async function tap(b) {
    const slot = b.closest(".kagslot"), f = slot && find(slot.dataset.job);
    if (!f) return;
    const { c, m } = f, job = m.agent, act = b.dataset.kag, s = job.steps[+b.dataset.n];
    if (act === "stop") {
      stop(job.id);
      b.disabled = true;
    } else if (act === "go") {
      if (Object.keys(RUN).length >= 2) return void toast(T("Two jobs are already running. Wait for one to finish."));
      if (job.owed && window.kcPlan && !kcPlan.useOrWall("chat", COST)) return;
      if (job.owed) {
        job.owed = false;
        job.paid = true;
      }
      clearTimeout(timers[job.id]);
      K.again(job);
      go(c, m);
    } else if (act === "file") {
      if (!s.counted && window.kcPlan && !kcPlan.useOrWall("file")) return;
      s.counted = 1;
      b.disabled = true;
      try {
        const n = fileName(s), r = await buildFile(s.make, s.out, n.replace(/\.\w+$/, ""), job.title);
        saveBlob(r.bytes, n, r.mime);
        save();
      } catch (e) {
        s.counted = 0;
        try {
          kcPlan.giveBack("file");
        } catch (_) {
        }
        toast(e.message);
      }
      b.disabled = false;
    } else if (act === "pic") {
      const a = document.createElement("a");
      a.href = s.pic;
      a.download = "kc-picture.png";
      a.click();
    } else if (act === "share") {
      try {
        if (navigator.share) return void await navigator.share({ text: s.out });
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
      try {
        await navigator.clipboard.writeText(s.out);
        toast(T("Copied"));
      } catch (_) {
        prompt(T("Copy"), s.out);
      }
    } else if (act === "site") {
      openAgent();
      const i = $("#aHIn");
      if (i) {
        i.value = s.out.slice(0, 6e3);
        $("#aHGo").click();
      }
    } else if (act === "yes") {
      job.liked = 1;
      const r = K.recipe(mind(), job.goal);
      if (r) r.ok++;
      K.score(mind(), job.lessons.map((l) => l.id), true);
      save();
      paint(m);
      toast(T("Thanks. It will work like this again."));
    } else if (act === "change") {
      if (!job.liked) {
        job.liked = -1;
        K.score(mind(), job.lessons.map((l) => l.id), false, true);
        save();
      }
      const i = $("#input");
      if (i) {
        if (asks == null) asks = i.placeholder;
        i.placeholder = T("What should be different?");
        i.focus();
      }
    } else if (act === "next") follow(c, job.next);
    else if (act === "repeat") {
      open();
      repeat(job.goal, job);
    }
  }
  const free = () => {
    try {
      return !kcPlan.pro();
    } catch (_) {
      return false;
    }
  };
  let page = null;
  const jobs = () => {
    const L = [];
    for (const c of S.chats) if (c.kcAgent) {
      const m = jobOf(c);
      if (m) L.push({ c, j: m.agent });
    }
    return L.slice(0, 6);
  };
  const autos = () => (S.tasks || []).filter((t) => t.agent);
  function ui() {
    if (page) return;
    page = document.createElement("div");
    page.id = "kcAgent";
    page.hidden = true;
    page.setAttribute("role", "dialog");
    page.setAttribute("aria-label", T("KC agent"));
    page.innerHTML = `<div class="ph"><button class="ib" data-a="back" aria-label="${E(T("Back"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b>${E(T("KC agent"))}</b><button class="ib" data-a="close" aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="pb"></div>`;
    document.body.appendChild(page);
    page.addEventListener("click", click);
    page.addEventListener("keydown", (e) => {
      if (e.target.id === "kagGoal" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) begin();
    });
  }
  const STARTERS = ["Write 7 days of Instagram posts for my bakery", "Make a monthly budget in Excel: I earn 1200", "Write a one-page business plan for my idea"];
  function home() {
    ui();
    $('[data-a="back"]', page).hidden = true;
    const L = jobs(), A = autos(), M = mind(), R = K.record(M), box = $("#kagGoal", page), val = box && !$("#kagFreq", page) ? box.value : "";
    $(".pb", page).innerHTML = (window.kcDesign ? kcDesign.scene("compass", "sun", T("Give KC agent a goal. It makes a plan, does the work, checks it and learns from it.")) : "") + `<label for="kagGoal">${E(T("What should it get done?"))}</label><textarea id="kagGoal" maxlength="6000" rows="3" placeholder="${E(T("For example: a price list as PDF, and the email that offers it"))}"></textarea>
      <div class="row"><button class="b2 main" data-a="begin" type="button">${E(T("Start the job"))}</button><button class="b2" data-a="repeat" type="button">${E(T("Repeat by itself"))}</button></div>
      <p class="note">${E(T("It never sends, pays or deletes anything. That part is always your tap."))}${free() ? " " + E(T("One job uses 5 of your free messages.")) : ""}</p>
      ${L.length ? `<h3>${E(T("Last jobs"))}</h3>${L.map(({ c, j }) => `<button class="tk open" data-chat="${E(c.id)}" type="button"><b><bdi>${E(j.title)}</bdi></b><small>${E(T(RUN[j.id] ? PHASE[j.phase] || "Making a plan" : j.status === "done" ? j.checked ? "Done and checked" : "Done, but not checked a second time" : j.status === "partly" ? (j.miss || []).length ? "Something is still missing" : "Not everything is right yet" : j.status === "waiting" ? j.why === "offline" ? "Waiting for the internet" : j.why === "limit" ? "Today's free AI is used up" : "The AI is busy right now" : j.status === "failed" ? "This did not work" : "Stopped"))}</small></button>`).join("")}` : `<div class="kag-try">${STARTERS.map((s) => `<button class="b2" data-say="${E(s)}" type="button">${E(T(s))}</button>`).join("")}</div>`}
      ${A.length ? `<h3>${E(T("Runs by itself"))}</h3>${A.map((t) => `<div class="tk"><b><bdi>${E(t.title)}</bdi></b><small>${E(T("Next: ") + new Date(t.next).toLocaleString())}${t.away ? " \xB7 " + E(T("Also when KC is closed")) : ""}${t.on ? "" : " \xB7 " + E(T("paused"))}</small>${t.lastErr && !t.lastOk ? `<small class="bad">${E(T(t.lastErr))}</small>` : ""}<div class="row">${t.lastChat ? `<button class="b2" data-chat="${E(t.lastChat)}" type="button">${E(T("See result"))}</button>` : ""}<button class="b2 danger" data-off="${E(t.id)}" type="button">${E(T("Delete"))}</button></div></div>`).join("")}` : ""}
      <button class="tk open" data-a="tasks" type="button" style="margin-top:24px"><b>${E(T("Scheduled tasks"))}</b><small>${E(((n) => n ? T("Runs by itself") + ": " + n : T("For example: every morning at 8, give me 3 Instagram post ideas for my shop."))((S.tasks || []).filter((t) => !t.agent && t.on).length))}</small></button>
      <h3>${E(T("What it has learned"))}</h3>${R.jobs >= 3 ? `<p class="kag-rec">${E(T("Right at the first check: {1} of the last {2} jobs", R.first, R.jobs))}</p>` : ""}
      ${M.lessons.length ? M.lessons.map((l) => `<div class="tk les${l.on ? "" : " off"}"><div><b><bdi>${E(l.do)}</bdi></b><small><bdi>${E(l.when)}</bdi> \xB7 ${E(T(l.by === "you" ? "From your correction" : "From a mistake it fixed"))}${l.used ? " \xB7 " + E(T("Used {1}\xD7, helped {2}\xD7", l.used, l.ok)) : ""}${l.on ? "" : " \xB7 " + E(T("Switched off: it did not help"))}</small></div><button class="ib" data-forget="${E(l.id)}" type="button" aria-label="${E(T("Delete"))}">${svg("bin")}</button></div>`).join("") + `<p class="note">${E(T("These are notes on this device. You can read and delete every one."))}</p>` : `<p class="note">${E(T("Nothing yet. When it has to fix a mistake, or when you correct it, it keeps a short rule for the next job."))}</p>`}
      <h3>${E(T("Agents"))}</h3><button class="b2" data-a="team" type="button">${E(T("Choose an agent for a special job"))}</button>`;
    $("#kagGoal", page).value = val;
  }
  let rep = null;
  function repeat(goal, job) {
    ui();
    rep = { job };
    $('[data-a="back"]', page).hidden = false;
    const can = !!(session() && server()), D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    $(".pb", page).innerHTML = `<label for="kagGoal">${E(T("What should it get done?"))}</label><textarea id="kagGoal" maxlength="2000" rows="4"></textarea>
      <label for="kagFreq">${E(T("How often"))}</label><select id="kagFreq"><option value="daily">${E(T("Every day"))}</option><option value="weekly">${E(T("Every week"))}</option></select>
      <div id="kagDayBox" hidden><label for="kagDay">${E(T("Day"))}</label><select id="kagDay">${D.map((d, i) => `<option value="${i}">${E(T(d))}</option>`).join("")}</select></div>
      <label for="kagTime">${E(T("Time"))}</label><input type="time" id="kagTime" value="08:00">
      <label class="chk"><input type="checkbox" id="kagAway"${can ? "" : " disabled"}> ${E(T("Also when KC is closed"))}</label>
      <p class="note">${E(T(can ? "For this, KC's server keeps the goal, the lessons and what KC remembers about you until you delete the job, and results for 14 days. While KC is closed it opens pages named in the goal, but it can't search the web." : "Sign in to let it work while KC is closed."))}</p>
      <div class="err" id="kagErr" role="alert"></div><div class="row"><button class="b2 main" data-a="save" type="button">${E(T("Save task"))}</button><button class="b2" data-a="back" type="button">${E(T("Cancel"))}</button></div>`;
    $("#kagGoal", page).value = goal || "";
    const now = /* @__PURE__ */ new Date();
    $("#kagDay", page).value = now.getDay();
    $("#kagFreq", page).onchange = (e) => {
      $("#kagDayBox", page).hidden = e.target.value !== "weekly";
    };
  }
  async function ring() {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") return false;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;
    const reg = await navigator.serviceWorker.ready, key = Uint8Array.from(atob((await tell("pushKey")).key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await (await caches.open("kc-words")).put(new URL("kc-push-words", location.href), new Response(JSON.stringify({ title: "KC", body: T("Your job is ready. Tap to read it."), ask: window.kcAccount && kcAccount.user && (kcAccount.user() || {}).owner && window.KC_CONFIG.accountsUrl || void 0 })));
    await tell("pushRegister", { token: sub.endpoint, platform: "web" });
    try {
      localStorage.setItem("kc-rung", session().slice(-12));
    } catch (_) {
    }
    return true;
  }
  async function saveRepeat() {
    const goal = $("#kagGoal", page).value.trim(), err = $("#kagErr", page);
    if (!goal) {
      err.textContent = T("Write what KC should do.");
      return;
    }
    const j = rep && rep.job, same = j && j.goal === goal && j.status === "done", t = { id: "t" + Date.now().toString(36), title: (same ? j.title : goal).slice(0, 60), prompt: goal.slice(0, 2e3), agent: true, freq: $("#kagFreq", page).value, day: +$("#kagDay", page).value, date: "", time: $("#kagTime", page).value || "08:00", on: true, away: $("#kagAway", page).checked, created: Date.now() };
    if (same && K.keepable(j)) t.plan = { title: j.title, done: j.done, assumed: j.assumed, steps: j.steps.map((s) => ({ do: s.do, use: s.use, make: s.make, q: s.q })) };
    t.next = window.kcTasks.nextRun(t, Date.now());
    const far = t.away, may = far ? ring().catch(() => false) : null;
    if (t.away) {
      const b = $('[data-a="save"]', page);
      b.disabled = true;
      try {
        const a = away(t);
        await tell("agentSave", a);
        t.told = mark(a);
      } catch (e) {
        err.textContent = T(e.message);
        b.disabled = false;
        return;
      }
    }
    window.kcTasks.list().unshift(t);
    save();
    try {
      if (!far && "Notification" in window && Notification.permission === "default") Notification.requestPermission();
    } catch (_) {
    }
    toast(T("Saved. Next run: ") + new Date(t.next).toLocaleString());
    home();
    if (may) may.then((on) => {
      if (on) toast(T("KC tells you when it is ready, also when KC is closed."));
    });
  }
  function begin(say) {
    const g = say || $("#kagGoal", page).value.trim();
    if (!g) {
      $("#kagGoal", page).focus();
      return;
    }
    if (Object.keys(RUN).length >= 2) return void toast(T("Two jobs are already running. Wait for one to finish."));
    $("#kagGoal", page).value = "";
    close();
    try {
      closeSide();
    } catch (_) {
    }
    start(g).then((m) => {
      if (!m) {
        const b = $("#kagGoal", page);
        if (b && !b.value) b.value = g;
      }
    });
  }
  function click(e) {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.a === "close") close();
    else if (d.a === "back") home();
    else if (d.a === "begin") begin();
    else if (d.a === "repeat") repeat($("#kagGoal", page).value.trim());
    else if (d.a === "save") saveRepeat();
    else if (d.a === "tasks") {
      close();
      window.kcTasks.open();
    } else if (d.a === "team") {
      close();
      if (window.KCAgents) KCAgents.open();
    } else if (d.say) {
      $("#kagGoal", page).value = T(d.say);
      $("#kagGoal", page).focus();
    } else if (d.chat) {
      S.cur = d.chat;
      close();
      try {
        renderAll();
        closeSide();
      } catch (_) {
      }
    } else if (d.forget) {
      const M = mind(), was = M.lessons.slice();
      M.lessons = was.filter((l) => l.id !== d.forget);
      save();
      home();
      passOn();
      (window.kcUndoToast || function() {
      })(T("Deleted"), () => {
        mind().lessons = was;
        save();
        home();
        passOn();
      });
    } else if (d.off) {
      const t = (S.tasks || []).find((x) => x.id === d.off);
      if (!t) return;
      S.tasks = S.tasks.filter((x) => x !== t);
      save();
      home();
      if (t.away) tell("agentDrop", { id: t.id }).catch(() => {
        S.dropAway = (S.dropAway || []).concat(t.id);
        save();
      });
    }
  }
  function open() {
    ui();
    page.hidden = false;
    home();
    $(".pb", page).scrollTop = 0;
  }
  function close() {
    if (page) page.hidden = true;
  }
  async function tell(action, o) {
    const r = await fetch(server(), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action, session: session() }, o)), keepalive: action === "agentNotes" }), j = await r.json().catch(() => null);
    if (!j || !j.ok) throw new Error(j && j.error || "KC's server did not answer. Try again in a moment.");
    return j;
  }
  function away(t) {
    const L = K.pick(mind(), t.prompt).map((l) => ({ when: l.when, do: l.do }));
    return { id: t.id, goal: t.prompt, title: t.title, next: t.next, every: t.freq === "weekly" ? 7 : 1, done: (t.plan && t.plan.done || []).join("\n").slice(0, 900), notes: L.map((l) => l.when + ": " + l.do).join("\n").slice(0, 1500), facts: facts().join("\n").slice(0, 1500), tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "" };
  }
  const mark = (a) => [...a.notes + "\n" + a.facts].reduce((h, c) => h * 31 + c.codePointAt(0) | 0, 7);
  async function teach() {
    if (!session() || !server()) return 0;
    let n = 0;
    for (const t of autos().filter((t2) => t2.away).slice(0, 5)) {
      const a = away(t), m = mark(a);
      if (t.told === m) continue;
      if (!(await tell("agentNotes", { id: a.id, notes: a.notes, facts: a.facts })).there) continue;
      t.told = m;
      n++;
    }
    if (n) save();
    return n;
  }
  const passOn = () => {
    teach().catch(() => {
    });
  };
  async function runTask(t) {
    const m = await start(t.prompt, { quiet: true, free: true, task: t.id, title: "\u23F0 " + t.title, plan: t.plan });
    if (!m) throw Object.assign(new Error(T("Two jobs are already running. Wait for one to finish.")), { later: true });
    const j = m.agent, f = find(j.id);
    t.lastChat = f && f.c.id;
    if (j.status === "waiting") throw Object.assign(new Error(T("KC agent carries on by itself at {1}, while KC is open.", clock(j.next_at))), { waits: true });
    if (j.status === "stopped") throw Object.assign(new Error(T("Stopped")), { waits: true });
    if (j.status === "failed") throw new Error(j.error || T("Stopped"));
    if (t.plan && !K.keepable(t.plan)) delete t.plan;
    else if (j.status === "done" && !t.plan && K.keepable(j)) t.plan = { title: j.title, done: j.done, assumed: j.assumed, steps: j.steps.map((s) => ({ do: s.do, use: s.use, make: s.make, q: s.q })) };
    return K.all(j);
  }
  async function inbox() {
    if (!session() || !server()) return 0;
    const mine = autos().filter((t) => t.away);
    if (!mine.length && !(S.dropAway || []).length) return 0;
    if (mine.length && "Notification" in window && Notification.permission === "granted" && localStorage.getItem("kc-rung") !== session().slice(-12)) ring().catch(() => {
    });
    for (const id of S.dropAway || []) try {
      await tell("agentDrop", { id });
      S.dropAway = S.dropAway.filter((x) => x !== id);
    } catch (_) {
      break;
    }
    const r = await tell("agentInbox", { since: S.agentSeen || 0 });
    let n = 0;
    for (const o of r.done || []) {
      S.agentSeen = Math.max(S.agentSeen || 0, o.at);
      const t = mine.find((x) => x.id === o.job);
      if (!t) continue;
      t.last = o.at;
      t.lastOk = !!o.ok;
      t.lastErr = o.ok ? "" : o.text;
      if (!o.ok) continue;
      const j = Object.assign(K.start(t.prompt), { title: t.title, status: o.open ? "partly" : "done", phase: "", checked: !!o.checks.length, done: o.checks.map((c2) => c2.what), checks: o.checks, open: o.open, round: o.round, needs: K.blanks(o.text), first: o.round === 0 && !o.open, steps: [{ do: t.title, use: "write", make: "answer", state: "done", out: o.text }] });
      const c = { id: "ta" + o.at.toString(36) + t.id, title: ("\u23F0 " + t.title + " \xB7 " + new Date(o.at).toLocaleDateString()).slice(0, 60), msgs: [{ role: "user", content: t.prompt, t: o.at }, { role: "assistant", content: o.text, agent: j, t: o.at }], updated: o.at, kcAgent: true, task: t.id };
      if (!S.chats.some((x) => x.id === c.id)) {
        S.chats.unshift(c);
        t.lastChat = c.id;
        n++;
      }
    }
    for (const x of r.jobs || []) {
      const t = mine.find((y) => y.id === x.id);
      if (t && x.next > Date.now()) t.next = x.next;
    }
    for (const t of mine) if (!(r.jobs || []).some((x) => x.id === t.id)) {
      t.away = false;
      t.next = window.kcTasks.nextRun(t, Date.now());
    }
    if (n) toast(T("Scheduled task finished: ") + mine.filter((t) => t.last).sort((a, b) => b.last - a.last)[0].title);
    save();
    if (n) try {
      renderAll();
    } catch (_) {
    }
    if (page && !page.hidden) home();
    return n;
  }
  function wake() {
    if (typeof kcAside !== "undefined" && kcAside) return;
    inbox().catch(() => {
    });
    passOn();
    const day = Date.now() - 864e5;
    for (const c of S.chats) {
      const w = jobOf(c);
      if (w && w.agent.status === "waiting" && !RUN[w.agent.id]) {
        if (w.agent.at < day - 864e5) {
          if (K.made(w.agent)) {
            K.settle(w.agent);
            finish(c, w);
          } else stop(w.agent.id);
        } else arm(w.agent);
      }
    }
    for (const c of S.chats) {
      const m = jobOf(c);
      if (!m || m.agent.status !== "running" || RUN[m.agent.id]) continue;
      const j = m.agent;
      if (Date.now() - (j.beat || 0) < 6e4) {
        setTimeout(wake, 65e3);
        continue;
      }
      if (j.at < day || (j.woke || 0) >= 2 || Object.keys(RUN).length) {
        if (Object.keys(RUN).length) {
          setTimeout(wake, 65e3);
          continue;
        }
        if (K.made(j)) K.settle(j);
        else j.status = "stopped";
        finish(c, m);
        continue;
      }
      j.woke = (j.woke || 0) + 1;
      go(c, m);
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-kag]");
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      tap(b);
    }
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && page && !page.hidden && !document.querySelector(".sheet.show")) close();
  });
  window.addEventListener("online", () => {
    for (const id in timers) {
      const f = find(id);
      if (f && f.m.agent.status === "waiting" && f.m.agent.why === "offline") {
        f.m.agent.next_at = Date.now() + 1500;
        arm(f.m.agent);
      }
    }
  });
  document.addEventListener("visibilitychange", () => {
    passOn();
    if (!document.hidden) {
      inbox().catch(() => {
      });
      for (const id in timers) {
        const f = find(id);
        if (f && f.m.agent.status === "waiting") arm(f.m.agent);
      }
    }
  });
  window.kcAgent = { open, close, start, follow, running, fill, runTask, inbox, wake, ring, stop, calc, home, repeat, core: K, away, teach, waits: WAITS };
})();
