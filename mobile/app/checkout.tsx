import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../lib/theme";
import { OWNER_PHONE } from "../lib/domains";
import { apiRequest } from "../lib/api";
import { useMobileStore } from "../lib/MobileStoreContext";
import { sendLocalGiftNotification } from "../lib/notifications";
import type { MobileOrder } from "../lib/types";

export default function MobileCheckoutScreen() {
  const router = useRouter();
  const { user, cart, clearCart } = useMobileStore();

  const [form, setForm] = useState({
    full_name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<MobileOrder | null>(null);

  const handlePlaceOrder = async () => {
    if (!form.full_name || !form.email || !form.phone || !form.line1 || !form.city || !form.pincode) {
      Alert.alert("Missing Details", "Please fill in all recipient & delivery address fields.");
      return;
    }

    setPlacing(true);
    try {
      const lineItems = cart.map((c) => ({
        product_id: c.product_id,
        quantity: c.quantity,
        selected_size: c.selected_size,
        selected_color: c.selected_color,
        occasion: c.occasion,
        custom_text: c.custom_text,
        custom_message: c.custom_message,
        custom_photo_url: c.custom_photo_url,
        delivery_date: c.delivery_date,
      }));

      const orderRes = await apiRequest<{ order: MobileOrder }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_name: form.full_name,
          customer_email: form.email,
          customer_phone: form.phone,
          shipping_address: form,
          items: lineItems,
          coupon_code: "",
          payment_method: "cod",
        }),
      });

      await clearCart();
      setConfirmedOrder(orderRes.order);
      await sendLocalGiftNotification(
        `Order ${orderRes.order.order_number} Submitted!`,
        `Shraddha Sutar (${OWNER_PHONE}) will share custom pricing & confirm dispatch.`
      );
    } catch (err) {
      Alert.alert("Order Error", err instanceof Error ? err.message : "Could not submit order");
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <View style={styles.confirmWrap}>
        <Ionicons name="checkmark-circle" size={64} color={COLORS.berryDeep} />
        <Text style={styles.confirmTitle}>Request Confirmed!</Text>
        <Text style={styles.confirmSub}>
          Order {confirmedOrder.order_number} • Tracking {confirmedOrder.tracking_number}
        </Text>
        <Text style={styles.confirmAmount}>Call / WhatsApp Studio: {OWNER_PHONE}</Text>
        <Pressable
          onPress={() => router.replace(`/orders/${confirmedOrder.order_number}`)}
          style={styles.payBtn}
        >
          <Text style={styles.payBtnText}>Track Order Timeline</Text>
        </Pressable>
        <Pressable onPress={() => router.replace("/(tabs)")} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Return Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Delivery Address</Text>
      <View style={styles.card}>
        <TextInput
          placeholder="Recipient Full Name *"
          value={form.full_name}
          onChangeText={(t) => setForm({ ...form, full_name: t })}
          style={styles.input}
        />
        <TextInput
          placeholder="Email Address *"
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={(t) => setForm({ ...form, email: t })}
          style={styles.input}
        />
        <TextInput
          placeholder="Phone / WhatsApp *"
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={(t) => setForm({ ...form, phone: t })}
          style={styles.input}
        />
        <TextInput
          placeholder="House / Street Address *"
          value={form.line1}
          onChangeText={(t) => setForm({ ...form, line1: t })}
          style={styles.input}
        />
        <View style={styles.row2}>
          <TextInput
            placeholder="City *"
            value={form.city}
            onChangeText={(t) => setForm({ ...form, city: t })}
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            placeholder="State *"
            value={form.state}
            onChangeText={(t) => setForm({ ...form, state: t })}
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            placeholder="PIN *"
            keyboardType="number-pad"
            value={form.pincode}
            onChangeText={(t) => setForm({ ...form, pincode: t })}
            style={[styles.input, { width: 90 }]}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Order Confirmation</Text>
      <View style={styles.card}>
        <View style={[styles.payRow, styles.payRowActive]}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.berryDeep} />
          <View style={{ flex: 1 }}>
            <Text style={styles.payLabel}>Direct Studio Confirmation ({OWNER_PHONE})</Text>
            <Text style={{ fontSize: 12, color: COLORS.inkSecondary, marginTop: 2 }}>
              Shraddha Sutar will confirm custom pricing and delivery details personally via Call or
              WhatsApp.
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        disabled={placing || cart.length === 0}
        onPress={handlePlaceOrder}
        style={styles.payBtn}
      >
        <Text style={styles.payBtnText}>
          {placing ? "Submitting..." : "Confirm Custom Order Request"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 12, paddingBottom: 36 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink, marginTop: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  input: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
  },
  row2: { flexDirection: "row", gap: 8 },
  payRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.blush100,
    backgroundColor: COLORS.creamBg,
  },
  payRowActive: { backgroundColor: COLORS.blush50, borderColor: COLORS.berryDeep },
  payLabel: { fontSize: 13.5, fontWeight: "700", color: COLORS.ink },
  payBtn: {
    backgroundColor: COLORS.berryDeep,
    borderRadius: 99,
    paddingVertical: 15,
    paddingHorizontal: 28,
    alignItems: "center",
    marginTop: 8,
  },
  payBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: "800" },
  confirmWrap: {
    flex: 1,
    backgroundColor: COLORS.creamBg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  confirmTitle: { fontSize: 28, fontWeight: "800", color: COLORS.ink },
  confirmSub: { fontSize: 13.5, color: COLORS.inkSecondary, textAlign: "center" },
  confirmAmount: { fontSize: 18, fontWeight: "800", color: COLORS.berryDeep },
  backBtn: {
    backgroundColor: COLORS.blush100,
    borderRadius: 99,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  backBtnText: { color: COLORS.berryDeep, fontWeight: "700" },
});
