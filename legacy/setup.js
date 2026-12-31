(() => {
  const SEEN = "kc-setup-v1";
  const STEPS = [
    { p: "groq", title: "Groq \xB7 fast answers", note: "Free, no card. Your own allowance, about 1,000 messages a day per model.", get: "https://console.groq.com/keys" },
    { p: "google", title: "Google Gemini \xB7 reads photos", note: "Free key from Google AI Studio. Lets KC read photos and documents.", get: "https://aistudio.google.com/apikey" }
  ];
  const ok = (p) => {
    var _a, _b;
    try {
      return !!((_b = (_a = S.keys) == null ? void 0 : _a[p]) == null ? void 0 : _b.ok);
    } catch (_) {
      return false;
    }
  };
  const errOf = (p) => {
    var _a, _b;
    try {
      return ((_b = (_a = S.keys) == null ? void 0 : _a[p]) == null ? void 0 : _b.err) || "";
    } catch (_) {
      return "";
    }
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let el;
  function phoneLine() {
    var _a;
    const P = window.kcPhone;
    if (!P) return "";
    if (P.ready) return `<div class="su-ok">\u2713 KC's own model is on this phone</div>`;
    const mb = (((_a = P.SIZES) == null ? void 0 : _a[P.size]) || {}).mb || "";
    return `<button class="btn ghost" id="suPhone" type="button">${mb ? `Download (${mb} MB, once)` : "Download"}</button>`;
  }
  function render() {
    const done = STEPS.filter((s) => ok(s.p)).length;
    el.querySelector(".su-body").innerHTML = `
    <h2>Make KC answer every time</h2>
    <p class="su-lead">The free shared models get busy when everyone uses them. A free key gives you your own allowance. It takes about a minute, needs no card, and the key stays on this phone.</p>
    ${STEPS.map((s) => `<div class="su-step" data-p="${s.p}">
      <div class="su-t">${ok(s.p) ? "\u2713 " : ""}${esc(s.title)}</div><div class="su-n">${esc(s.note)}</div>
      ${ok(s.p) ? `<div class="su-ok">Connected</div>` : `
      <a class="btn ghost su-get" href="${s.get}" target="_blank" rel="noopener">1 \xB7 Get your free key</a>
      <div class="su-row"><input class="field" data-key type="password" placeholder="2 \xB7 Paste the key here" autocomplete="off" spellcheck="false"><button class="btn" data-test type="button">Save</button></div>
      ${errOf(s.p) ? `<div class="su-err">${esc(errOf(s.p))}</div>` : ""}`}
    </div>`).join("")}
    <div class="su-step"><div class="su-t">KC's own model \xB7 works offline</div><div class="su-n">Runs on this phone with no server, so KC still answers with no signal.</div>${phoneLine()}</div>
    <button class="btn" id="suDone" type="button">${done ? "Done" : "Skip for now"}</button>`;
  }
  function open() {
    if (!el) {
      el = document.createElement("div");
      el.className = "ov";
      el.id = "kcSetup";
      el.innerHTML = `<div class="su-card"><div class="su-body"></div></div>`;
      document.body.appendChild(el);
      el.addEventListener("click", async (e) => {
        const t = e.target;
        if (t.closest("#suDone")) {
          try {
            localStorage.setItem(SEEN, "1");
          } catch (_) {
          }
          ;
          el.classList.remove("show");
          return;
        }
        const save = t.closest("[data-test]");
        if (save) {
          const card = save.closest(".su-step"), p = card.dataset.p;
          const k = card.querySelector("[data-key]");
          if (!k.value.trim()) {
            k.focus();
            toast("Paste a key first");
            return;
          }
          save.textContent = "Checking\u2026";
          save.disabled = true;
          try {
            await testProvider(p, card);
          } catch (_) {
          }
          if (ok(p) && typeof S !== "undefined" && S.mode === "fixed") S.mode = "auto";
          render();
          return;
        }
        if (t.closest("#suPhone") && window.kcPhone) {
          const b = t.closest("#suPhone");
          b.disabled = true;
          const off = kcPhone.on((st) => {
            b.textContent = st.error ? "Couldn't download: " + st.error : st.ready ? "Ready" : "Downloading " + (st.pct || 0) + "%";
            if (st.error) {
              b.disabled = false;
              off();
            }
          });
          kcPhone.load().then(() => {
            off();
            render();
          }).catch(() => {
          });
        }
      });
    }
    render();
    el.classList.add("show");
  }
  window.kcSetup = { open, needed: () => !STEPS.some((s) => ok(s.p)) };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-kcsetup]")) {
      e.preventDefault();
      open();
    }
  });
  function first() {
    try {
      if (localStorage.getItem(SEEN)) return;
    } catch (_) {
      return;
    }
    if (document.querySelector("#lock.show,#recov.show,#welcome.show")) return setTimeout(first, 1500);
    if (!window.kcSetup.needed()) {
      try {
        localStorage.setItem(SEEN, "1");
      } catch (_) {
      }
      ;
      return;
    }
    open();
  }
  if (!navigator.webdriver) setTimeout(first, 1800);
})();
