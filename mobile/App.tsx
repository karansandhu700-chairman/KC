import React, { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Linking, Platform, StyleSheet, Text, View, Pressable } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Notifications from "expo-notifications";
import { WebView as RNWebView, type WebViewMessageEvent } from "react-native-webview";
/* react-native-webview 14 ships class typings that the React 19.3 types reject; the runtime component is fine */
const WebView = RNWebView as unknown as React.ComponentType<any>;
type WebViewHandle = { injectJavaScript(js: string): void; reload(): void; goBack(): void };
import { GOOGLE, KC_URL, googleReady } from "./src/config";
import { BRIDGE, reply } from "./src/bridge";
import { call } from "./src/api";
import { enablePush } from "./src/push";
import { pickPhoto } from "./src/photos";
import { saveFile } from "./src/files";
import { buy, iapReady, manage, offers, restore } from "./src/purchases";
import Legal from "./src/Legal";
import Skeleton from "./src/Skeleton";

SplashScreen.preventAutoHideAsync().catch(() => {});
WebBrowser.maybeCompleteAuthSession();

type Msg = { id: number; type: string; args: Record<string, any> };
const HOME = new URL(KC_URL);
/* only KC's own pages may open inside the app */
function isKC(link: string) {
  try {
    const u = new URL(link);
    return u.origin === HOME.origin && u.pathname.startsWith(HOME.pathname);
  } catch {
    return false;
  }
}

/* Only KC's own site may talk to the phone. Android names just the site a message came from, without the page, so the path
   can't be checked here; a preview or a page from anywhere else has another site (or "null") and is ignored. */
function fromKC(link: string) {
  try {
    return new URL(link).origin === HOME.origin;
  } catch {
    return false;
  }
}

export default function App() {
  const web = useRef<WebViewHandle>(null);
  const [legal, setLegal] = useState<null | "privacy" | "terms">(null);
  const [failed, setFailed] = useState(false);
  const [canBack, setCanBack] = useState(false);
  const [page, setPage] = useState(0);
  const googleWait = useRef<null | { id: number; ctx: any }>(null);
  /* Google needs a client ID per platform; without them the hook still has to run, so it gets a placeholder and the button stays hidden. */
  const [, googleRes, googlePrompt] = Google.useIdTokenAuthRequest({ ...GOOGLE, clientId: GOOGLE.webClientId || "unset" });

  const send = useCallback((id: number, ok: boolean, data?: unknown, error?: string) => web.current?.injectJavaScript(reply(id, ok, data, error)), []);

  /* Google answers through a hook, so its result is finished here. */
  useEffect(() => {
    const w = googleWait.current;
    if (!w || !googleRes) return;
    googleWait.current = null;
    if (googleRes.type !== "success") {
      send(w.id, false, undefined, googleRes.type === "cancel" || googleRes.type === "dismiss" ? "Sign-in was closed." : "Google sign-in didn't finish.");
      return;
    }
    const idToken = (googleRes.params as any)?.id_token || googleRes.authentication?.idToken;
    if (!idToken) {
      send(w.id, false, undefined, "Google didn't send a sign-in token.");
      return;
    }
    call("google", { idToken, ...w.ctx }).then(
      (j) => send(w.id, true, j),
      (e) => send(w.id, false, undefined, e.message),
    );
  }, [googleRes, send]);

  /* A tapped notification can carry a KC link, for example to a chat or the plans page. */
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const url = (r.notification.request.content.data as any)?.url;
      if (typeof url === "string" && isKC(url)) web.current?.injectJavaScript(`location.href=${JSON.stringify(url)}; true;`);
    });
    return () => sub.remove();
  }, []);

  /* Android back button goes back inside KC first. */
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (legal) {
        setLegal(null);
        return true;
      }
      if (canBack) {
        web.current?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canBack, legal]);

  const onMessage = useCallback(
    async (ev: WebViewMessageEvent) => {
      if (!fromKC(ev.nativeEvent.url)) return;
      let m: Msg;
      try {
        m = JSON.parse(ev.nativeEvent.data);
      } catch {
        return;
      }
      if (!m || typeof m.id !== "number" || typeof m.type !== "string") return;
      const a = m.args || {};
      try {
        switch (m.type) {
          case "features":
            return send(m.id, true, {
              google: googleReady,
              iap: iapReady,
              save: true,
              apple: Platform.OS === "ios" && (await AppleAuthentication.isAvailableAsync()),
            });
          case "signin": {
            const ctx = a.ctx && typeof a.ctx === "object" ? a.ctx : {};
            if (a.provider === "apple") {
              const cred = await AppleAuthentication.signInAsync({
                requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
              });
              if (!cred.identityToken) throw new Error("Apple didn't send a sign-in token.");
              const name = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(" ");
              return send(m.id, true, await call("apple", { idToken: cred.identityToken, name, ...ctx }));
            }
            if (a.provider === "google") {
              if (!googleReady) throw new Error("Google sign-in isn't set up in this build yet.");
              googleWait.current = { id: m.id, ctx };
              await googlePrompt();
              return;
            }
            throw new Error("Unknown sign-in.");
          }
          case "photo": {
            const p = await pickPhoto(a.source === "camera" ? "camera" : "library", typeof a.session === "string" ? a.session : undefined);
            return send(m.id, true, p);
          }
          case "push":
            if (typeof a.session !== "string" || !a.session) throw new Error("Sign in first to turn on notifications.");
            return send(m.id, true, await enablePush(a.session));
          case "save":
            return send(m.id, true, await saveFile(a.name, a.mime, a.data));
          case "offers":
            return send(m.id, true, await offers(a.user));
          case "buy":
            return send(m.id, true, await buy(a.user, a.plan));
          case "restore":
            return send(m.id, true, await restore(a.user));
          case "manage":
            return send(m.id, true, await manage(a.user));
          case "legal":
            setLegal(a.doc === "terms" ? "terms" : "privacy");
            return send(m.id, true, null);
          default:
            throw new Error("This needs a newer version of the KC app.");
        }
      } catch (e: any) {
        if (e?.code === "ERR_REQUEST_CANCELED") return send(m.id, false, undefined, "Sign-in was closed.");
        send(m.id, false, undefined, String(e?.message || e));
      }
    },
    [googlePrompt, send],
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={s.root} edges={["top", "bottom"]}>
        {failed ? (
          <View style={s.center}>
            <Text style={s.title}>KC can't connect</Text>
            <Text style={s.sub}>Check your internet connection, then try again.</Text>
            <Pressable
              style={s.btn}
              onPress={() => {
                setFailed(false);
                web.current?.reload();
              }}
            >
              <Text style={s.btnT}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
        <WebView
          key={page}
          ref={web}
          source={{ uri: KC_URL }}
          style={[s.web, failed && { opacity: 0 }]}
          injectedJavaScriptBeforeContentLoaded={BRIDGE}
          onMessage={onMessage}
          onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
          onHttpError={(e: { nativeEvent: { url: string; statusCode: number } }) => {
            if (e.nativeEvent.url === KC_URL && e.nativeEvent.statusCode >= 400) setFailed(true);
          }}
          onError={() => {
            setFailed(true);
            SplashScreen.hideAsync().catch(() => {});
          }}
          /* the phone can stop a web page to free memory; load KC again instead of leaving a blank screen */
          onContentProcessDidTerminate={() => web.current?.reload()}
          onRenderProcessGone={() => setPage((n) => n + 1)}
          onNavigationStateChange={(n: { canGoBack: boolean }) => setCanBack(n.canGoBack)}
          onShouldStartLoadWithRequest={(r: { url: string; isTopFrame?: boolean }) => {
            /* KC's own pages stay in the app; every other site opens in the browser */
            if (isKC(r.url) || /^about:/.test(r.url)) return true;
            if (r.isTopFrame !== false) {
              if (/^(https?|mailto|tel|sms|whatsapp):/i.test(r.url)) Linking.openURL(r.url).catch(() => {});
              return false;
            }
            return true;
          }}
          originWhitelist={["https://*", "about:*", "data:*", "blob:*"]}
          javaScriptEnabled
          domStorageEnabled
          allowsBackForwardNavigationGestures
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
          pullToRefreshEnabled={false}
          setSupportMultipleWindows={false}
          {...(Platform.OS === "ios" ? { decelerationRate: "normal" } : null)} /* iPhone only: on Android a word here closes the app as it opens */
          startInLoadingState
          renderLoading={() => <Skeleton />}
          webviewDebuggingEnabled={process.env.EXPO_PUBLIC_KC_TEST === "1"} /* only the automatic test build */
          applicationNameForUserAgent="KCApp/1"
        />
        {legal ? <Legal doc={legal} onClose={() => setLegal(null)} /> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0a09" },
  web: { flex: 1, backgroundColor: "#0b0a09" },
  center: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: "#0b0a09" },
  title: { color: "#ece6da", fontSize: 22, fontWeight: "600", marginBottom: 8 },
  sub: { color: "#9c968b", fontSize: 15, textAlign: "center", marginBottom: 22 },
  btn: { backgroundColor: "#d6b46a", paddingHorizontal: 26, paddingVertical: 13, borderRadius: 999 },
  btnT: { color: "#1b1813", fontSize: 16, fontWeight: "600" },
});
