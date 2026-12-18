(function() {
  "use strict";
  if (window.__kcNative) return;
  window.__kcNative = true;
  const N = window.KCNative, $ = (s, r) => (r || document).querySelector(s);
  const tr = (k, ...a) => {
    try {
      return window.kcI18n ? window.kcI18n.t(k, ...a) : a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
    } catch (_) {
      return k;
    }
  };
  const say = (t) => {
    try {
      toast(t);
    } catch (_) {
    }
  };
  const acc = () => {
    try {
      return window.kcAccount && kcAccount.user && kcAccount.user();
    } catch (_) {
      return null;
    }
  };
  const ICON = {
    doc: '<svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'
  };
  function legal(doc) {
    if (N) N.call("legal", { doc }).catch(() => {
    });
    else window.open(doc === "terms" ? "terms.html" : "privacy.html", "_blank", "noopener");
  }
  function settingsRows() {
    const home = $('#settings .spage[data-page="home"]');
    if (!home || $("#kcLegalGrp", home)) return;
    const row = (id, icon, c, label) => `<button class="srow" id="${id}"><i class="sic" style="--c:${c}">${icon}</i><span>${tr(label)}</span><em></em>${ICON.chev}</button>`;
    const g = document.createElement("div");
    g.className = "sgrp";
    g.id = "kcLegalGrp";
    g.innerHTML = (N ? row("kcPushRow", ICON.bell, "#ff9f0a", "Notifications") : "") + row("kcPrivRow", ICON.shield, "#30d158", "Privacy Policy") + row("kcTermsRow", ICON.doc, "var(--text)", "Terms of Service");
    const foot = $("#kcVer", home);
    foot ? home.insertBefore(g, foot) : home.appendChild(g);
    $("#kcPrivRow", g).onclick = () => legal("privacy");
    $("#kcTermsRow", g).onclick = () => legal("terms");
    const pr = $("#kcPushRow", g);
    if (pr) {
      const em = $("em", pr);
      try {
        if (localStorage.getItem("kc-push-on") === "1") em.textContent = tr("On");
      } catch (_) {
      }
      pr.onclick = async () => {
        const a = acc();
        if (!a || !a.session) {
          say(tr("Sign in first to turn on notifications."));
          return;
        }
        try {
          await N.call("push", { session: a.session });
          try {
            localStorage.setItem("kc-push-on", "1");
          } catch (_) {
          }
          em.textContent = tr("On");
          say(tr("Notifications are on"));
        } catch (e) {
          say(e.message);
        }
      };
    }
  }
  if (!N) {
    const go = () => settingsRows();
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
    return;
  }
  document.documentElement.classList.add("kc-native", "kc-native-" + (N.platform || "app"));
  let feats = null;
  const APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;fill:currentColor;stroke:none"><path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-3.9zM13.9 5.1c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>';
  const GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke:none"><path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';
  async function gateButtons() {
    const gate = $("#kcGate");
    if (!gate || $(".kc-nsign", gate)) return;
    const form = $("#gForm", gate);
    if (!form) return;
    try {
      feats = feats || await N.call("features");
    } catch (_) {
      feats = {};
    }
    if (!feats.apple && !feats.google || $(".kc-nsign", gate)) return;
    const box = document.createElement("div");
    box.className = "kc-nsign";
    box.innerHTML = (feats.apple ? `<button type="button" class="kc-nbtn kc-apple" data-p="apple">${APPLE}<span>${tr("Continue with Apple")}</span></button>` : "") + (feats.google ? `<button type="button" class="kc-nbtn kc-google" data-p="google">${GOOGLE}<span>${tr("Continue with Google")}</span></button>` : "") + `<div class="kc-nor"><span>${tr("or use email")}</span></div>`;
    form.parentNode.insertBefore(box, form);
    box.onclick = async (e) => {
      const b = e.target.closest("[data-p]");
      if (!b) return;
      const err = $("#gErr", gate);
      b.disabled = true;
      if (err) err.textContent = "";
      try {
        const ctx = kcAccount.context ? kcAccount.context() : {};
        const j = await N.call("signin", { provider: b.dataset.p, ctx });
        kcAccount.finish(j);
      } catch (x) {
        if (!/closed/i.test(x.message) && err) err.textContent = x.message;
      } finally {
        b.disabled = false;
      }
    };
  }
  async function photo(source) {
    try {
      const a = acc(), p = await N.call("photo", { source, session: a && a.session || "" });
      if (!p) return;
      const blob = await (await fetch(p.dataUrl)).blob();
      const f = new File([blob], (source === "camera" ? "photo" : "image") + "-" + Date.now() + ".jpg", { type: blob.type || "image/jpeg" });
      if (typeof addFiles === "function") await addFiles([f]);
    } catch (e) {
      say(e.message);
    }
  }
  window.kcNativeMenu = () => [{ label: tr("Take photo"), sub: tr("Use the camera"), fn: () => photo("camera") }, { label: tr("Choose photo"), sub: tr("From your photo library"), fn: () => photo("library") }];
  const st = document.createElement("style");
  st.textContent = `.kc-nsign{display:grid;gap:10px;margin:4px 0 14px}
.kc-nbtn{display:flex;align-items:center;justify-content:center;gap:10px;height:50px;border-radius:999px;font:600 16px/1 inherit;border:1px solid var(--line,#333);cursor:pointer}
.kc-apple{background:#fff;color:#000;border-color:#fff}html[data-light] .kc-apple{background:#000;color:#fff;border-color:#000}
.kc-google{background:var(--card,#16140f);color:var(--text,#ece6da)}.kc-nbtn:disabled{opacity:.6}
.kc-nor{display:flex;align-items:center;gap:10px;color:var(--muted,#9c968b);font-size:13px;margin-top:4px}.kc-nor:before,.kc-nor:after{content:"";flex:1;height:1px;background:var(--line,#333)}
.kc-native #plans .pw-cta,.kc-native #plans .pw-seg{display:none!important}
.kc-native #plans .bd:after{content:attr(data-kc-store);display:block;margin:14px 0;padding:14px 16px;border:1px solid var(--line);border-radius:16px;color:var(--muted);font-size:14px;line-height:1.5}`;
  document.head.appendChild(st);
  function storeNote() {
    const b = $("#plans .bd");
    if (b && !b.dataset.kcStore) b.dataset.kcStore = tr("Pro can't be bought inside the app yet. Everything on the free plan works here.");
  }
  const mo = new MutationObserver(() => {
    gateButtons();
    settingsRows();
    storeNote();
  });
  const start = () => {
    mo.observe(document.body, { childList: true, subtree: true });
    gateButtons();
    settingsRows();
    storeNote();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
