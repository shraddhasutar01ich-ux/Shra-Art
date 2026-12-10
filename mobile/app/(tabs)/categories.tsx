import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { resolveMediaUrl } from "../../lib/api";
import { useMobileStore } from "../../lib/MobileStoreContext";

import { MOBILE_DOMAINS, OWNER_PHONE } from "../../lib/domains";

export default function CategoriesScreen() {
  const router = useRouter();
  const { categories } = useMobileStore();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(MOBILE_DOMAINS[0].slug);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>7 GIFT DOMAINS • 39 HANDMADE ITEMS</Text>
        <Text style={styles.title}>Browse Categories</Text>
        <Text style={{ fontSize: 12, color: COLORS.inkSecondary, marginBottom: 4 }}>
          Call or WhatsApp {OWNER_PHONE} for custom pricing &amp; designs
        </Text>

        {MOBILE_DOMAINS.map((domain) => {
          const dbCat = categories.find((c) => c.slug === domain.slug);
          const isOpen = expandedSlug === domain.slug;
          return (
            <View key={domain.slug} style={styles.card}>
              <Pressable
                onPress={() => setExpandedSlug(isOpen ? null : domain.slug)}
                style={styles.cardHead}
              >
                {dbCat?.image_url ? (
                  <Image
                    source={{ uri: resolveMediaUrl(dbCat.image_url) }}
                    style={styles.thumb}
                  />
                ) : (
                  <View
                    style={[
                      styles.thumb,
                      {
                        backgroundColor: COLORS.blush50,
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Ionicons name={domain.icon} size={24} color={COLORS.berryDeep} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.catName}>
                    {domain.num}. {domain.name}
                  </Text>
                  <Text style={styles.catSub}>
                    {domain.items.length} handmade specialties
                  </Text>
                </View>
                <Ionicons
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={COLORS.berryDeep}
                />
              </Pressable>

              {isOpen && (
                <View style={styles.subWrap}>
                  <Pressable
                    onPress={() => router.push({ pathname: "/shop", params: { category: domain.slug } })}
                    style={styles.allBtn}
                  >
                    <Text style={styles.allBtnText}>Explore All {domain.name} →</Text>
                  </Pressable>
                  <View style={styles.chips}>
                    {domain.items.map((sub) => (
                      <Pressable
                        key={sub.slug}
                        onPress={() =>
                          router.push({
                            pathname: "/shop",
                            params: { category: domain.slug, subcategory: sub.slug },
                          })
                        }
                        style={styles.chip}
                      >
                        <Text style={styles.chipText}>
                          {sub.letter}. {sub.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 12, paddingBottom: 30 },
  eyebrow: { fontSize: 10.5, fontWeight: "800", color: COLORS.roseGold, letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: "800", color: COLORS.ink, marginBottom: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    overflow: "hidden",
  },
  cardHead: { flexDirection: "row", alignItems: "center", padding: 12, gap: 12 },
  thumb: { width: 58, height: 58, borderRadius: 14 },
  catName: { fontSize: 16, fontWeight: "800", color: COLORS.ink },
  catSub: { fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  subWrap: { padding: 12, paddingTop: 4, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.blush100 },
  allBtn: {
    backgroundColor: COLORS.blush100,
    borderRadius: 99,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
  allBtnText: { color: COLORS.berryDeep, fontWeight: "700", fontSize: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipText: { fontSize: 11.5, color: COLORS.inkSecondary, fontWeight: "600" },
});
