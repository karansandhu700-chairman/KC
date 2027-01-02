/* KC 1, KC's own AI family: names, limits and the "About KC 1" page. Loaded the first time someone opens that page (kcModels in
   index.html). What each one is built on comes from KC's server, because KC renews its models by itself; BASE is only the first guess.
   Never hide the base: an app that sold an open model as its own invention was found out within a day. */
(function () {
  "use strict";
  if (window.kcModels) return;
  const $ = s => document.querySelector(s), T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KNOWN = { "gemma-4-26b-a4b-it": "Gemma 4 26B, Google", "gpt-oss-20b": "gpt-oss 20B, OpenAI", "gpt-oss-120b": "gpt-oss 120B, OpenAI", "mistral-small-3.1-24b-instruct": "Mistral Small 3.1, Mistral AI", "glm-4.7-flash": "GLM-4.7 Flash, Z.ai", "glm-5.3-flash": "GLM-5.3 Flash, Z.ai", "granite-4.0-h-micro": "Granite 4.0, IBM" };
  let BASE = { main: "gemma-4-26b-a4b-it", code: "gpt-oss-20b", max: "gpt-oss-120b" }, LIMIT = 30, asked = 0;
  const nice = n => { const m = String(n || "").split("/"), id = m.pop(); return KNOWN[id] || id + (m.length > 1 ? ", " + m.pop() : ""); };
  const boss = () => !!(window.kcAccount && kcAccount.boss && kcAccount.boss());
  const member = () => { try { return !!(window.kcPlan && kcPlan.pro() && !kcPlan.inTrial()); } catch (_) { return false; } };
  /* inside the store apps nothing may point at a way to pay outside the store */
  const mayTellPro = () => !window.KCNative || document.documentElement.classList.contains("kc-store");
  const isMax = () => S.mode === "fixed" && !!S.fixed && S.fixed.p === "kcpro", isMini = () => S.mode === "fixed" && !!S.fixed && S.fixed.p === "phone";
  const done = name => { save(); renderMode(); toast("Now using {1}", name); show(); };

  function use(id) {
    if (id === "max") {
      if (!kcSession()) { shut(); toast("Sign in to use KC 1 Max."); try { kcAccount.open(); } catch (_) {} return; }
      S.pcool = S.pcool || {}; S.pcool.kcpro = 0; S.mode = "fixed"; S.fixed = { p: "kcpro", m: "kc-pro" }; return done("KC 1 Max");
    }
    if (id === "mini") { if (!window.kcPhone) return; if (!kcPhone.ready) return get(); S.mode = "fixed"; S.fixed = { p: "phone", m: "keychat" }; return done("KC 1 Mini"); }
    S.mode = "auto"; S.fixed = null; done("KC 1");
  }
  /* The download is large, so its size is always on the button. */
  let off = null;
  function get() { if (off) return;
    off = kcPhone.on(st => { const b = $("#kcModels [data-km=mini]"); if (b) b.textContent = st.ready ? T("Use this one") : st.error ? T("Try again") : T("Downloading {1}%", st.pct || 0); if (st.ready || st.error) { off(); off = null; if (st.error) toast(String(st.error)); else show(); } });
    kcPhone.load().catch(() => {}); }
  const mb = () => { try { const n = kcPhone.SIZES[kcPhone.size].mb; return n >= 1000 ? (n / 1000).toFixed(1) + " GB" : n + " MB"; } catch (_) { return ""; } };

  const card = (id, name, tag, words, base, more, btn, on) => `<section class="km-card${on ? " on" : ""}"><div class="km-top"><h3>${name}</h3><span class="km-tag">${E(tag)}</span></div><p>${E(words)}</p>${more ? `<p>${E(more)}</p>` : ""}<p class="km-base">${E(T("Built on {1}", base))}</p>${btn}</section>`;
  const button = (id, on, words) => on ? `<span class="km-on">${E(T("In use"))}</span>` : `<button type="button" class="km-use${id === "max" ? " km-gold" : ""}" data-km="${id}">${E(words || T("Use this one"))}</button>`;
  function show() {
    const s = $("#kcModels .bd"); if (!s) return;
    const max = isMax(), mini = isMini(), phone = window.kcPhone, free = T("1 free try a day.");
    let by = "Qwen3.5, Qwen / MiniCPM5, OpenBMB"; try { by = kcPhone.SIZES[kcPhone.size].by.replace(" by the ", ", ").replace(" by ", ", "); } catch (_) {}
    s.innerHTML = `<div class="kd-scene kd-w-blue"><p>${E(T("KC's own AI family. It picks the right one for each job by itself."))}</p>${window.kcDesign ? kcDesign.pic("logo") : ""}</div>
      ${card("one", "KC 1", T("Free"), T("Everyday questions, writing, photos and languages."), nice(BASE.main), "", button("one", !max && !mini), !max && !mini)}
      ${card("max", "KC 1 Max", mayTellPro() ? "Pro" : T("Free"), T("Thinks before it answers. For hard questions, maths and big projects."), nice(BASE.max), boss() ? "No daily limit for you, the owner." : member() ? T("Up to {1} answers a day.", LIMIT) : mayTellPro() ? free + " " + T("With Pro {1} a day.", LIMIT) : free, button("max", max), max)}
      ${card("code", "KC 1 Code", T("Free"), T("Builds websites and apps. KC uses it by itself in Code."), nice(BASE.code), "", "")}
      ${phone ? card("mini", "KC 1 Mini", T("Free"), T("Runs on this device, also offline. Nothing you write leaves it."), by, "", button("mini", mini, phone.ready ? "" : T("Download") + " " + mb()), mini) : ""}
      <p class="km-note">${E(T("KC 1 is built on open models with free licences. KC adds the tools, the checks and the choice of model. KC did not train them from nothing."))}</p>`;
  }
  const shut = () => { const s = $("#kcModels"); if (s) s.classList.remove("show"); };
  async function ask() { if (asked) return; asked = 1;
    try { const r = await fetch(window.KC_CONFIG.accountsUrl.replace(/\/+$/, "") + "/models"), j = await r.json(); if (!j || !j.ok) return; for (const k of ["main", "code", "max"]) if (j[k]) BASE[k] = j[k]; if (j.maxLimit > 0) LIMIT = j.maxLimit; if ($("#kcModels.show")) show(); } catch (_) { asked = 0; } }
  const CSS = `#kcModels .card{max-width:640px}
#kcModels .km-card{border:1px solid var(--kd-line);border-radius:16px;padding:16px;margin:0 0 12px;background:var(--kd-raise)}
#kcModels .km-card.on{border-color:var(--kd-gold)}
#kcModels .km-top{display:flex;align-items:center;gap:10px;margin:0 0 6px}
#kcModels h3{font:800 20px/1.2 var(--kc-display,inherit);letter-spacing:-.02em;margin:0;color:var(--kd-text)}
#kcModels .km-tag{font-size:13px;font-weight:600;color:var(--kd-soft);border:1px solid var(--kd-line);border-radius:999px;padding:3px 10px}
#kcModels .km-card p{margin:0 0 6px;font-size:15px;line-height:1.5;color:var(--kd-text)}
#kcModels .km-card .km-base,#kcModels .km-note{font-size:14px;color:var(--kd-soft)}
#kcModels .km-note{margin:16px 0 0;line-height:1.5}
#kcModels .km-use{min-height:44px;margin-top:8px;border:1px solid var(--kd-line);border-radius:999px;background:none;color:var(--kd-text);font:600 15px/1.2 inherit;font-family:inherit;padding:0 20px;cursor:pointer}
#kcModels .km-use.km-gold{background:var(--kd-gold);border-color:var(--kd-gold);color:var(--kd-ink)}
#kcModels .km-on{display:block;margin-top:10px;font-size:15px;font-weight:600;color:var(--kd-text)}
@media (hover:hover){#kcModels .km-use:hover{background:var(--kd-hover)}#kcModels .km-use.km-gold:hover{background:#dab765}}`;
  function open() {
    let s = $("#kcModels"); if (!s) { const c = document.createElement("style"); c.textContent = CSS; document.head.append(c); s = document.createElement("div"); s.className = "sheet"; s.id = "kcModels"; document.body.append(s);
      s.innerHTML = `<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"></div></div>`;
      s.addEventListener("click", e => { if (e.target === s || e.target.closest("[data-close]")) return shut(); const b = e.target.closest("[data-km]"); if (b) use(b.dataset.km); }); }
    s.querySelector(".hd b").textContent = T("About KC 1"); s.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    show(); window.openSheet("#kcModels"); ask();
  }
  window.kcModels = { open, use, nice };
})();
