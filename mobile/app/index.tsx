import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { BrandMark } from "../components/BrandMark";

export default function SplashScreen() {
  const router = useRouter();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace("/(tabs)");
    }, 1500);
    return () => clearTimeout(timer);
  }, [fade, router, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.center, { opacity: fade, transform: [{ scale }] }]}>
        <BrandMark large />
        <Text style={styles.caption}>
          Handcrafted Bouquets • LED Photo Frames • Hampers
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.creamBg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  center: { alignItems: "center", gap: 16 },
  caption: {
    fontSize: 12,
    color: COLORS.inkSecondary,
    fontWeight: "600",
    marginTop: 8,
  },
});
