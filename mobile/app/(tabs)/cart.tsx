import React from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { resolveMediaUrl } from "../../lib/api";
import { OWNER_PHONE, WHATSAPP_URL } from "../../lib/domains";
import { useMobileStore } from "../../lib/MobileStoreContext";

export default function CartScreen() {
  const router = useRouter();
  const { cart, updateCartQty, removeCartItem } = useMobileStore();
  const totalCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Your Gift Bag ({totalCount})</Text>

        {cart.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bag-handle-outline" size={44} color={COLORS.roseAccent} />
            <Text style={styles.emptyTitle}>Your bag is empty</Text>
            <Text style={styles.emptySub}>
              Explore handcrafted bouquets, photo frames &amp; bespoke hampers.
            </Text>
            <Pressable onPress={() => router.push("/shop")} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Start Exploring</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {cart.map((item) => (
              <View key={String(item.id)} style={styles.itemCard}>
                <Image
                  source={{ uri: resolveMediaUrl(item.product.images[0]) }}
                  style={styles.itemImg}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.itemTop}>
                    <Text numberOfLines={2} style={styles.itemName}>
                      {item.product.name}
                    </Text>
                    <Pressable onPress={() => removeCartItem(item.id)}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.inkMuted} />
                    </Pressable>
                  </View>
                  <Text style={styles.meta}>
                    {item.selected_size} • {item.selected_color}
                  </Text>
                  {item.custom_text ? (
                    <Text style={styles.customNote}>Custom: {item.custom_text}</Text>
                  ) : null}
                  <View style={styles.itemFoot}>
                    <View style={styles.qtyBox}>
                      <Pressable
                        onPress={() => updateCartQty(item.id, item.quantity - 1)}
                        style={styles.qtyBtn}
                      >
                        <Ionicons name="remove" size={14} color={COLORS.ink} />
                      </Pressable>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <Pressable
                        onPress={() => updateCartQty(item.id, item.quantity + 1)}
                        style={styles.qtyBtn}
                      >
                        <Ionicons name="add" size={14} color={COLORS.ink} />
                      </Pressable>
                    </View>
                    <Text style={styles.itemQuote}>Custom Quote</Text>
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order &amp; Studio Quote</Text>
              <View style={styles.line}>
                <Text style={styles.lineLabel}>Selected Items</Text>
                <Text style={styles.lineVal}>{totalCount} items</Text>
              </View>
              <View style={styles.line}>
                <Text style={styles.lineLabel}>Studio Contact</Text>
                <Pressable onPress={() => Linking.openURL(`tel:${OWNER_PHONE}`)}>
                  <Text style={[styles.lineVal, { color: COLORS.berryDeep }]}>
                    {OWNER_PHONE}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.noteText}>
                Custom pricing and delivery details are shared personally by Shraddha Sutar via Call
                or WhatsApp on {OWNER_PHONE}.
              </Text>

              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => Linking.openURL(`tel:${OWNER_PHONE}`)}
                  style={styles.secondaryBtn}
                >
                  <Ionicons name="call" size={14} color={COLORS.berryDeep} />
                  <Text style={styles.secondaryBtnText}>Call {OWNER_PHONE}</Text>
                </Pressable>
                <Pressable
                  onPress={() => Linking.openURL(WHATSAPP_URL)}
                  style={styles.waBtn}
                >
                  <Ionicons name="logo-whatsapp" size={14} color="#047857" />
                  <Text style={styles.waBtnText}>WhatsApp</Text>
                </Pressable>
              </View>

              <Pressable onPress={() => router.push("/checkout")} style={styles.checkoutBtn}>
                <Text style={styles.checkoutText}>Proceed to Order Request</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 12, paddingBottom: 34 },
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
  emptySub: { fontSize: 13, color: COLORS.inkSecondary, textAlign: "center" },
  primaryBtn: {
    backgroundColor: COLORS.berryDeep,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 99,
    marginTop: 6,
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  itemCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  itemImg: { width: 82, height: 82, borderRadius: 14 },
  itemTop: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  itemName: { flex: 1, fontSize: 14, fontWeight: "700", color: COLORS.ink },
  meta: { fontSize: 11.5, color: COLORS.inkMuted },
  customNote: { fontSize: 11.5, color: COLORS.berryDeep },
  itemFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.creamBg,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  qtyBtn: { paddingHorizontal: 9, paddingVertical: 5 },
  qtyText: { fontSize: 12, fontWeight: "800", paddingHorizontal: 6 },
  itemQuote: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.berryDeep,
    backgroundColor: COLORS.blush50,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    gap: 10,
    marginTop: 4,
  },
  summaryTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  line: { flexDirection: "row", justifyContent: "space-between" },
  lineLabel: { fontSize: 13, color: COLORS.inkSecondary },
  lineVal: { fontSize: 13, fontWeight: "700", color: COLORS.ink },
  noteText: { fontSize: 12, color: COLORS.inkMuted, lineHeight: 18 },
  actionRow: { flexDirection: "row", gap: 8 },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: COLORS.blush50,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingVertical: 10,
  },
  secondaryBtnText: { fontSize: 12, fontWeight: "700", color: COLORS.berryDeep },
  waBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 99,
    paddingVertical: 10,
  },
  waBtnText: { fontSize: 12, fontWeight: "700", color: "#047857" },
  checkoutBtn: {
    backgroundColor: COLORS.berryDeep,
    borderRadius: 99,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  checkoutText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
});
