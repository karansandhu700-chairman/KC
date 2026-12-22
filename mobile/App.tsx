import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, BackHandler, Linking, Platform, StyleSheet, Text, View, ScrollView, Pressable } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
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
import Legal from "./src/Legal";
import Skeleton from "./src/Skeleton";

SplashScreen.preventAutoHideAsync().catch(() => {});
WebBrowser.maybeCompleteAuthSession();

type Msg = { id: number; type: string; args: Record<string, any> };
const home = new URL(KC_URL);
function isKC(link: string) {
  try {
    const u = new URL(link);
    return u.protocol === "https:" && u.origin === home.origin && u.pathname.startsWith(home.pathname);
  } catch { return false; }
}

export default function App() {
  const web = useRef<WebViewHandle>(null);
  const [legal, setLegal] = useState<null | "privacy" | "terms">(null);
  const [consent, setConsent] = useState<boolean | null>(null);
  useEffect(() => {
    SecureStore.getItemAsync("kc.cloudConsent.v1")
      .then(value => setConsent(value === "yes"), () => setConsent(false))
      .finally(() => SplashScreen.hideAsync().catch(() => {}));
  }, []);
  const [declined, setDeclined] = useState(false);
  const [failed, setFailed] = useState(false);
  const [canBack, setCanBack] = useState(false);
  const googleWait = useRef<null | { id: number; ctx: any }>(null);
  /* Google needs a client ID per platform; without them the hook still has to run, so it gets a placeholder and the button stays hidden. */
  const [, googleRes, googlePrompt] = Google.useIdTokenAuthRequest({ ...GOOGLE, clientId: GOOGLE.webClientId || "unset" });

  const send = useCallback((id: number, ok: boolean, data?: unknown, error?: string) => web.current?.injectJavaScript(reply(id, ok, data, error)), []);

  function withdrawPermission() {
    Alert.alert("Withdraw AI permission?", "This closes the current screen. Copy any unfinished work first. Previous requests and stored data are unaffected.", [
      { text: "Cancel", style: "cancel" },
      { text: "Withdraw", style: "destructive", onPress: async () => {
        try {
          await SecureStore.deleteItemAsync("kc.cloudConsent.v1");
          googleWait.current = null;
          setCanBack(false);
          setFailed(false);
          setLegal(null);
          setDeclined(true);
          setConsent(false);
        } catch { Alert.alert("KC could not save your choice", "Try again before continuing."); }
      }}
    ]);
  }

  /* Google answers through a hook, so its result is finished here. */
  useEffect(() => {
    const w = googleWait.current; if (!w || !googleRes) return;
    googleWait.current = null;
    if (googleRes.type !== "success") { send(w.id, false, undefined, googleRes.type === "cancel" || googleRes.type === "dismiss" ? "Sign-in was closed." : "Google sign-in didn't finish."); return; }
    const idToken = (googleRes.params as any)?.id_token || googleRes.authentication?.idToken;
    if (!idToken) { send(w.id, false, undefined, "Google didn't send a sign-in token."); return; }
    call("google", { idToken, ...w.ctx }).then(j => send(w.id, true, j), e => send(w.id, false, undefined, e.message));
  }, [googleRes, send]);

  /* A tapped notification can carry a KC link, for example to a chat or the plans page. */
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(r => {
      const url = (r.notification.request.content.data as any)?.url;
      if (typeof url === "string" && isKC(url)) web.current?.injectJavaScript(`location.href=${JSON.stringify(url)}; true;`);
    });
    return () => sub.remove();
  }, []);

  /* Android back button goes back inside KC first. */
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (legal) { setLegal(null); return true; }
      if (canBack) { web.current?.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [canBack, legal]);

  const onMessage = useCallback(async (ev: WebViewMessageEvent) => {
    if (!isKC(ev.nativeEvent.url)) return;
    let m: Msg; try { m = JSON.parse(ev.nativeEvent.data); } catch { return; }
    if (!m || typeof m.id !== "number" || typeof m.type !== "string") return;
    const a = m.args || {};
    try {
      switch (m.type) {
        case "features":
          return send(m.id, true, { google: googleReady, apple: Platform.OS === "ios" && await AppleAuthentication.isAvailableAsync() });
        case "signin": {
          const ctx = a.ctx && typeof a.ctx === "object" ? a.ctx : {};
          if (a.provider === "apple") {
            const cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL] });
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
          const p = await pickPhoto(a.source === "camera" ? "camera" : "library");
          return send(m.id, true, p);
        }
        case "push":
          if (typeof a.session !== "string" || !a.session) throw new Error("Sign in first to turn on notifications.");
          return send(m.id, true, await enablePush(a.session));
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
  }, [googlePrompt, send]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={s.root} edges={["top", "bottom"]}>
        {consent === null ? <Skeleton /> : !consent ? (
          <ScrollView contentContainerStyle={s.consent}>
            <Text style={s.brand}>KC</Text>
            {declined ? <>
              <Text style={s.title} accessibilityRole="header">AI processing is off</Text>
              <Text style={s.sub}>Chat is closed. You can still read the policies below or review your choice at any time.</Text>
              <Pressable accessibilityRole="button" style={s.btn} onPress={() => setDeclined(false)}><Text style={s.btnT}>Review my choice</Text></Pressable>
            </> : <>
            <Text style={s.title} accessibilityRole="header">Before you chat</Text>
            <Text style={s.sub}>To generate answers, KC may send your message, earlier messages for context and the files or photos you attach to AI providers. They can include Cloudflare, Google, Groq, OpenRouter and providers you configure. If one cannot answer, another may receive the same request.</Text>
            <Text style={s.sub}>Read how KC handles data in the Privacy Policy. Leave out passwords, confidential documents and anything you do not want to share. To withdraw permission later, open Privacy Policy in Settings.</Text>
            <Pressable accessibilityRole="button" style={s.btn} onPress={() => {
              setConsent(true);
              SecureStore.setItemAsync("kc.cloudConsent.v1", "yes").catch(() => {});
            }}><Text style={s.btnT}>Allow AI processing and continue</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => setDeclined(true)}><Text style={s.link}>Decline</Text></Pressable>
            </>}
            <Pressable accessibilityRole="button" onPress={() => setLegal("privacy")}><Text style={s.link}>Privacy Policy</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={() => setLegal("terms")}><Text style={s.link}>Terms of Service</Text></Pressable>
          </ScrollView>
        ) : <>
        {failed ? (
          <View style={s.center}>
            <Text style={s.title}>KC can't connect</Text>
            <Text style={s.sub}>Check your internet connection, then try again.</Text>
            <Pressable style={s.btn} accessibilityRole="button" onPress={() => { setFailed(false); web.current?.reload(); }}><Text style={s.btnT}>Try again</Text></Pressable>
          </View>
        ) : null}
        <WebView
          ref={web}
          source={{ uri: KC_URL }}
          style={s.web}
          containerStyle={failed ? { display: "none" } : undefined}
          injectedJavaScriptBeforeContentLoaded={BRIDGE}
          onMessage={onMessage}
          onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
          onHttpError={(e: { nativeEvent: { url: string; statusCode: number } }) => { if (e.nativeEvent.url === KC_URL && e.nativeEvent.statusCode >= 400) setFailed(true); }}
          onError={() => { setFailed(true); SplashScreen.hideAsync().catch(() => {}); }}
          onNavigationStateChange={(n: { canGoBack: boolean }) => setCanBack(n.canGoBack)}
          onShouldStartLoadWithRequest={(r: { url: string; isTopFrame?: boolean }) => {
            /* KC's own pages stay in the app; every other site opens in the browser */
            if (isKC(r.url) || r.url === "about:blank") return true;
            if (r.isTopFrame !== false) {
              if (/^(https:|mailto:|tel:)/i.test(r.url)) Linking.openURL(r.url).catch(() => {});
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
          decelerationRate="normal"
          startInLoadingState
          renderLoading={() => <Skeleton />}
          applicationNameForUserAgent="KCApp/1"
        />
        </>}
        {legal ? <Legal doc={legal} onWithdraw={consent && legal === "privacy" ? withdrawPermission : undefined} onClose={() => setLegal(null)} /> : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0a09" },
  consent: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 26 },
  brand: { color: "#d6b46a", fontSize: 32, fontWeight: "700", marginBottom: 20 },
  link: { color: "#d6b46a", fontSize: 16, padding: 14 },
  web: { flex: 1, backgroundColor: "#0b0a09" },
  center: { ...StyleSheet.absoluteFill, zIndex: 2, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: "#0b0a09" },
  title: { color: "#ece6da", fontSize: 22, fontWeight: "600", marginBottom: 8 },
  sub: { color: "#c6bfb1", fontSize: 15, textAlign: "center", marginBottom: 22 },
  btn: { backgroundColor: "#d6b46a", paddingHorizontal: 26, paddingVertical: 13, borderRadius: 999 },
  btnT: { color: "#1b1813", fontSize: 16, fontWeight: "600" },
});
