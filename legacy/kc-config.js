window.KC_CONFIG = {
  accountsUrl: "https://kc-accounts.kc-84c38e03.workers.dev",
  /* KC accounts server (Cloudflare Worker), e.g. https://kc-accounts.<name>.workers.dev */
  googleClientId: ""
  /* optional: Google OAuth web client ID for a "Continue with Google" button */
};
window.kcIdem = /* @__PURE__ */ (function() {
  var seen = {};
  function rnd() {
    try {
      return crypto.randomUUID().replace(/-/g, "");
    } catch (_) {
      return (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 32);
    }
  }
  return function(action, data) {
    var sig = action + ":" + JSON.stringify(data || {}), now = Date.now(), s = seen[sig];
    for (var k in seen) {
      if (now - seen[k].at > 3e4) delete seen[k];
    }
    if (s && now - s.at < 3e4) return s.key;
    seen[sig] = { key: rnd(), at: now };
    return seen[sig].key;
  };
})();
