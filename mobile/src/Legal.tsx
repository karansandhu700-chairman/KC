import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import L from "./legal.json";

/* The privacy policy and terms, built into the app so they open even when offline. */
export default function Legal({ doc, onClose, onWithdraw }: { doc: "privacy" | "terms"; onClose: () => void; onWithdraw?: () => void }) {
  const d = L[doc];
  const pad = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: pad.top }]}>
      <View style={s.bar}>
        <Text style={s.barTitle}>{d.title}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12}><Text style={s.close}>Done</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: pad.bottom + 40 }]}>
        <Text style={s.date}>Last updated {L.updated}</Text>
        {onWithdraw ? <Pressable accessibilityRole="button" onPress={onWithdraw} style={{ minHeight: 48, justifyContent: "center", marginBottom: 14 }}><Text style={s.close}>Withdraw AI permission</Text></Pressable> : null}
        <Text style={s.p}>{d.intro}</Text>
        {d.sections.map(([h, t]) => (
          <View key={h}><Text style={s.h}>{h}</Text><Text style={s.p}>{t}</Text></View>
        ))}
        {(L.operator || L.contact) ? (<View><Text style={s.h}>Contact</Text><Text style={s.p}>{[L.operator && `KC is run by ${L.operator}.`, L.contact].filter(Boolean).join(" ")}</Text></View>) : null}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, backgroundColor: "#0b0a09" },
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#2b2822" },
  barTitle: { color: "#ece6da", fontSize: 17, fontWeight: "600" },
  close: { color: "#d6b46a", fontSize: 17, fontWeight: "600" },
  body: { paddingHorizontal: 22, paddingTop: 18 },
  date: { color: "#9c968b", fontSize: 13, marginBottom: 14 },
  h: { color: "#d6b46a", fontSize: 16, fontWeight: "600", marginTop: 22, marginBottom: 6 },
  p: { color: "#ece6da", fontSize: 15, lineHeight: 23 },
});
