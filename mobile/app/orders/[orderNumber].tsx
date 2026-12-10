import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { OWNER_PHONE } from "../../lib/domains";
import { apiRequest } from "../../lib/api";
import type { MobileOrder } from "../../lib/types";

const STEPS = ["Placed", "Crafting", "Packed", "Shipped", "Delivered"];

export default function MobileOrderTrackingScreen() {
  const { orderNumber } = useLocalSearchParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<MobileOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [showCancel, setShowCancel] = useState(false);

  useEffect(() => {
    apiRequest<{ order: MobileOrder }>(`/api/orders/${orderNumber}`)
      .then((d) => setOrder(d.order))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const handleCancel = async () => {
    if (!order || !reason.trim()) return;
    try {
      const res = await apiRequest<{ order: MobileOrder }>(
        `/api/orders/${order.order_number}/cancel`,
        {
          method: "POST",
          body: JSON.stringify({ reason }),
        }
      );
      setOrder(res.order);
      setShowCancel(false);
      Alert.alert("Request Submitted", "Our studio team is reviewing your cancellation request.");
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not cancel order");
    }
  };

  if (loading) return <ActivityIndicator color={COLORS.berryDeep} style={{ marginTop: 60 }} />;
  if (!order) {
    return (
      <View style={{ padding: 24 }}>
        <Text>Order not found.</Text>
      </View>
    );
  }

  const currentIdx = STEPS.indexOf(order.order_status);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.num}>{order.order_number}</Text>
        <Text style={styles.meta}>Tracking: {order.tracking_number}</Text>
        <Text style={styles.total}>Custom Quote • Studio Phone: {OWNER_PHONE}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.head}>Order Progress</Text>
        {STEPS.map((st, idx) => {
          const done = currentIdx >= idx;
          return (
            <View key={st} style={styles.stepRow}>
              <Ionicons
                name={done ? "checkmark-circle" : "ellipse-outline"}
                size={22}
                color={done ? COLORS.berryDeep : COLORS.inkMuted}
              />
              <Text style={[styles.stepText, done && styles.stepTextDone]}>{st}</Text>
            </View>
          );
        })}
      </View>

      {!["Shipped", "Delivered", "Cancelled", "Cancellation Requested"].includes(
        order.order_status
      ) && (
        <View style={styles.card}>
          {showCancel ? (
            <>
              <TextInput
                placeholder="Reason for cancellation..."
                value={reason}
                onChangeText={setReason}
                style={styles.input}
              />
              <Pressable onPress={handleCancel} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Confirm Cancellation Request</Text>
              </Pressable>
            </>
          ) : (
            <Pressable onPress={() => setShowCancel(true)} style={styles.outlineBtn}>
              <Text style={styles.outlineText}>Request Order Cancellation</Text>
            </Pressable>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 14 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  num: { fontSize: 20, fontWeight: "800", color: COLORS.ink },
  meta: { fontSize: 12.5, color: COLORS.inkSecondary },
  total: { fontSize: 16, fontWeight: "800", color: COLORS.berryDeep },
  head: { fontSize: 16, fontWeight: "800", color: COLORS.ink },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  stepText: { fontSize: 14, color: COLORS.inkMuted, fontWeight: "600" },
  stepTextDone: { color: COLORS.berryDeep, fontWeight: "800" },
  input: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 14,
    padding: 12,
  },
  outlineBtn: {
    backgroundColor: COLORS.blush100,
    borderRadius: 99,
    paddingVertical: 12,
    alignItems: "center",
  },
  outlineText: { color: COLORS.berryDeep, fontWeight: "700" },
  cancelBtn: {
    backgroundColor: COLORS.berryDeep,
    borderRadius: 99,
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelBtnText: { color: COLORS.white, fontWeight: "700" },
});
