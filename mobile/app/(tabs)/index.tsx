import React, { useState } from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { MOBILE_DOMAINS, OWNER_PHONE, WHATSAPP_URL, type MobileDomain } from "../../lib/domains";

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDomain, setActiveDomain] = useState<MobileDomain | null>(null);

  const handleSearchSubmit = () => {
    const trimmed = searchQuery.trim();
    router.push(trimmed ? { pathname: "/shop", params: { search: trimmed } } : "/shop");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Row 1: Flipkart-style Header (Logo + Contact 8830218613 + Notifications) */}
      <View style={styles.topRow}>
        <Image source={require("../../assets/shra-art-logo.png")} style={styles.topLogo} />
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={COLORS.berryDeep} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            placeholder="Search Bouquets, Hampers, Cards..."
            placeholderTextColor={COLORS.inkMuted}
            style={styles.searchInput}
          />
        </View>
        <Pressable
          onPress={() => Linking.openURL(`tel:${OWNER_PHONE}`)}
          style={styles.phoneBadge}
        >
          <Ionicons name="call" size={13} color={COLORS.berryDeep} />
          <Text style={styles.phoneBadgeText}>{OWNER_PHONE}</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/notifications")} style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={19} color={COLORS.berryDeep} />
        </Pressable>
      </View>

      {/* Row 2: 7-Domain Horizontal Icon Taskbar with Sub-Item Dropdown Panel */}
      <View style={styles.taskbarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.taskbarScroll}
        >
          {MOBILE_DOMAINS.map((domain) => {
            const selected = activeDomain?.slug === domain.slug;
            return (
              <Pressable
                key={domain.slug}
                onPress={() =>
                  setActiveDomain((curr) => (curr?.slug === domain.slug ? null : domain))
                }
                style={[styles.domainTab, selected && styles.domainTabActive]}
              >
                <View style={[styles.domainIconBox, selected && styles.domainIconBoxActive]}>
                  <Ionicons
                    name={domain.icon}
                    size={18}
                    color={selected ? COLORS.white : COLORS.berryDeep}
                  />
                </View>
                <Text numberOfLines={1} style={[styles.domainName, selected && styles.domainNameActive]}>
                  {domain.num}. {domain.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Expandable Domain Sub-Items List */}
      {activeDomain && (
        <View style={styles.dropdownPanel}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>
              {activeDomain.num}. {activeDomain.name}
            </Text>
            <Pressable
              onPress={() => {
                const slug = activeDomain.slug;
                setActiveDomain(null);
                router.push({ pathname: "/shop", params: { category: slug } });
              }}
            >
              <Text style={styles.viewAllLink}>View All →</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 220 }}>
            {activeDomain.items.map((sub) => (
              <Pressable
                key={sub.slug}
                onPress={() => {
                  const catSlug = activeDomain.slug;
                  setActiveDomain(null);
                  router.push({
                    pathname: "/shop",
                    params: { category: catSlug, subcategory: sub.slug },
                  });
                }}
                style={styles.subItemRow}
              >
                <Text style={styles.subLetter}>{sub.letter}.</Text>
                <Text style={styles.subLabel}>{sub.label}</Text>
                <Ionicons name="chevron-forward" size={14} color={COLORS.inkMuted} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Clean Welcome Page Only */}
      <ScrollView contentContainerStyle={styles.centerWrap}>
        <View style={styles.welcomeCard}>
          <Image
            source={require("../../assets/shra-art-logo.png")}
            style={styles.centerLogo}
          />
          <Text style={styles.welcomeEyebrow}>WELCOME</Text>
          <View style={styles.highlightPill}>
            <Text style={styles.brandTitle}>Shra Art</Text>
          </View>
          <Text style={styles.managedBy}>
            Managed by <Text style={styles.ownerName}>Shraddha Sutar</Text>
          </Text>
          <Text style={styles.tagline}>
            &ldquo;Made with Love, Gifted with Emotions&rdquo;
          </Text>
          <Text style={styles.helperText}>
            Tap any of the 7 domains above to explore handcrafted collections. Call or WhatsApp{" "}
            {OWNER_PHONE} for custom orders.
          </Text>

          <View style={styles.contactActions}>
            <Pressable
              onPress={() => Linking.openURL(`tel:${OWNER_PHONE}`)}
              style={styles.callPill}
            >
              <Ionicons name="call" size={14} color={COLORS.berryDeep} />
              <Text style={styles.callPillText}>Call {OWNER_PHONE}</Text>
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL(WHATSAPP_URL)}
              style={styles.waPill}
            >
              <Ionicons name="logo-whatsapp" size={14} color="#047857" />
              <Text style={styles.waPillText}>WhatsApp</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.creamBg },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.blush100,
  },
  topLogo: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: COLORS.blush200 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.creamBg,
    borderWidth: 1.5,
    borderColor: COLORS.blush200,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  searchInput: { flex: 1, fontSize: 12.5, color: COLORS.ink, padding: 0 },
  phoneBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.blush50,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  phoneBadgeText: { fontSize: 10.5, fontWeight: "700", color: COLORS.berryDeep },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.blush50,
    alignItems: "center",
    justifyContent: "center",
  },
  taskbarWrap: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.blush200,
  },
  taskbarScroll: { paddingHorizontal: 10, paddingVertical: 8, gap: 6 },
  domainTab: {
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    minWidth: 78,
  },
  domainTabActive: { backgroundColor: COLORS.blush50 },
  domainIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  domainIconBoxActive: { backgroundColor: COLORS.berryDeep, borderColor: COLORS.berryDeep },
  domainName: { fontSize: 11, fontWeight: "700", color: COLORS.ink },
  domainNameActive: { color: COLORS.berryDeep },
  dropdownPanel: {
    marginHorizontal: 12,
    marginTop: 6,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    padding: 12,
    elevation: 6,
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.blush100,
    marginBottom: 4,
  },
  dropdownTitle: { fontSize: 14, fontWeight: "800", color: COLORS.ink },
  viewAllLink: { fontSize: 12, fontWeight: "700", color: COLORS.berryDeep },
  subItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 6,
  },
  subLetter: { fontSize: 12, fontWeight: "800", color: COLORS.berryDeep, width: 22 },
  subLabel: { flex: 1, fontSize: 13, fontWeight: "600", color: COLORS.ink },
  centerWrap: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  welcomeCard: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: "center",
    gap: 11,
  },
  centerLogo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    borderColor: COLORS.roseGold,
  },
  welcomeEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    color: COLORS.roseGold,
    marginTop: 4,
  },
  highlightPill: {
    backgroundColor: COLORS.blush100,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 22,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  brandTitle: { fontSize: 36, fontWeight: "800", color: COLORS.berryDeep },
  managedBy: { fontSize: 12, color: COLORS.inkSecondary, fontWeight: "500" },
  ownerName: { fontWeight: "700", color: COLORS.ink },
  tagline: {
    fontSize: 15.5,
    fontStyle: "italic",
    fontWeight: "700",
    color: COLORS.berryDeep,
    textAlign: "center",
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.inkMuted,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 290,
  },
  contactActions: { flexDirection: "row", gap: 10, marginTop: 6 },
  callPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.blush50,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  callPillText: { fontSize: 12, fontWeight: "700", color: COLORS.berryDeep },
  waPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  waPillText: { fontSize: 12, fontWeight: "700", color: "#047857" },
});
