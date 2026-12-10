import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { MobileProduct } from "../lib/types";
import { resolveMediaUrl } from "../lib/api";
import { COLORS } from "../lib/theme";
import { OWNER_PHONE } from "../lib/domains";
import { useMobileStore } from "../lib/MobileStoreContext";

export function ProductTile({
  product,
  compact = false,
}: {
  product: MobileProduct;
  compact?: boolean;
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useMobileStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.slug}`)}
      style={[styles.card, compact && styles.cardCompact]}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: resolveMediaUrl(product.images[0]) }}
          style={styles.image}
          resizeMode="cover"
        />
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          style={[styles.heartBtn, wishlisted && styles.heartBtnActive]}
        >
          <Ionicons
            name={wishlisted ? "heart" : "heart-outline"}
            size={16}
            color={wishlisted ? COLORS.white : COLORS.berryDeep}
          />
        </Pressable>
        {product.is_customizable && (
          <View style={styles.customBadge}>
            <Text style={styles.customBadgeText}>Custom</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.catLabel}>
          {product.subcategory_name || product.category_name}
        </Text>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <View style={styles.footer}>
          <View style={{ flex: 1 }}>
            <Text style={styles.price}>Enquire: {OWNER_PHONE}</Text>
          </View>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            style={styles.addBtn}
          >
            <Ionicons name="bag-add" size={14} color={COLORS.white} />
            <Text style={styles.addText}>Add</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(183, 110, 121, 0.2)",
    overflow: "hidden",
    flex: 1,
  },
  cardCompact: {
    width: 175,
    flex: 0,
  },
  imageWrap: {
    position: "relative",
    aspectRatio: 1,
    backgroundColor: COLORS.creamSoft,
  },
  image: { width: "100%", height: "100%" },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  heartBtnActive: {
    backgroundColor: COLORS.berryDeep,
  },
  customBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  customBadgeText: { fontSize: 10, fontWeight: "700", color: COLORS.berryDeep },
  body: { padding: 11, gap: 4, flex: 1, justifyContent: "space-between" },
  catLabel: { fontSize: 10, color: COLORS.inkMuted, fontWeight: "600" },
  name: { fontSize: 13.5, fontWeight: "700", color: COLORS.ink, lineHeight: 18 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  price: { fontSize: 15, fontWeight: "800", color: COLORS.berryDeep },
  strike: { fontSize: 11, color: COLORS.inkMuted, textDecorationLine: "line-through" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.berryDeep,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  addText: { color: COLORS.white, fontSize: 11, fontWeight: "700" },
});
