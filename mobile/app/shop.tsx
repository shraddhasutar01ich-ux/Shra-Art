import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../lib/theme";
import { apiRequest } from "../lib/api";
import type { MobileProduct } from "../lib/types";
import { ProductTile } from "../components/ProductTile";

export default function MobileShopScreen() {
  const params = useLocalSearchParams<{
    search?: string;
    category?: string;
    subcategory?: string;
    bestSeller?: string;
    newArrival?: string;
    customizable?: string;
  }>();

  const [search, setSearch] = useState(params.search || "");
  const [category, setCategory] = useState(params.category || "");
  const [customOnly, setCustomOnly] = useState(params.customizable === "true");
  const [bestOnly, setBestOnly] = useState(params.bestSeller === "true");
  const [sort, setSort] = useState<"featured" | "best_seller" | "rating">("featured");
  const [products, setProducts] = useState<MobileProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (search.trim()) sp.set("search", search.trim());
        if (category) sp.set("category", category);
        if (params.subcategory) sp.set("subcategory", params.subcategory);
        if (customOnly) sp.set("customizable", "true");
        if (bestOnly) sp.set("bestSeller", "true");
        if (params.newArrival === "true") sp.set("newArrival", "true");
        sp.set("sort", sort);

        const data = await apiRequest<{ products: MobileProduct[] }>(
          `/api/products?${sp.toString()}`
        );
        if (active) setProducts(data.products || []);
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [bestOnly, category, customOnly, params.newArrival, params.subcategory, search, sort]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.inkMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search handmade gifts..."
          placeholderTextColor={COLORS.inkMuted}
          style={styles.input}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable
          onPress={() => setCustomOnly(!customOnly)}
          style={[styles.chip, customOnly && styles.chipActive]}
        >
          <Text style={[styles.chipText, customOnly && styles.chipTextActive]}>Personalized</Text>
        </Pressable>
        <Pressable
          onPress={() => setBestOnly(!bestOnly)}
          style={[styles.chip, bestOnly && styles.chipActive]}
        >
          <Text style={[styles.chipText, bestOnly && styles.chipTextActive]}>Best Sellers</Text>
        </Pressable>
        <Pressable
          onPress={() => setSort(sort === "rating" ? "featured" : "rating")}
          style={[styles.chip, sort === "rating" && styles.chipActive]}
        >
          <Text style={[styles.chipText, sort === "rating" && styles.chipTextActive]}>
            Top Rated
          </Text>
        </Pressable>
        {(category || customOnly || bestOnly || sort !== "featured") && (
          <Pressable
            onPress={() => {
              setCategory("");
              setCustomOnly(false);
              setBestOnly(false);
              setSort("featured");
            }}
            style={styles.chip}
          >
            <Text style={styles.chipText}>Reset</Text>
          </Pressable>
        )}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={COLORS.berryDeep} style={{ marginTop: 32 }} />
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No matching handmade gifts found.</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {products.map((p) => (
            <View key={p.id} style={styles.cell}>
              <ProductTile product={p} />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 16, gap: 14, paddingBottom: 30 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 13.5, color: COLORS.ink },
  chips: { gap: 8 },
  chip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: COLORS.berryDeep, borderColor: COLORS.berryDeep },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.inkSecondary },
  chipTextActive: { color: COLORS.white },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  cell: { width: "48%" },
  empty: { padding: 36, alignItems: "center" },
  emptyText: { fontSize: 14, color: COLORS.inkSecondary },
});
