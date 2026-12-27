(function() {
  "use strict";
  if (window.kcExamples) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = (q, r) => (r || document).querySelector(q), sheets = () => document.querySelectorAll(".sheet.show").forEach((s) => s.classList.remove("show"));
  const say = (t) => {
    const i = $("#input");
    if (!i) return;
    i.value = T(t);
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.focus();
    try {
      i.setSelectionRange(i.value.length, i.value.length);
    } catch (_) {
    }
  }, tool = (k) => window.kcGlass && kcGlass.start(k);
  const build = (idea) => {
    $("#agentBtn").click();
    loadStart().then(() => window.kcStart && kcStart.open(idea));
  };
  const loadStart = () => window.kcStart ? Promise.resolve() : loadScript("kc-start.js?v=1").catch(() => {
  });
  const LIST = [
    ["website", "make", "Website for a small shop", () => build("Shop website")],
    ["quote", "files", "Quote as a PDF", () => say("Make a PDF quote for: ")],
    ["picture", "pics", "Embroidered picture", () => say("Create an image of ")],
    ["scam", "learn", "Scam check", () => tool("check")],
    ["slides", "files", "Slides that say the point", () => say("Make a PowerPoint about: ")],
    ["look", "pics", "Photo as a knitted doll", () => window.kcLooks ? kcLooks.open() : tool("image")],
    ["budget", "files", "Budget in Excel", () => say("Make an Excel budget: ")],
    ["logo", "pics", "Logos to choose from", () => build("Logo")],
    ["agent", "work", "A whole job, done by the KC agent", () => kcAgentOpen()],
    ["post", "words", "Instagram carousel", () => say("Write an Instagram carousel about: ")],
    ["film", "pics", "Explainer video", () => tool("video")],
    ["cv", "files", "Modern CV in Word", () => say("Turn my notes into a modern one-page CV as a Word file: ")],
    ["app", "make", "App for a business", () => build("Price calculator")],
    ["study", "learn", "Lesson, quiz and mind map", () => tool("study")],
    ["research", "learn", "Research report", () => tool("research")],
    ["letter", "learn", "Letter from an office, explained", () => tool("letter")],
    ["podcast", "words", "Podcast with two voices", () => say("Make a podcast about: ")],
    ["email", "words", "Email to a landlord", () => say("Write an email to: ")],
    ["game", "make", "Small game", () => build("Quiz game")],
    ["translate", "words", "Menu in four languages", () => say("Translate this into Spanish, French and German: ")],
    ["form", "learn", "Form, one question at a time", () => tool("form")],
    ["chart", "learn", "Chart from your numbers", () => say("Draw a chart of: ")],
    ["interview", "words", "Practise a job interview", () => say("Practise a job interview with me. The job: ")],
    ["task", "work", "Post ideas every Monday", () => window.kcTasks && kcTasks.open()]
  ];
  const GROUPS = [["make", "Websites and apps"], ["files", "Files"], ["pics", "Pictures and video"], ["words", "Texts and voice"], ["learn", "Learn and understand"], ["work", "KC works for you"]];
  const row = (id) => LIST.find((x) => x[0] === id), pic = (id) => "examples/pic/" + id + ".webp";
  let words = null;
  const load = () => words || (words = fetch("examples/en.json").then((r) => {
    if (!r.ok) throw new Error();
    return r.json();
  }).catch(() => {
    words = null;
    throw new Error(T("The example could not be loaded. Check your connection and try again."));
  }));
  const two = (n) => (n < 10 ? "0" : "") + n;
  const dates = (s) => s.replace(/\{\{(iso)?([+-]\d+)\}\}/g, (m, iso, n) => {
    const d = new Date(Date.now() + n * 864e5);
    return iso ? d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  });
  const picture = async (u) => {
    const b = await (await fetch(u)).blob();
    return new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = no;
      r.readAsDataURL(b);
    });
  };
  async function message(m, all) {
    m = JSON.parse(dates(JSON.stringify(m)));
    m.t = Date.now();
    if (m.att) {
      for (const a of m.att) if (a.kind === "img") a.data = await picture(a.data);
    }
    if (m.image) {
      m.image = await picture(m.image);
      m.tool = "image";
    }
    if (m.file) {
      const f = m.file, day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), out = await buildFile(f.kind, f.text, f.name.replace(/\.\w+$/, ""), f.topic, day);
      f.day = day;
      f.size = out.bytes.length;
      f.mime = out.mime;
      m.tool = f.kind;
      m.content = T("Made {1} ({2} KB).", "**" + f.name + "**", Math.max(1, Math.round(f.size / 1024)));
    }
    if (m.check) {
      m.check = window.kcCards && kcCards.look(all[0].content) || void 0;
    }
    if (m.logo) {
      const r = await logoJob(all[0].content, [], false, null, () => {
      });
      if (!r || !r.logo) throw new Error(T("The logos could not be loaded. Check your connection and open this chat again."));
      m.logo = r.logo;
      m.content = r.say;
    }
    if (m.agent) {
      const K = (await kcAgentLoad()).core, x = m.agent, j = K.start(x.goal);
      m.agent = Object.assign(j, { title: x.title, status: "done", phase: "", checked: true, done: x.done, checks: x.checks.map((ok, i) => ({ c: x.done[i], ok, why: x.why[i], what: "" })), open: 0, round: 0, needs: [], first: true, steps: x.steps.map((s) => ({ do: s[0], use: s[1], make: s[2], state: "done", out: s[3] })) });
    }
    return m;
  }
  async function chat(id, x) {
    const msgs = [];
    for (const m of x) msgs.push(await message(m, x));
    sheets();
    if (window.closeSide) closeSide();
    newChat();
    const c = { id: uid(), title: T(row(id)[2]), msgs, updated: Date.now(), ex: id, exN: msgs.length };
    if (msgs.some((m) => m.agent)) c.kcAgent = true;
    S.chats = S.chats.filter((o) => !spare(o));
    S.chats.unshift(c);
    S.cur = c.id;
    save();
    renderAll();
    $("#input").blur();
    $("#thread").scrollTop = 0;
  }
  async function code(id, x) {
    const files = {}, X = window.__codex;
    let site = null;
    if (x.site) {
      const K = await siteWork();
      if (!K) throw new Error(T("The example could not be loaded. Check your connection and try again."));
      const pics = { hero: "", story: "", gallery: [], offers: {}, logo: "", dim: [], ai: [] }, key = (t) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim(), put = async (n) => {
        const p = "photos/" + n + ".jpg";
        files[p] = await picture("examples/pic/site-" + n + ".webp");
        return p;
      };
      pics.hero = await put(x.photos.hero);
      pics.story = await put(x.photos.story);
      for (const t in x.photos.offers) pics.offers[key(t)] = await put(x.photos.offers[t]);
      site = { c: x.site, said: x.ask + " " + JSON.stringify(x.site), own: "", look: x.look, hue: "", brandHue: null, mode: "", style: null, pics, hide: {}, extras: [], seen: [x.look], hist: [], urls: [] };
    } else Object.assign(files, x.files);
    sheets();
    if (window.closeSide) closeSide();
    if (!X.newChat("build")) return;
    const a = S.agent;
    a.files = files;
    a.title = x.title || T(row(id)[2]);
    if (site) {
      a.site = site;
      const K = await siteWork();
      K.render(a);
    } else {
      const K = await appKit();
      if (K) {
        K.adopt(a, x.ask);
        if (id === "game") a.files["style.css"] += "\ncanvas{display:block;width:100%;height:auto;touch-action:none;border-radius:12px}\n";
      }
    }
    a.msgs = [{ role: "user", content: x.ask }, { role: "assistant", content: x.say }];
    a.sel = "index.html";
    a.ex = id;
    a.exN = weigh(a);
    S.agentList = (S.agentList || []).filter((o) => !spare(o));
    save();
    $("#agentBtn").click();
    X.showChat();
  }
  const weigh = (a) => a.msgs.length + ":" + Object.values(a.files || {}).reduce((n, f) => n + String(f).length, 0);
  const spare = (o) => !!o.ex && (o.files ? o !== S.agent && o.exN === weigh(o) : o.id !== S.cur && o.msgs.length === o.exN);
  function tidy() {
    if (S.chats.some(spare)) S.chats = S.chats.filter((o) => !spare(o));
    if ((S.agentList || []).some(spare)) S.agentList = S.agentList.filter((o) => !spare(o));
  }
  let busy = false;
  async function open(id, b) {
    if (busy) return;
    busy = true;
    if (b) b.classList.add("kx-wait");
    try {
      const w = await load();
      w.chats[id] ? await chat(id, w.chats[id]) : await code(id, w.code[id]);
    } catch (e) {
      toast(e.message || String(e));
    }
    busy = false;
    if (b) b.classList.remove("kx-wait");
  }
  function mine(id) {
    const x = row(id);
    sheets();
    if (!x) return;
    if (!/^(website|app|game|logo)$/.test(id)) {
      if ($("#agent") && $("#agent").classList.contains("show")) $("#agent").classList.remove("show");
      newChat();
      save();
    }
    setTimeout(x[3], 30);
  }
  const css = `.kx{max-width:var(--kd-col);margin:26px auto 0;padding:0 12px;box-sizing:border-box}@media (min-width:760px){html:root body .kd-home .kx{margin-inline:max(20px,calc((100% - var(--kd-col))/2));padding:0;width:auto;max-width:var(--kd-col)}}
.kx-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px}.kx-h h2{margin:0;font-size:18px;font-weight:600;line-height:1.25;color:var(--kd-text)}
html:root body .kx-h button{min-height:44px;padding:0 4px;border:0;background:none;color:var(--kd-mark);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.kx-r{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;margin-inline:-12px;padding:0 12px 6px}.kx-r::-webkit-scrollbar{display:none}.kx-r .kx-c{flex:0 0 200px;scroll-snap-align:center}
html:root body .kx-c{display:block;padding:0;border:0;border-radius:14px;background:var(--kd-plate);color:var(--kd-text);text-align:start;font:inherit;cursor:pointer;overflow:hidden;box-shadow:0 0 0 1px var(--kd-line)}
.kx-c span{display:block;overflow:hidden;aspect-ratio:4/3;background:var(--kd-hover)}.kx-c img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}.kx-c b{display:block;padding:11px 13px 13px;font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:break-word}
.kx-c:focus-visible{outline:2px solid var(--kd-gold);outline-offset:2px}.kx-c.kx-wait{opacity:.55;pointer-events:none}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.kx-c img{transition:transform .4s var(--kd-ease)}.kx-c:hover img{transform:scale(1.035)}}
#kcEx .bd{padding:4px 20px calc(24px + env(safe-area-inset-bottom,0px))}#kcEx h3{margin:26px 0 12px;font-size:17px;font-weight:600;color:var(--kd-text)}#kcEx h3:first-of-type{margin-top:8px}#kcEx p{margin:0 0 6px;font-size:16px;line-height:1.5;color:var(--kd-soft)}
.kx-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media (min-width:700px){.kx-g{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}#kcEx .card{max-width:860px}}@media (max-width:520px){.kx-g .kx-c b{font-size:14px;padding:10px 11px 12px}}
.kx-top{display:flex;align-items:center;gap:10px;margin:0 0 18px;padding:12px 16px;border-radius:14px;border:1px solid var(--kd-line);color:var(--kd-soft);font-size:15px;line-height:1.4}.kx-top b{font-weight:600;color:var(--kd-mark)}
.kx-end{margin:26px 0 10px;padding:22px 20px;border-radius:18px;background:var(--kd-plate);box-shadow:0 0 0 1px var(--kd-line)}.kx-end b{display:block;font-size:19px;font-weight:600;line-height:1.3;color:var(--kd-text)}.kx-end p{margin:6px 0 16px;font-size:15px;line-height:1.5;color:var(--kd-soft)}.kx-end div{display:flex;flex-wrap:wrap;gap:10px}
html:root body .kx-end button{min-height:48px;padding:0 22px;border-radius:999px;border:1px solid var(--kd-rule);background:none;color:var(--kd-text);font:inherit;font-size:16px;font-weight:600;cursor:pointer}html:root body .kx-end button.y{background:var(--kd-gold);border-color:transparent;color:var(--kd-ink)}`;
  {
    const st = document.createElement("style");
    st.textContent = css;
    document.head.append(st);
  }
  const card = (x) => `<button type="button" class="kx-c" data-kx="${x[0]}"><span><img src="${pic(x[0])}" alt="" width="480" height="360" loading="lazy" decoding="async"></span><b>${E(T(x[2]))}</b></button>`;
  function strip(e, g) {
    if (!e || $(".kx", e)) return;
    const d = document.createElement("section");
    d.className = "kx";
    d.innerHTML = `<div class="kx-h"><h2>${E(T("Finished examples"))}</h2><button type="button" data-kxall>${E(T("See all"))}</button></div><div class="kx-r">${LIST.filter((x) => !g || x[1] === g).slice(0, 10).map(card).join("")}</div>`;
    e.append(d);
  }
  function gallery() {
    sheets();
    let s = $("#kcEx");
    if (!s) {
      s = document.createElement("div");
      s.className = "sheet";
      s.id = "kcEx";
      document.body.append(s);
      s.addEventListener("click", (e) => {
        if (e.target === s || e.target.closest("[data-close]")) s.classList.remove("show");
      });
      s.addEventListener("keydown", (e) => {
        if (e.key === "Escape") s.classList.remove("show");
      });
    }
    s.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${E(T("Finished examples"))}"><div class="hd"><b>${E(T("Finished examples"))}</b><button class="iconbtn" data-close aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><p>${E(T("Open one to see what KC makes. Then make your own."))}</p>${GROUPS.map(([g, n]) => `<h3>${E(T(n))}</h3><div class="kx-g">${LIST.filter((x) => x[1] === g).map(card).join("")}</div>`).join("")}</div></div>`;
    openSheet("#kcEx");
  }
  const english = () => window.kcI18n && kcI18n.lang && !/^en/.test(typeof kcI18n.lang === "function" ? kcI18n.lang() : kcI18n.lang) ? " " + T("The examples are in English. KC writes yours in your language.") : "";
  function bar(root, c) {
    const col = $(".col", root);
    if (!col || !row(c.ex) || c.msgs.length !== c.exN || $(".kx-end", col)) return;
    const top = document.createElement("div");
    top.className = "kx-top";
    top.innerHTML = `<span><b>${E(T("A finished example."))}</b>${E(english())}</span>`;
    col.prepend(top);
    col.append(next(c.ex));
  }
  function next(id) {
    const end = document.createElement("div");
    end.className = "kx-end";
    end.innerHTML = `<b>${E(T("Now make your own"))}</b><p>${E(T("KC makes it from your words. Or write below to change this one."))}</p><div><button type="button" class="y" data-kxmine="${id}">${E(T("Make mine"))}</button><button type="button" data-kxall>${E(T("More examples"))}</button></div>`;
    return end;
  }
  const before = renderAgent;
  renderAgent = function() {
    const r = before.apply(this, arguments);
    try {
      const a = S.agent, log = $("#aLog"), old = $(".kx-end", log);
      if (old) old.remove();
      if (log && a.ex && row(a.ex) && a.exN === weigh(a)) log.append(next(a.ex));
    } catch (_) {
    }
    return r;
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-kx],[data-kxall],[data-kxmine]");
    if (!t) return;
    e.preventDefault();
    if (t.dataset.kx) open(t.dataset.kx, t);
    else if (t.dataset.kxmine) mine(t.dataset.kxmine);
    else gallery();
  });
  window.kcExamples = { open, gallery, strip, bar, mine, tidy, spare, LIST, GROUPS };
})();
