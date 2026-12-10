import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { OWNER_PHONE } from "../../lib/domains";
import { apiRequest } from "../../lib/api";
import { useMobileStore } from "../../lib/MobileStoreContext";
import type { MobileOrder } from "../../lib/types";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, wishlist } = useMobileStore();
  const [orders, setOrders] = useState<MobileOrder[]>([]);

  const loadOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    try {
      const data = await apiRequest<{ orders: MobileOrder[] }>("/api/orders");
      setOrders(data.orders || []);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={COLORS.berryDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user ? user.name : "Shra Art Guest"}</Text>
            <Text style={styles.email}>
              {user ? user.email : "Sign in to sync orders, addresses & wishlist"}
            </Text>
          </View>
          {user ? (
            <Pressable onPress={logout} style={styles.outlineBtn}>
              <Text style={styles.outlineText}>Logout</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push("/auth")} style={styles.primaryBtn}>
              <Text style={styles.primaryText}>Sign In</Text>
            </Pressable>
          )}
        </View>

        {/* Quick Links */}
        <View style={styles.menuCard}>
          <Pressable onPress={() => router.push("/notifications")} style={styles.menuRow}>
            <Ionicons name="notifications-outline" size={20} color={COLORS.berryDeep} />
            <Text style={styles.menuText}>Push Notifications &amp; Updates</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.inkMuted} />
          </Pressable>
          <Pressable onPress={() => router.push("/(tabs)/wishlist")} style={styles.menuRow}>
            <Ionicons name="heart-outline" size={20} color={COLORS.berryDeep} />
            <Text style={styles.menuText}>Saved Wishlist ({wishlist.length})</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.inkMuted} />
          </Pressable>
        </View>

        {/* Order History & Tracking */}
        <Text style={styles.sectionTitle}>My Orders ({orders.length})</Text>
        {!user ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Log in to view your handcrafted order history, live tracking &amp; cancellation requests.
            </Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No orders yet. Your first gift awaits!</Text>
          </View>
        ) : (
          orders.map((ord) => (
            <Pressable
              key={ord.id}
              onPress={() => router.push(`/orders/${ord.order_number}`)}
              style={styles.orderCard}
            >
              <View style={styles.orderHead}>
                <Text style={styles.orderNum}>{ord.order_number}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{ord.order_status}</Text>
                </View>
              </View>
              <Text style={styles.orderMeta}>
                {ord.created_at.slice(0, 10)} • Custom Quote ({OWNER_PHONE}) • Track →
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 14, paddingBottom: 30 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.blush100,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  email: { fontSize: 12, color: COLORS.inkSecondary, marginTop: 2 },
  primaryBtn: {
    backgroundColor: COLORS.berryDeep,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 99,
  },
  primaryText: { color: COLORS.white, fontWeight: "700", fontSize: 12 },
  outlineBtn: {
    backgroundColor: COLORS.blush100,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
  },
  outlineText: { color: COLORS.berryDeep, fontWeight: "700", fontSize: 12 },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.blush100,
  },
  menuText: { flex: 1, fontSize: 14, fontWeight: "600", color: COLORS.ink },
  sectionTitle: { fontSize: 19, fontWeight: "800", color: COLORS.ink, marginTop: 4 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  emptyText: { fontSize: 13, color: COLORS.inkSecondary, lineHeight: 19 },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    gap: 6,
  },
  orderHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderNum: { fontSize: 14.5, fontWeight: "800", color: COLORS.ink },
  statusBadge: {
    backgroundColor: COLORS.blush100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  statusText: { fontSize: 11, fontWeight: "700", color: COLORS.berryDeep },
  orderMeta: { fontSize: 12, color: COLORS.inkSecondary },
});
