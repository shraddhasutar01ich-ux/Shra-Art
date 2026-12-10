import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { useMobileStore } from "../../lib/MobileStoreContext";
import { ProductTile } from "../../components/ProductTile";

export default function WishlistScreen() {
  const router = useRouter();
  const { wishlist } = useMobileStore();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Saved Wishlist ({wishlist.length})</Text>

        {wishlist.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={44} color={COLORS.roseAccent} />
            <Text style={styles.emptyTitle}>No saved gifts yet</Text>
            <Text style={styles.emptySub}>
              Tap the heart icon on any Shra Art bouquet, frame, or hamper to keep it handy here.
            </Text>
            <Pressable onPress={() => router.push("/shop")} style={styles.btn}>
              <Text style={styles.btnText}>Explore Gifts</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.grid}>
            {wishlist.map((prod) => (
              <View key={prod.id} style={styles.cell}>
                <ProductTile product={prod} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 14, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: "800", color: COLORS.ink },
  empty: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 32,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 19, fontWeight: "800", color: COLORS.ink },
  emptySub: { fontSize: 13, color: COLORS.inkSecondary, textAlign: "center", lineHeight: 19 },
  btn: {
    backgroundColor: COLORS.berryDeep,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 99,
    marginTop: 6,
  },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  cell: { width: "48%" },
});
