import React, { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";

/* Shown while KC loads: the shape of the chat screen (top bar, a few messages, the message box) with a soft
   pulse, instead of a spinner. The pulse stops for people who turn on Reduce Motion. */
export default function Skeleton() {
  const a = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null,
      live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((calm) => {
        if (calm || !live) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            Animated.timing(a, { toValue: 0.45, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
        );
        loop.start();
      })
      .catch(() => {});
    return () => {
      live = false;
      loop?.stop();
    };
  }, [a]);
  type P = { w: number | `${number}%`; h?: number; r?: number; self?: "flex-start" | "flex-end"; mt?: number };
  const B = ({ w, h = 14, r = 10, self = "flex-start", mt = 10 }: P) => (
    <Animated.View style={{ width: w, height: h, borderRadius: r, alignSelf: self, marginTop: mt, backgroundColor: "#2a251c", opacity: a }} />
  );
  return (
    <View style={s.root} accessible accessibilityLabel="Loading KC" accessibilityRole="progressbar">
      <View style={s.bar}>
        <B w={36} h={36} r={12} mt={0} />
        <B w={96} h={30} r={15} mt={0} />
        <B w={36} h={36} r={12} mt={0} />
      </View>
      <View style={s.body}>
        <B w="62%" h={42} r={18} self="flex-end" />
        <B w="86%" />
        <B w="78%" />
        <B w="64%" />
        <B w="48%" h={42} r={18} self="flex-end" mt={26} />
        <B w="90%" />
        <B w="70%" />
      </View>
      <B w="100%" h={56} r={28} mt={0} />
    </View>
  );
}
const s = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: "#0b0a09", padding: 16 },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  body: { flex: 1, paddingTop: 24 },
});
