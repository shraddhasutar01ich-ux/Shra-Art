import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../lib/theme";
import { apiRequest } from "../lib/api";
import type { MobileNotification } from "../lib/types";

export default function MobileNotificationsScreen() {
  const [items, setItems] = useState<MobileNotification[]>([]);

  useEffect(() => {
    apiRequest<{ notifications: MobileNotification[] }>("/api/notifications")
      .then((d) => setItems(d.notifications || []))
      .catch(() => undefined);
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-outline" size={38} color={COLORS.roseAccent} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptySub}>
            Order updates, custom gift confirmations, and exclusive offers appear here.
          </Text>
        </View>
      ) : (
        items.map((n) => (
          <View key={n.id} style={styles.card}>
            <Text style={styles.title}>{n.title}</Text>
            <Text style={styles.body}>{n.body}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 10 },
  empty: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  emptySub: { fontSize: 13, color: COLORS.inkSecondary, textAlign: "center" },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  title: { fontSize: 14.5, fontWeight: "800", color: COLORS.ink },
  body: { fontSize: 12.5, color: COLORS.inkSecondary, lineHeight: 18 },
});
