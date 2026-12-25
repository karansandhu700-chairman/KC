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
  function given() {
    try {
      return localStorage.getItem("kc-ai-ok-v1") === "1";
    } catch (_) {
      return false;
    }
  }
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
    g.innerHTML = (N ? row("kcPushRow", ICON.bell, "#ff9f0a", "Notifications") + row("kcAiRow", ICON.shield, "#0a84ff", "AI permission") : "") + row("kcPrivRow", ICON.shield, "#30d158", "Privacy Policy") + row("kcTermsRow", ICON.doc, "var(--text)", "Terms of Service") + row("kcThanksRow", ICON.doc, "#f0a03c", "Licences and thanks");
    const foot = $("#kcVer", home);
    foot ? home.insertBefore(g, foot) : home.appendChild(g);
    $("#kcPrivRow", g).onclick = () => legal("privacy");
    $("#kcTermsRow", g).onclick = () => legal("terms");
    $("#kcThanksRow", g).onclick = () => {
      if (N) location.href = "credits.html";
      else window.open("credits.html", "_blank", "noopener");
    };
    const ar = $("#kcAiRow", g);
    if (ar) {
      const show = () => {
        $("em", ar).textContent = tr(given() ? "On" : "Off");
      };
      show();
      addEventListener("kc-ai-permission", show);
      ar.onclick = () => {
        if (!given()) return aiOk(true);
        try {
          localStorage.removeItem(AIK);
        } catch (_) {
        }
        show();
        say(tr("KC will ask you again before your next message goes to an AI company."));
      };
    }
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
  const css0 = document.createElement("style");
  css0.textContent = `.kc-ask{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));background:rgba(0,0,0,.55)}
@media(min-width:640px){.kc-ask{align-items:center}}
.kc-ask>div{width:100%;max-width:420px;max-height:100%;overflow:auto;box-sizing:border-box;padding:22px;border-radius:20px;background:var(--panel,#16140f);color:var(--text,#ece6da);border:1px solid var(--line,#333)}
.kc-ask h3{margin:0 0 8px;font-size:18px}.kc-ask p{margin:0 0 14px;font-size:14px;line-height:1.5;color:var(--muted,#9c968b)}.kc-ask p a{color:var(--text,#ece6da);text-decoration:underline}
.kc-ask label{display:flex;align-items:center;gap:12px;min-height:46px;font-size:16px}.kc-ask input{width:20px;height:20px;accent-color:var(--accent,#d6b46a)}
.kc-ask textarea{display:block;box-sizing:border-box;width:100%;min-height:96px;margin:0 0 8px;padding:12px 14px;border:1px solid var(--line,#333);border-radius:12px;background:var(--bg,#0f1115);color:inherit;font:inherit;font-size:16px;resize:vertical}
.kc-ask button{display:block;width:100%;min-height:48px;margin-top:8px;border-radius:999px;font-size:16px;font-weight:600}
.kc-ask .y{background:var(--accent,#d6b46a);color:var(--accentText,#1b1813)}.kc-ask .n{color:var(--muted,#9c968b)}`;
  document.head.appendChild(css0);
  function ask(title, body, yes, no) {
    return new Promise((res) => {
      const back = document.activeElement, d = document.createElement("div");
      d.className = "kc-ask";
      d.setAttribute("role", "dialog");
      d.setAttribute("aria-modal", "true");
      d.setAttribute("aria-label", title);
      d.innerHTML = `<div><h3>${title}</h3>${body}<button type="button" class="y">${yes}</button><button type="button" class="n">${no}</button></div>`;
      const done = (v) => {
        document.removeEventListener("keydown", key, true);
        d.remove();
        try {
          back && back.focus && back.focus();
        } catch (_) {
        }
        res(v);
      }, key = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          done(null);
        }
      };
      $(".y", d).onclick = () => done(d);
      $(".n", d).onclick = () => done(null);
      document.addEventListener("keydown", key, true);
      document.body.appendChild(d);
      $(".y", d).focus();
    });
  }
  window.kcReportAnswer = async (text, model) => {
    const url = (window.KC_CONFIG || {}).accountsUrl;
    if (!url) return;
    const WHY = ["Harmful or offensive", "Wrong or misleading", "Something else"];
    const d = await ask(tr("Report this answer"), WHY.map((w, i) => `<label><input type="radio" name="kcWhy" value="${i}"${i ? "" : " checked"}>${tr(w)}</label>`).join("") + `<p>${tr("Only this answer is sent to KC, not the rest of your chat.")}</p>`, tr("Send report"), tr("Cancel"));
    if (!d) return;
    const why = WHY[+($("input:checked", d) || { value: 2 }).value];
    try {
      const r = await fetch(url.replace(/\/+$/, "") + "/errors", { method: "POST", body: JSON.stringify({ report: { reason: why, text: String(text || "").slice(0, 3e3), model: model || "", ua: navigator.userAgent.slice(0, 200) } }) });
      const j = await r.json();
      if (!j.ok || !j.saved) throw 0;
      say(tr("Thank you. We'll look at it."));
    } catch (_) {
      say(tr("The report wasn't sent. Check your internet and try again."));
    }
  };
  if ((window.KC_CONFIG || {}).accountsUrl) window.kcReportWord = async (name, code) => {
    const d = await ask(tr("Report a wrong word"), `<p id="kcWordL">${tr("Which word is wrong, and what should it say?")}</p><textarea maxlength="600" aria-labelledby="kcWordL"></textarea>`, tr("Send report"), tr("Cancel"));
    const said = d && $("textarea", d).value.trim();
    if (!said) return;
    try {
      const r = await fetch(window.KC_CONFIG.accountsUrl.replace(/\/+$/, "") + "/errors", { method: "POST", body: JSON.stringify({ report: { reason: "Wrong word in " + code, text: name + " (" + code + "): " + said, model: "screen text", ua: navigator.userAgent.slice(0, 200) } }) });
      const j = await r.json();
      if (!j.ok || !j.saved) throw 0;
      say(tr("Thank you. We'll look at it."));
    } catch (_) {
      say(tr("The report wasn't sent. Check your internet and try again."));
    }
  };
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
  window.kcNativeMenu = () => [{ art: ["coral", "camera"], label: tr("Take photo"), sub: tr("Use the camera"), fn: () => photo("camera") }, { art: ["blue", "postcards"], label: tr("Choose photo"), sub: tr("From your photo library"), fn: () => photo("library") }];
  const blobs = /* @__PURE__ */ new Map(), mk = URL.createObjectURL.bind(URL), rv = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (o) => {
    const u = mk(o);
    if (o instanceof Blob) blobs.set(u, o);
    return u;
  };
  URL.revokeObjectURL = (u) => {
    blobs.delete(u);
    rv(u);
  };
  const isFile = (a) => !!a && a.hasAttribute("download") && /^(blob|data):/.test(a.href);
  async function keep(a) {
    const name = a.download || "KC file", got = blobs.get(a.href);
    try {
      const b = got || await (await fetch(a.href)).blob();
      const data = await new Promise((r2, j) => {
        const f = new FileReader();
        f.onload = () => r2(String(f.result).split(",")[1] || "");
        f.onerror = () => j(new Error(tr("This file couldn't be read.")));
        f.readAsDataURL(b);
      });
      const r = await N.call("save", { name, mime: (b.type || "").split(";")[0] || "application/octet-stream", data });
      if (r && r.saved) say(tr("Saved"));
    } catch (e) {
      say(e.message);
    }
  }
  const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function() {
    if (isFile(this)) keep(this);
    else realClick.call(this);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[download]");
    if (isFile(a)) {
      e.preventDefault();
      keep(a);
    }
  }, true);
  const AIK = "kc-ai-ok-v1";
  let asking = null;
  const agreed = () => {
    try {
      return localStorage.getItem(AIK) === "1" || localStorage.getItem("keychat.local-only.v1") === "1";
    } catch (_) {
      return false;
    }
  };
  function aiOk(again) {
    if (!again && agreed()) return Promise.resolve(true);
    return asking || (asking = ask(tr("Before KC answers"), `<p>${tr("To answer you, KC sends your message, and any photo or file you add, to an AI company: Cloudflare, Groq, OpenRouter, Google, Mistral, OVHcloud, Pollinations, LLM7, or one you add yourself. They use it to write the answer.")}</p><p>${tr("Your chats are kept on this phone.")} <a href="#" data-priv>${tr("Privacy Policy")}</a></p>`, tr("Agree and continue"), tr("Not now")).then((v) => {
      asking = null;
      if (v) try {
        localStorage.setItem(AIK, "1");
      } catch (_) {
      }
      dispatchEvent(new Event("kc-ai-permission"));
      return !!v;
    }));
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("[data-priv]")) {
      e.preventDefault();
      legal("privacy");
    }
  });
  window.kcAiOk = aiOk;
  ["routeChat", "generateImage", "transcribe", "editPhoto"].forEach((k) => {
    const f = window[k];
    if (typeof f !== "function") return;
    window[k] = async function(...a) {
      if (!await aiOk()) throw new DOMException("Stopped", "AbortError");
      return f.apply(this, a);
    };
  });
  const st = document.createElement("style");
  st.textContent = `html.kc-native:not(.kc-store) #upgradeRow{display:none!important}
.kc-nsign{display:grid;gap:10px;margin:4px 0 14px}
.kc-nbtn{display:flex;align-items:center;justify-content:center;gap:10px;height:50px;border-radius:999px;font:600 16px/1 inherit;border:1px solid var(--line,#333);cursor:pointer}
.kc-apple{background:#fff;color:#000;border-color:#fff}html[data-light] .kc-apple{background:#000;color:#fff;border-color:#000}
.kc-google{background:var(--card,#16140f);color:var(--text,#ece6da)}.kc-nbtn:disabled{opacity:.6}
.kc-nor{display:flex;align-items:center;gap:10px;color:var(--muted,#9c968b);font-size:14px;margin-top:4px}.kc-nor:before,.kc-nor:after{content:"";flex:1;height:1px;background:var(--line,#333)}`;
  document.head.appendChild(st);
  const mo = new MutationObserver(() => {
    gateButtons();
    settingsRows();
  });
  const start = () => {
    mo.observe(document.body, { childList: true, subtree: true });
    gateButtons();
    settingsRows();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
