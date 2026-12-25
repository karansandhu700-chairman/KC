(() => {
  "use strict";
  const nav = document.querySelector(".snav");
  if (!nav || document.getElementById("kcCentresNav")) return;
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== void 0) e.textContent = text;
    return e;
  };
  const button = (text, cls, fn) => {
    const b = make("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  };
  const closeSidebar = () => {
    try {
      closeSide();
    } catch (_) {
    }
  };
  const openSettings = (page) => {
    var _a;
    closeSidebar();
    try {
      renderSettings();
      openSheet("#settings");
      (_a = window.kcSettingsGo) == null ? void 0 : _a.call(window, page);
    } catch (_) {
    }
  };
  const openKcTab = (tab) => {
    closeSidebar();
    const b = document.querySelector('[data-open-kc="' + tab + '"]');
    if (!b || !b.offsetParent) return false;
    b.click();
    return true;
  };
  const clickNav = async (id) => {
    for (let i = 0; i < 40; i++) {
      const b = document.getElementById(id);
      if (b) {
        b.click();
        return true;
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    return false;
  };
  const waitFor = (get, ms = 3e3) => new Promise((resolve) => {
    const started = Date.now();
    (function poll() {
      const found = get();
      if (found) return resolve(found);
      if (Date.now() - started > ms) return resolve(null);
      setTimeout(poll, 100);
    })();
  });
  const CENTRES = [
    {
      n: "model",
      name: "AI on this phone",
      what: "Download KC's own model once and it answers offline. Nothing leaves this phone.",
      note: "Three sizes: Light, Coder and Max. Max may be too big for some iPhones.",
      action: "Choose a model",
      run: async () => {
        closeSidebar();
        const api = await waitFor(() => {
          var _a;
          return (_a = window.KeyChatLocalAI) == null ? void 0 : _a.open;
        });
        if (!api) return false;
        return api();
      },
      extra: { label: "AI providers", run: () => openSettings("providers") }
    },
    {
      n: "agents",
      name: "Agents",
      what: "Give an agent a goal and it works through the steps until it is done.",
      note: "Ready-made agents for marketing, sales, content, hiring and more, or make your own.",
      action: "Open agents",
      run: () => {
        if (window.KCAgents) {
          closeSidebar();
          KCAgents.open();
          return true;
        }
        return false;
      }
    },
    {
      n: "files",
      name: "Files",
      what: "Real PDF, Word, Excel, PowerPoint, CSV and ZIP files, made on your device.",
      note: "You can also just ask for a file in the chat.",
      action: "Make a file",
      run: async () => {
        closeSidebar();
        const open = await waitFor(() => {
          var _a;
          return document.querySelector("#kcCreateHub") && ((_a = window.KeyChatCreate) == null ? void 0 : _a.open);
        });
        if (!open) return false;
        try {
          open();
        } catch (_) {
        }
        return !!document.querySelector("#kcCreateHub.show");
      }
    },
    {
      n: "code",
      name: "Websites and code",
      what: "Build a website or a small app and see it live as you go.",
      note: "It can't run programs that need a computer's terminal.",
      action: "Open the studio",
      run: () => {
        if (window.kcPlan && !kcPlan.need("studio")) return;
        closeSidebar();
        location.assign("kc29-studio.html");
      }
    },
    {
      n: "research",
      name: "Research",
      what: "KC reads several websites and writes a report with its sources.",
      note: "A full report takes a few minutes. Keep KC open while it works.",
      action: "Research a topic",
      run: () => {
        closeSidebar();
        const i = document.getElementById("input");
        if (!i) return false;
        i.value = "/research ";
        i.dispatchEvent(new Event("input", { bubbles: true }));
        setTimeout(() => i.focus(), 60);
        return true;
      }
    },
    {
      n: "tasks",
      name: "Scheduled tasks",
      what: "Ask once, and KC does it every day or every week.",
      note: "A task runs while KC is open, or the next time you open it.",
      action: "Open scheduled tasks",
      run: () => {
        closeSidebar();
        return clickNav("tasksNav");
      }
    },
    {
      n: "skills",
      name: "Skills",
      what: "Instructions that make KC better at one kind of work, such as contracts or adverts.",
      note: "Searching the list sends nothing anywhere, and nothing is run on your device.",
      action: "Browse skills",
      run: () => clickNav("kcSkillsNav")
    },
    {
      n: "keys",
      name: "Your keys and privacy",
      what: "Your API keys stay on this device and go straight to the provider you chose.",
      note: "They go only to that provider, or through your own relay if you set one up.",
      action: "Open AI providers",
      run: () => openSettings("providers")
    }
  ];
  const sheet = make("section", "sheet");
  sheet.id = "kcCentres";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-labelledby", "kcCentresTitle");
  const card = make("div", "card kc-centres-card"), header = make("div", "hd"), heading = make("h2", "", "What KC can do");
  heading.id = "kcCentresTitle";
  const close = button("", "iconbtn", () => sheet.classList.remove("show"));
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  close.setAttribute("aria-label", "Close");
  header.append(heading, close);
  const body = make("div", "bd");
  const list = make("div", "kc-centres-list");
  const lo = make("div", "kc-localonly");
  const loLabel = make("label", "kc-localonly-row");
  const loBox = make("input");
  loBox.type = "checkbox";
  loBox.id = "kcLocalOnly";
  const loText = make("span", "");
  loText.append(make("b", "", "Local-only mode"));
  const loWhy = make("small", "", "Nothing leaves this device. Online models stop working while it is on.");
  loText.append(loWhy);
  loLabel.append(loText, loBox);
  const loState = make("p", "hint kc-localonly-state", "");
  function paintLocalOnly() {
    const api = window.KeyChatLocalOnly;
    if (!api) {
      loState.textContent = "The local-only guard did not load, so this switch would not be enforced.";
      loBox.disabled = true;
      return;
    }
    loBox.checked = api.enabled;
    const n = api.blocked.length;
    loState.textContent = api.enabled ? "On. Nothing may leave this device" + (n ? " \u2014 " + n + " request" + (n === 1 ? "" : "s") + " refused so far." : ".") : "";
  }
  loBox.addEventListener("change", () => {
    var _a;
    (_a = window.KeyChatLocalOnly) == null ? void 0 : _a.set(loBox.checked);
    paintLocalOnly();
  });
  window.addEventListener("keychat-local-only", paintLocalOnly);
  lo.append(loLabel, loState);
  for (const c of CENTRES) {
    const item = make("article", "kc-centre");
    item.setAttribute("data-centre", c.n);
    const name = make("b", "", c.name);
    const what = make("p", "kc-centre-what", c.what);
    const note = make("p", "kc-centre-note", c.note);
    const actions = make("div", "kc-centre-actions");
    {
      const go = button(c.action, "kc-centre-go", async () => {
        go.disabled = true;
        try {
          const ok = await c.run();
          if (ok === false) {
            note.textContent = "That part of the app is not available from this view. Open KC's main screen and try again.";
            return;
          }
          sheet.classList.remove("show");
        } finally {
          go.disabled = false;
        }
      });
      go.setAttribute("data-centre-open", c.n);
      actions.append(go);
      if (c.extra) {
        const second = button(c.extra.label, "kc-centre-go kc-centre-go2", async () => {
          const ok = await c.extra.run();
          if (ok === false) {
            note.textContent = "That part of the app is not available from this view.";
            return;
          }
          sheet.classList.remove("show");
        });
        actions.append(second);
      }
    }
    item.append(name, what, note, actions);
    list.append(item);
  }
  body.append(list, lo);
  card.append(header, body);
  sheet.append(card);
  document.body.append(sheet);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) sheet.classList.remove("show");
  });
  sheet.addEventListener("keydown", (e) => {
    if (e.key === "Escape") sheet.classList.remove("show");
  });
  paintLocalOnly();
  const launch = button("Centres", "navitem");
  launch.id = "kcCentresNav";
  launch.addEventListener("click", () => {
    paintLocalOnly();
    sheet.classList.add("show");
    close.focus();
  });
  nav.append(launch);
})();
