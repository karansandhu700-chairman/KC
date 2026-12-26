import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { KC_URL } from "./config";
import words from "./offline.json";

/* The words in the phone's language; English when KC does not have them in that language. */
function say(): string[] {
  const all = words as Record<string, string[]>;
  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale;
    if (/^zh-(Hant|TW|HK|MO)/i.test(tag) && all["zht"]) return all["zht"];
    return all[tag] || all[tag.split("-")[0]] || all.en;
  } catch {
    return all.en;
  }
}

/* Shown when KC can't be reached. It looks for the internet every few seconds, so KC comes back by itself. */
export default function Offline({ onAgain }: { onAgain: () => void }) {
  useEffect(() => {
    let live = true;
    const t = setInterval(() => {
      fetch(KC_URL, { method: "HEAD", cache: "no-store" }).then(
        (r) => live && r.ok && onAgain(),
        () => {},
      );
    }, 4000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [onAgain]);
  const [text, again] = say();
  return (
    <View style={s.all}>
      <Text style={s.kc} accessibilityRole="header">
        KC
      </Text>
      <Text style={s.text}>{text}</Text>
      <Pressable style={s.btn} accessibilityRole="button" onPress={onAgain}>
        <Text style={s.btnT}>{again}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  all: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: "#0b0a09" },
  kc: { color: "#cda650", fontSize: 40, fontWeight: "700", letterSpacing: -1, marginBottom: 14 },
  text: { color: "#ece6da", fontSize: 17, lineHeight: 25, textAlign: "center", maxWidth: 320, marginBottom: 24 },
  btn: { backgroundColor: "#cda650", paddingHorizontal: 28, minHeight: 48, justifyContent: "center", borderRadius: 999 },
  btnT: { color: "#14110a", fontSize: 16, fontWeight: "600" },
});
