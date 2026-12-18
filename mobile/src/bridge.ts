import { Platform } from "react-native";
import { APP_VERSION } from "./config";

/* Runs inside the KC web page before it loads. The page talks to the phone through window.KCNative.call(),
   which returns a Promise; the app answers through window.__kcNativeReply(). */
export const BRIDGE = `(function(){
  if (window.KCNative) return;
  var n = 0, waiting = {};
  window.__kcNativeReply = function (m) { var w = waiting[m.id]; if (!w) return; delete waiting[m.id]; m.ok ? w.res(m.data) : w.rej(new Error(m.error || "Something went wrong")); };
  window.KCNative = { platform: ${JSON.stringify(Platform.OS)}, version: ${JSON.stringify(APP_VERSION)},
    call: function (type, args) { return new Promise(function (res, rej) { var id = ++n; waiting[id] = { res: res, rej: rej };
      window.ReactNativeWebView.postMessage(JSON.stringify({ id: id, type: type, args: args || {} })); }); } };
  var de = document.documentElement; if (de) de.classList.add("kc-native", "kc-native-" + ${JSON.stringify(Platform.OS)});
})(); true;`;

export const reply = (id: number, ok: boolean, data?: unknown, error?: string) =>
  `window.__kcNativeReply && window.__kcNativeReply(${JSON.stringify({ id, ok, data, error })}); true;`;
