(function() {
  "use strict";
  if (window.__kcErrors) return;
  window.__kcErrors = true;
  var C = window.KC_CONFIG || {}, URL_ = (C.accountsUrl || "").replace(/\/+$/, "");
  if (!URL_) return;
  var SEEN_KEY = "kc-err-seen-v1", queue = [], steps = [], sentThisVisit = {}, sending = false;
  var me = document.currentScript, VER = me && me.getAttribute("data-build") || "";
  var seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {};
  } catch (e) {
  }
  function label(el) {
    for (var i = 0; el && i < 4; i++, el = el.parentElement) {
      var t = el.getAttribute && (el.getAttribute("aria-label") || el.getAttribute("data-act") || el.getAttribute("data-a") || el.id);
      if (t) return String(t).slice(0, 40);
      if (el.tagName === "BUTTON" || el.tagName === "A") {
        var x = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (x) return x.slice(0, 40);
      }
    }
    return "";
  }
  document.addEventListener("click", function(e) {
    var l = label(e.target);
    if (l) {
      steps.push("tap " + l);
      if (steps.length > 8) steps.shift();
    }
  }, true);
  window.addEventListener("hashchange", function() {
    steps.push("open " + location.hash.slice(0, 30));
    if (steps.length > 8) steps.shift();
  });
  function key(m, src, line) {
    return String(m).slice(0, 120) + "|" + src + "|" + line;
  }
  function add(m, src, line, stack) {
    m = String(m || "").slice(0, 500);
    if (!m) return;
    var k = key(m, src, line);
    if (sentThisVisit[k]) return;
    sentThisVisit[k] = 1;
    var first = !seen[k];
    seen[k] = 1;
    try {
      var ks = Object.keys(seen);
      if (ks.length > 200) seen = {};
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    } catch (e) {
    }
    queue.push({
      m,
      src: String(src || "").slice(0, 300),
      line: line || "",
      stack: String(stack || "").slice(0, 3e3),
      page: location.pathname + location.hash.slice(0, 30),
      ua: navigator.userAgent.slice(0, 200),
      v: VER,
      steps: steps.slice(),
      first
    });
    if (queue.length >= 5) flush();
    else setTimeout(flush, 4e3);
  }
  function flush() {
    if (sending || !queue.length) return;
    var batch = queue.splice(0, 10);
    sending = true;
    var body = JSON.stringify({ errors: batch });
    try {
      fetch(URL_ + "/errors", { method: "POST", body, keepalive: true }).then(function() {
        sending = false;
        if (queue.length) flush();
      }, function() {
        sending = false;
      });
    } catch (e) {
      sending = false;
    }
  }
  window.addEventListener("error", function(e) {
    if (e && e.target && e.target !== window && e.target.tagName) {
      var s = e.target.src || e.target.href || "";
      if (s && s.indexOf(location.origin) === 0) add("Could not load " + e.target.tagName.toLowerCase() + ": " + s.replace(location.origin, ""), s, "", "");
      return;
    }
    add(e.message || "Error", e.filename || "", e.lineno ? e.lineno + ":" + (e.colno || 0) : "", e.error && e.error.stack);
  }, true);
  window.addEventListener("unhandledrejection", function(e) {
    var r = e && e.reason;
    var m = r && r.message ? r.message : String(r);
    if (r && r.name === "AbortError") return;
    add("Unhandled: " + m, "", "", r && r.stack);
  });
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "hidden") flush();
  });
  window.kcReportError = function(m, where) {
    add(m, where || "kc", "", "");
  };
})();
