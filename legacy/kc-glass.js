(function() {
  "use strict";
  if (window.__kcGlass) return;
  window.__kcGlass = true;
  const tr = (s) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const orb = (cls = "") => `<span class="kc-orb ${cls}" aria-hidden="true"><img src="kc-mark-192.png" alt="" width="64" height="64" draggable="false"></span>`;
  function account() {
    try {
      return JSON.parse(sessionStorage.getItem("kc-account-v1") || localStorage.getItem("kc-account-v1") || "null") || {};
    } catch (_) {
      return {};
    }
  }
  function firstName() {
    const a = account();
    const n = (a.name || "").trim() || (/^\+/.test(a.email || "") ? "" : (a.email || "").split("@")[0]) || "";
    return n ? n.split(/[\s._-]+/)[0].replace(/^./, (c) => c.toUpperCase()) : "";
  }
  function greeting() {
    const h = (/* @__PURE__ */ new Date()).getHours(), n = firstName();
    const g = h < 5 ? tr("Up late") : h < 12 ? tr("Good morning") : h < 17 ? tr("Good afternoon") : tr("Good evening");
    return n ? g + ", " + n : g;
  }
  const HOW = { check: "Paste the message, or add a photo of it with +", letter: "Add a photo of the letter with +, or paste its words", form: "Add a photo of the form with +, or paste its words", video: "Write the topic, or add your notes with +" };
  function startQuick(k) {
    const inp = document.getElementById("input");
    if (k === "site") {
      const b = document.getElementById("agentBtn");
      if (b) b.click();
      return;
    }
    if (k === "image" && window.kcLooks) {
      kcLooks.open();
      return;
    }
    if (k === "cv" && window.kcResume) {
      kcResume.open();
      return;
    }
    if (k === "logo") {
      const a = document.getElementById("agentBtn");
      if (a) a.click();
      (window.kcStart ? Promise.resolve() : loadScript("legacy/kc-start.js?v=2")).then(() => kcStart.open("Logo")).catch(() => {
      });
      return;
    }
    if (k === "voice") {
      const b = document.getElementById("voiceBtn");
      if (b) b.click();
      return;
    }
    const film = k === "video" ? tr("Make an explainer video about {1}").split("{1}") : null;
    const pre = film ? film.join("") : { file: tr("Make a PDF: "), image: tr("Create an image of "), research: "/research ", study: "/study ", check: tr("Is this a scam?") + " ", letter: tr("Explain this letter and tell me what to do:") + " ", form: tr("Help me fill in this form") + ": ", plan: tr("Plan my day. This is on:") + " ", tomorrow: tr("Plan tomorrow for me. This is on:") + " ", cook: tr("What can I cook with this:") + " ", post: tr("Write a social media post about:") + " ", talk: tr("Practise a language with me and correct my mistakes. The language:") + " " }[k] || "";
    if (inp) {
      inp.value = pre;
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      const at = film ? film[0].length : pre.length;
      inp.focus();
      try {
        inp.setSelectionRange(at, at);
      } catch (_) {
      }
      const how = HOW[k];
      if (!how || !window.toast) return;
      const busy = () => document.querySelector("#kcGate,#cookieBanner:not(.hidden)");
      if (!busy()) return toast(tr(how));
      const until = Date.now() + 3e5, w = setInterval(() => {
        if (Date.now() > until || inp.value !== pre) return clearInterval(w);
        if (!busy()) {
          clearInterval(w);
          toast(tr(how));
        }
      }, 400);
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#helpSheet [data-kcq]");
    if (!b) return;
    document.getElementById("helpSheet").classList.remove("show");
    startQuick(b.dataset.kcq);
  });
  function home() {
    const e = document.querySelector("#thread .empty");
    if (!e) return;
    if (e.dataset.kcGlass) {
      const h1 = e.querySelector(".hello h1"), g = greeting();
      if (h1 && h1.textContent !== g) h1.textContent = g;
      return;
    }
    e.dataset.kcGlass = "1";
    if (window.kcDesign) kcDesign.home(e, greeting());
    const sg = e.querySelector(".sugg");
    if (sg) sg.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-kcq]");
      if (!b) return;
      ev.preventDefault();
      ev.stopPropagation();
      startQuick(b.dataset.kcq);
    }, true);
  }
  const INFO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
  function infoButtons() {
    document.querySelectorAll("#thread .msg.ai").forEach((m) => {
      if (!m.querySelector(".meta")) return;
      const acts = m.querySelector(".acts");
      if (!acts || acts.querySelector("[data-kcinfo]")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "x";
      b.dataset.kcinfo = "1";
      b.setAttribute("aria-label", tr("Answer details"));
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = INFO;
      b.addEventListener("click", () => {
        const on = m.classList.toggle("kc-showmeta");
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      acts.appendChild(b);
    });
  }
  function chrome() {
    const hd = document.querySelector("main header");
    if (hd && !hd.querySelector(".kc-orb")) {
      hd.insertAdjacentHTML("afterbegin", orb());
      const o = hd.querySelector(".kc-orb");
      o.style.cursor = "pointer";
      o.setAttribute("role", "button");
      o.setAttribute("aria-label", tr("New chat"));
      o.removeAttribute("aria-hidden");
      o.addEventListener("click", () => {
        const n = document.getElementById("newChat");
        if (n) n.click();
      });
    }
    const top = document.querySelector("#side .top");
    if (top && !top.querySelector(".kc-sidenew")) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kc-sidenew";
      b.innerHTML = orb() + E(tr("New chat"));
      b.addEventListener("click", () => {
        const n = document.getElementById("newChat2") || document.getElementById("newChat");
        if (n) n.click();
      });
      top.insertBefore(b, top.firstChild);
    }
    const foot = document.querySelector("#side .sfoot"), old = foot && foot.querySelector(".kc-profile"), a = account(), who = JSON.stringify([a.name, a.email]);
    if (old && old.dataset.who !== who) old.remove();
    if (foot && !foot.querySelector(".kc-profile")) {
      const n = a.email ? firstName() || a.email : tr("Sign in"), b = document.createElement("div");
      b.className = "kc-profile";
      b.dataset.who = who;
      b.innerHTML = `<button type="button" class="kc-me"><i class="kc-av" style="font-style:normal">${a.email ? E((n[0] || "K").toUpperCase()) : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.500-4 4.500-6 8-6s6.500 2 8 6"/></svg>'}</i><span><b>${E(n)}</b>${a.email && a.email !== n ? `<small>${E(a.email)}</small>` : ""}</span></button><button type="button" class="kc-gear" aria-label="${E(tr("Settings"))}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>`;
      b.firstChild.addEventListener("click", () => {
        try {
          closeSide();
        } catch (_) {
        }
        if (window.kcAccount) kcAccount.open();
      });
      b.lastChild.addEventListener("click", () => document.getElementById("openSettings").click());
      foot.appendChild(b);
    }
  }
  function labels() {
    document.querySelectorAll("#chats h6, #chats h5, #chats h4, #chats .grp, #chats .group").forEach((x) => {
      if (x.childElementCount === 0 && x.textContent.trim() === "Unfiled") x.textContent = tr("Recent");
    });
  }
  function seen() {
    try {
      const c = curChat();
      if (c && c.task && !c.read && !document.hidden) {
        c.read = 1;
        save();
      }
    } catch (_) {
    }
  }
  function pass() {
    try {
      seen();
      document.body.style.setProperty("background", "transparent", "important");
      chrome();
      home();
      infoButtons();
      labels();
      document.body.classList.toggle("kc-home", !!document.querySelector("#thread .empty"));
    } catch (_) {
    }
  }
  function boot() {
    if (!(window.__keychat && window.__keychat.ready)) return setTimeout(boot, 150);
    if (typeof renderThread === "function") {
      const prev = renderThread;
      renderThread = function() {
        const r = prev.apply(this, arguments);
        pass();
        return r;
      };
    }
    new MutationObserver(() => {
      infoButtons();
      home();
      document.body.classList.toggle("kc-home", !!document.querySelector("#thread .empty"));
    }).observe(document.getElementById("thread") || document.body, { childList: true, subtree: true });
    const ch = document.getElementById("chats");
    if (ch) new MutationObserver(labels).observe(ch, { childList: true, subtree: true });
    addEventListener("kc-account", pass);
    pass();
  }
  const tt = (x) => {
    try {
      return window.kcI18n ? window.kcI18n.t(x) : x;
    } catch (_) {
      return x;
    }
  };
  const PLAIN = [
    [/All free AI models are busy|Every free model.{0,12}busy|No model answered/i, "KC's free AI is very busy right now. Tap Try again in a few seconds."],
    [/None of your active models can read photos/i, "KC couldn't read this photo right now. Tap Try again, or type what the photo shows."],
    [/Web search needs/i, "Web search couldn't run right now. Tap Try again in a minute."],
    [/Failed to fetch|NetworkError|Load failed|ERR_INTERNET|offline/i, "KC couldn't reach the internet. Check your connection and tap Try again."],
    [/\b(401|403)\b|invalid.{0,12}key|incorrect api key|unauthori[sz]ed/i, "The AI service didn't accept the key saved in Settings. Check it in Settings \u2192 AI providers, or remove it to use KC's free AI."],
    [/\b429\b|rate.?limit|quota|too many requests/i, "KC's free AI has reached its limit for the moment. Tap Try again in a minute."],
    [/\b5\d\d\b|Unexpected token|not valid JSON|timed? ?out|aborted/i, "The AI service had a problem. Tap Try again."]
  ];
  const TECH = /\b(api|provider|endpoint|http|json|token|model id|stack|undefined|null)\b/i;
  function plain(msg) {
    const m = String(msg || "");
    for (const [re, say] of PLAIN) if (re.test(m)) return say;
    return TECH.test(m) ? "Something went wrong. Tap Try again." : null;
  }
  const escH = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function plainWords() {
    if (typeof msgHtml !== "function" || msgHtml.__kc) return;
    const prev = msgHtml;
    msgHtml = function(m, i, last) {
      let h = prev.apply(this, arguments);
      if (m && m.role !== "user" && m.error) {
        const say = plain(m.error);
        if (say) h = h.replace(/<div class="err">[\s\S]*?<\/div>/, `<div class="err kc-err"><span>${escH(tt(say))}</span>${m.trail && m.trail.length ? "" : `<details class="kc-errd"><summary>${escH(tt("Details"))}</summary>${escH(m.error)}</details>`}</div>`);
        else h = h.replace('<div class="err">', '<div class="err kc-err">');
        h = h.replace(/<div class="fixit"><p>The free shared servers are busy[\s\S]*?<\/p>/, () => {
          const mb = (window.kcPhone && kcPhone.SIZES && kcPhone.SIZES[kcPhone.size] || {}).mb || 1426, gb = (mb / 1024).toFixed(1);
          return `<div class="fixit"><p>${escH(tt(`To never wait, download KC's own AI to this phone once (${gb} GB): it then answers even offline.`))}</p>`;
        }).replace(/>Use KC's own model</, ">" + escH(tt("Download KC's AI")) + "<").replace(/>Add a free key \(1 min\)</, ">" + escH(tt("Add a free key")) + "<");
        h = h.replace(/(<div class="fixit">)<p>[\s\S]*?<\/p>/, "$1").replace(/<button class="btn" data-phoneget[^>]*>[\s\S]*?<\/button>\s*/, "").replace(/<button class="btn ghost" data-kcsetup[^>]*>[\s\S]*?<\/button>\s*/, "");
        h = h.replace('<details class="trail" open><summary>What was tried</summary>', '<details class="trail"><summary>' + escH(tt("Details")) + "</summary>");
      }
      return h;
    };
    msgHtml.__kc = true;
    try {
      renderThread();
    } catch (_) {
    }
  }
  function tidySteps() {
    document.querySelectorAll("#aLog .steps").forEach((st) => {
      if (!st.querySelector(".adiff")) return;
      st.querySelectorAll(".astep:not(.chk) summary b").forEach((b) => {
        if (/^(wrote|edited|deleted)\s/i.test(b.textContent.trim())) b.closest(".astep").classList.add("kc-dup");
      });
    });
  }
  if (typeof renderAgent === "function") {
    const prevRA = renderAgent;
    renderAgent = function() {
      const r = prevRA.apply(this, arguments);
      try {
        tidySteps();
      } catch (_) {
      }
      return r;
    };
  }
  document.addEventListener("click", (e) => {
    const h = e.target.closest && e.target.closest("#aLog .adiff .adh");
    if (!h || e.target.closest("[data-undo]")) return;
    h.parentElement.classList.toggle("kc-open");
  });
  boot();
  plainWords();
  window.kcGlass = { pass, plain, start: startQuick };
})();
