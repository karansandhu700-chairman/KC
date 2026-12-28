(function() {
  "use strict";
  if (window.__kcP0) return;
  window.__kcP0 = true;
  const t = (s2) => window.kcI18n ? window.kcI18n.t(s2) : s2;
  function me() {
    try {
      return window.kcAccount && window.kcAccount.user && window.kcAccount.user();
    } catch (_) {
      return null;
    }
  }
  function plan() {
    const p = window.kcPlan;
    if (!p) return "";
    try {
      if (p.inTrial && p.inTrial()) return "Pro trial";
      return p.pro && p.pro() ? "Pro" : "Free";
    } catch (_) {
      return "";
    }
  }
  function hero() {
    const home = document.querySelector('#settings .spage[data-page="home"]');
    if (!home) return;
    const u = me();
    let h = home.querySelector(".lx-hero");
    if (!h) {
      h = document.createElement("button");
      h.type = "button";
      h.className = "lx-hero";
      h.innerHTML = '<span class="lx-av" aria-hidden="true"></span><span class="lx-who"><b></b><small></small></span><em class="lx-badge"></em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
      h.onclick = () => {
        try {
          window.kcAccount.open();
        } catch (_) {
        }
      };
      home.prepend(h);
    }
    const guest = !u || !u.email, name = guest ? t("Sign in") : (u.name || "").trim() || u.email.split("@")[0];
    h.querySelector(".lx-av").textContent = (guest || /^\+/.test(name) ? "K" : name[0] || "K").toUpperCase();
    h.querySelector(".lx-who b").textContent = name;
    h.querySelector(".lx-who small").textContent = guest ? "" : u.email;
    const p = guest ? "" : plan(), badge = h.querySelector(".lx-badge");
    badge.textContent = p ? t(p) : "";
    badge.hidden = !p;
    badge.classList.toggle("pro", p !== "Free");
    h.setAttribute("aria-label", guest ? name : t("Account") + ": " + name);
  }
  const s = document.getElementById("settings");
  if (s) new MutationObserver(() => {
    if (s.classList.contains("show")) hero();
  }).observe(s, { attributes: true, attributeFilter: ["class"] });
  hero();
})();
