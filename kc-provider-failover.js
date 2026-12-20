/* Provider Health & Failover System
   - Every provider failure is classified (401 stop, 403 reject, 429 backoff, 5xx/timeout retry)
   - Dead providers auto-skip for N minutes
   - No dead-end spinners: every failure shows visible error
   - Browser-safe provider check: some providers block browser origins
*/
(function(){
"use strict";

window.ProviderHealth = window.ProviderHealth || function() {
  const health = new Map(); // providerId -> { code?, lastFail?, cooldownUntil?, failures: [] }
  const COOLDOWN_MIN = 5; // minutes
  const COOLDOWN_JITTER = Math.random() * 2; // ±1 min

  function failureClass(e) {
    const code = e.status || e.code;
    const msg = (e.message || e.toString()).toLowerCase();

    if (code === 401 || code === 403) return { class: code === 401 ? '401' : '403', label: code === 401 ? 'Bad key' : 'Rejected' };
    if (code === 429) return { class: '429', label: 'Rate limited' };
    if (code >= 500) return { class: '5xx', label: `Server error (${code})` };
    if (msg.includes('timeout') || msg.includes('abort')) return { class: 'timeout', label: 'Timed out' };
    if (msg.includes('fetch') || msg.includes('network') || msg.includes('cors')) return { class: 'CORS', label: 'Network blocked' };
    if (msg.includes('malformed') || msg.includes('parse')) return { class: 'malformed', label: 'Bad response' };
    return { class: 'unknown', label: msg.slice(0, 60) };
  }

  function isCooldown(provider) {
    const h = health.get(provider);
    if (!h) return false;
    const now = Date.now();
    return h.cooldownUntil && now < h.cooldownUntil;
  }

  function cooldownMinutes(provider) {
    const h = health.get(provider);
    if (!h || !h.cooldownUntil) return 0;
    return Math.ceil((h.cooldownUntil - Date.now()) / 60000);
  }

  function recordFailure(provider, error) {
    if (!health.has(provider)) health.set(provider, { failures: [] });
    const h = health.get(provider);
    const { class: cls, label } = failureClass(error);

    h.failures.push({ cls, label, at: new Date().toISOString() });
    if (h.failures.length > 20) h.failures.shift();

    // 401/403: stop retrying this provider permanently (but allow owner to fix key later)
    if (cls === '401' || cls === '403') {
      h.code = error.status;
      h.blocked = true;
      h.blockedReason = label;
      h.blockedAt = new Date().toISOString();
      return;
    }

    // Other failures: cooldown
    const cooldownMs = (COOLDOWN_MIN + COOLDOWN_JITTER) * 60 * 1000;
    h.cooldownUntil = Date.now() + cooldownMs;
    h.lastFail = Date.now();
  }

  function recordSuccess(provider) {
    if (!health.has(provider)) health.set(provider, { failures: [] });
    const h = health.get(provider);
    h.cooldownUntil = 0; // Lift cooldown
    h.lastFail = 0;
  }

  function isHealthy(provider) {
    if (!health.has(provider)) return true; // Assume healthy on first try
    const h = health.get(provider);
    return !h.blocked && !isCooldown(provider);
  }

  function getStatus(provider) {
    if (!health.has(provider)) return { status: 'unknown' };
    const h = health.get(provider);
    if (h.blocked) return { status: 'blocked', reason: h.blockedReason, since: h.blockedAt };
    if (isCooldown(provider)) return { status: 'cooldown', minutesLeft: cooldownMinutes(provider) };
    if (h.failures.length > 0) return { status: 'degraded', lastError: h.failures[h.failures.length - 1] };
    return { status: 'healthy' };
  }

  function allFailures() {
    const result = {};
    for (const [provider, h] of health) {
      if (h.failures.length > 0 || h.blocked) {
        result[provider] = {
          blocked: h.blocked,
          blockedReason: h.blockedReason,
          blockedAt: h.blockedAt,
          failures: h.failures.slice(-5), // Last 5
          cooldownMinutes: cooldownMinutes(provider),
        };
      }
    }
    return result;
  }

  return {
    failureClass,
    recordFailure,
    recordSuccess,
    isHealthy,
    getStatus,
    allFailures,
    cooldownMinutes,
  };
};

/* Browser-origin safety check */
window.BROWSER_SAFE_PROVIDERS = {
  anthropic: { safe: true, header: 'anthropic-dangerous-direct-browser-access: true' },
  openai: { safe: false, relay: 'required', reason: 'Blocks browser origins in some regions' },
  groq: { safe: true },
  deepseek: { safe: true },
  gemini: { safe: false, relay: 'required', reason: 'Requires backend relay' },
  deepinfra: { safe: true },
  novita: { safe: true },
  openrouter: { safe: true },
  together: { safe: true },
  fireworks: { safe: true },
  mistral: { safe: true },
  xai: { safe: true },
  requesty: { safe: true },
  pollinationsnk: { safe: true, margin: true, reason: 'Free but adds cost' },
};

/* Failover ladder: pick the healthiest provider */
window.ProviderFailover = window.ProviderFailover || function(health) {
  return function(providers) {
    if (!providers || providers.length === 0) return null;

    const ladder = providers
      .map(p => ({
        provider: p,
        healthy: health.isHealthy(p.id),
        status: health.getStatus(p.id),
      }))
      .sort((a, b) => {
        // Healthy providers first
        if (a.healthy !== b.healthy) return a.healthy ? -1 : 1;
        // Within healthy, prefer ones without recent failures
        const aFails = a.status.failureCount || 0;
        const bFails = b.status.failureCount || 0;
        return aFails - bFails;
      });

    return ladder.map(item => item.provider);
  };
};

})();
