(function() {
  "use strict";
  if (window.kcCloudBackup) return;
  try {
    if (typeof PROVIDERS === "object" && !PROVIDERS.kc)
      PROVIDERS.kc = { id: "kc", name: "KC's server", base: "", tier: "free", signup: "", note: "KC's own backup AI, used only when the free models are busy.", defaults: [], keyless: true };
  } catch (_) {
  }
  const MODEL = "kc-backup";
  const signedIn = () => {
    var _a, _b, _c;
    try {
      return !!(((_a = window.KC_CONFIG) == null ? void 0 : _a.accountsUrl) && ((_c = (_b = window.kcAccount) == null ? void 0 : _b.user()) == null ? void 0 : _c.session));
    } catch (_) {
      return false;
    }
  };
  const blocked = () => {
    var _a, _b;
    try {
      return ((_a = S.platinum) == null ? void 0 : _a.profile) === "private" || !!((_b = window.KeyChatLocalOnly) == null ? void 0 : _b.enabled);
    } catch (_) {
      return false;
    }
  };
  let ready = false;
  const probe = () => {
    var _a;
    ["pointerdown", "keydown"].forEach((t) => removeEventListener(t, probe, true));
    try {
      const u = (_a = window.KC_CONFIG) == null ? void 0 : _a.accountsUrl;
      if (!u || blocked()) return;
      let c = null;
      try {
        c = JSON.parse(localStorage.getItem("kc-backup-ai") || "null");
      } catch (_) {
      }
      if (c) {
        ready = !!c.on;
        if (c.on && Date.now() - c.t < 36e5) return;
      }
      fetch(u, { method: "GET" }).then((r) => r.json()).then((j) => {
        ready = !!(j && j.backupAI);
        try {
          localStorage.setItem("kc-backup-ai", JSON.stringify({ on: ready, t: Date.now() }));
        } catch (_) {
        }
      }).catch(() => {
      });
    } catch (_) {
    }
  };
  ["pointerdown", "keydown"].forEach((t) => addEventListener(t, probe, true));
  const orig = window.candidates;
  if (typeof orig !== "function") return;
  window.candidates = function(opts) {
    const list = orig.apply(this, arguments) || [];
    const o = opts || {};
    if (!ready || o.search || o.vision || blocked()) return list;
    if (list.some((e) => e.p === "kc")) return list;
    return [...list, { p: "kc", m: MODEL, on: true, kcCloud: true }];
  };
  window.kcCloudBackup = { MODEL, signedIn, ready: () => ready };
})();
