import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../lib/theme";

const LOGO_ASSET = require("../assets/shra-art-logo.png");

export function BrandMark({ large = false }: { large?: boolean }) {
  if (large) {
    return (
      <View style={styles.largeWrap}>
        <Image source={LOGO_ASSET} style={styles.logoLarge} resizeMode="cover" />
        <Text style={[styles.sub, styles.subLarge]}>
          MADE WITH LOVE, GIFTED WITH EMOTIONS
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Image source={LOGO_ASSET} style={styles.logoSmall} resizeMode="cover" />
      <View>
        <Text style={styles.title}>
          Shra <Text style={styles.accent}>Art</Text>
        </Text>
        <Text style={styles.sub}>HANDMADE GIFTS STUDIO</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  largeWrap: { alignItems: "center", gap: 14 },
  logoSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: COLORS.blush200,
    backgroundColor: COLORS.white,
  },
  logoLarge: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2.5,
    borderColor: COLORS.roseGold,
    backgroundColor: COLORS.white,
  },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.ink, letterSpacing: -0.3 },
  accent: { color: COLORS.berryDeep, fontStyle: "italic" },
  sub: { fontSize: 8.5, fontWeight: "700", color: COLORS.inkMuted, letterSpacing: 1 },
  subLarge: { fontSize: 11, textAlign: "center", color: COLORS.berryDeep },
});
