(() => {
  "use strict";
  var _a;
  const KEY = "keychat.local-only.v1";
  const read = () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch (_) {
      return false;
    }
  };
  let on = read();
  const sameOrigin = (u) => {
    try {
      const url = new URL(u, location.href);
      if (url.protocol === "data:" || url.protocol === "blob:") return true;
      return url.origin === location.origin;
    } catch (_) {
      return false;
    }
  };
  class LocalOnlyBlocked extends Error {
    constructor(host) {
      super("Local-only mode is on, so KC did not contact " + host + ". Turn it off in Settings, Security and login, to use a cloud provider.");
      this.name = "LocalOnlyBlocked";
      this.host = host;
    }
  }
  const hostOf = (u) => {
    try {
      return new URL(u, location.href).host || "that address";
    } catch (_) {
      return "that address";
    }
  };
  const blocked = [];
  const note = (u) => {
    blocked.push({ url: String(u), at: Date.now() });
    if (blocked.length > 50) blocked.shift();
  };
  const realFetch = (_a = window.fetch) == null ? void 0 : _a.bind(window);
  if (realFetch) {
    window.fetch = function(input, init) {
      const u = typeof input === "string" ? input : input && input.url || "";
      const modelGet = window.__kcModelDownload && /^https:\/\/(huggingface\.co\/mlc-ai\/[\w.-]+-MLC\/resolve\/main\/|github\.com\/karansandhu700-chairman\/key-chat\/releases\/download\/model-[\w.-]+-MLC\/)/.test(u);
      if (on && !sameOrigin(u) && !modelGet) {
        note(u);
        return Promise.reject(new LocalOnlyBlocked(hostOf(u)));
      }
      return realFetch(input, init);
    };
  }
  const realOpen = window.XMLHttpRequest && window.XMLHttpRequest.prototype.open;
  if (realOpen) {
    window.XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      if (on && !sameOrigin(url)) {
        note(url);
        throw new LocalOnlyBlocked(hostOf(url));
      }
      return realOpen.call(this, method, url, ...rest);
    };
  }
  const RealWS = window.WebSocket;
  if (RealWS) {
    window.WebSocket = function(url, ...rest) {
      if (on && !sameOrigin(url)) {
        note(url);
        throw new LocalOnlyBlocked(hostOf(url));
      }
      return new RealWS(url, ...rest);
    };
    window.WebSocket.prototype = RealWS.prototype;
    for (const k of ["CONNECTING", "OPEN", "CLOSING", "CLOSED"]) window.WebSocket[k] = RealWS[k];
  }
  const RealES = window.EventSource;
  if (RealES) {
    window.EventSource = function(url, ...rest) {
      if (on && !sameOrigin(url)) {
        note(url);
        throw new LocalOnlyBlocked(hostOf(url));
      }
      return new RealES(url, ...rest);
    };
    window.EventSource.prototype = RealES.prototype;
  }
  window.KeyChatLocalOnly = {
    get enabled() {
      return on;
    },
    get blocked() {
      return blocked.slice();
    },
    set(v) {
      on = !!v;
      try {
        localStorage.setItem(KEY, on ? "1" : "0");
      } catch (_) {
      }
      window.dispatchEvent(new CustomEvent("keychat-local-only", { detail: { enabled: on } }));
      return on;
    },
    isSameOrigin: sameOrigin
  };
})();
