import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../lib/theme";
import { OWNER_PHONE, WHATSAPP_URL } from "../../lib/domains";
import { API_BASE_URL, apiRequest, resolveMediaUrl } from "../../lib/api";
import type { MobileProduct } from "../../lib/types";
import { useMobileStore } from "../../lib/MobileStoreContext";

export default function MobileProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useMobileStore();

  const [product, setProduct] = useState<MobileProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState("Standard");
  const [color, setColor] = useState("Blush Pink");
  const [occasion, setOccasion] = useState("Birthday");
  const [customText, setCustomText] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    apiRequest<{ product: MobileProduct }>(`/api/products/${slug}`)
      .then((d) => {
        setProduct(d.product);
        setSize(d.product.sizes[0] || "Standard");
        setColor(d.product.colors[0] || "Blush Pink");
        setOccasion(d.product.occasions[0] || "Birthday");
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [slug]);

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Needed", "Allow photo library access to customize your gift.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("folder", "customers");
      formData.append("file", {
        uri: asset.uri,
        name: asset.fileName || `gift-${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
      } as unknown as Blob);

      const uploadRes = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });
      const uploadJson = (await uploadRes.json()) as { url?: string; error?: string };
      if (!uploadRes.ok || !uploadJson.url) {
        Alert.alert("Upload Error", uploadJson.error || "Could not upload image");
      } else {
        setCustomPhotoUrl(uploadJson.url);
      }
    } catch {
      Alert.alert("Network Error", "Could not connect to server to upload photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return <ActivityIndicator color={COLORS.berryDeep} style={{ marginTop: 60 }} />;
  }
  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Gift not found.</Text>
      </View>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const waUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hi Shra Art! I would like to enquire about "${product.name}" (Variant: ${size}, Theme: ${color}, Occasion: ${occasion}${
      customText ? `, Text: "${customText}"` : ""
    }).`
  )}`;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Image
        source={{ uri: resolveMediaUrl(product.images[imgIdx] || product.images[0]) }}
        style={styles.heroImg}
      />

      {product.images.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {product.images.map((img, i) => (
            <Pressable key={`${img}-${i}`} onPress={() => setImgIdx(i)}>
              <Image
                source={{ uri: resolveMediaUrl(img) }}
                style={[styles.thumb, imgIdx === i && styles.thumbActive]}
              />
            </Pressable>
          ))}
        </ScrollView>
      )}

      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.subcat}>{product.subcategory_name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={COLORS.roseGold} />
            <Text style={styles.ratingText}>
              {product.rating_avg.toFixed(1)} ({product.rating_count})
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{product.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>Custom Quote • Call / WhatsApp {OWNER_PHONE}</Text>
        </View>
        <Text style={styles.desc}>{product.description}</Text>

        {/* Size */}
        <Text style={styles.label}>Size / Option</Text>
        <View style={styles.wrap}>
          {product.sizes.map((s) => (
            <Pressable
              key={s}
              onPress={() => setSize(s)}
              style={[styles.chip, size === s && styles.chipActive]}
            >
              <Text style={[styles.chipText, size === s && styles.chipTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </View>

        {/* Color */}
        <Text style={styles.label}>Pastel Color Theme</Text>
        <View style={styles.wrap}>
          {product.colors.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[styles.chip, color === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, color === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        {/* Occasion */}
        <Text style={styles.label}>Select Occasion</Text>
        <View style={styles.wrap}>
          {product.occasions.map((o) => (
            <Pressable
              key={o}
              onPress={() => setOccasion(o)}
              style={[styles.chip, occasion === o && styles.chipActive]}
            >
              <Text style={[styles.chipText, occasion === o && styles.chipTextActive]}>{o}</Text>
            </Pressable>
          ))}
        </View>

        {/* Custom Text */}
        {product.is_customizable && (
          <>
            <Text style={styles.label}>{product.custom_prompt_label}</Text>
            <TextInput
              value={customText}
              onChangeText={setCustomText}
              placeholder="Names, special date, or quote..."
              style={styles.input}
            />
          </>
        )}

        {/* Photo Upload */}
        {product.allow_photo_upload && (
          <View style={styles.uploadBox}>
            <View style={{ flex: 1 }}>
              <Text style={styles.uploadTitle}>Attach Custom Photo</Text>
              <Text style={styles.uploadSub}>
                {customPhotoUrl ? "Photo attached to your order!" : "Choose from gallery"}
              </Text>
            </View>
            <Pressable onPress={handlePickPhoto} style={styles.uploadBtn}>
              <Text style={styles.uploadBtnText}>
                {uploadingPhoto ? "Uploading..." : customPhotoUrl ? "Change" : "Upload Photo"}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Personalized Message */}
        <Text style={styles.label}>Personalized Gift Message</Text>
        <TextInput
          value={customMessage}
          onChangeText={setCustomMessage}
          multiline
          placeholder="Write a warm note for the card..."
          style={[styles.input, { minHeight: 68 }]}
        />

        {/* Delivery Date & Quantity */}
        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Delivery Date (YYYY-MM-DD)</Text>
            <TextInput
              value={deliveryDate}
              onChangeText={setDeliveryDate}
              style={styles.input}
            />
          </View>
          <View>
            <Text style={styles.label}>Qty</Text>
            <View style={styles.qtyBox}>
              <Pressable onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.qBtn}>
                <Ionicons name="remove" size={16} color={COLORS.ink} />
              </Pressable>
              <Text style={styles.qVal}>{quantity}</Text>
              <Pressable
                onPress={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                style={styles.qBtn}
              >
                <Ionicons name="add" size={16} color={COLORS.ink} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={() => toggleWishlist(product)}
            style={[styles.wishBtn, wishlisted && styles.wishBtnActive]}
          >
            <Ionicons
              name={wishlisted ? "heart" : "heart-outline"}
              size={22}
              color={wishlisted ? COLORS.white : COLORS.berryDeep}
            />
          </Pressable>
          <Pressable
            onPress={() =>
              addToCart(product, quantity, {
                selected_size: size,
                selected_color: color,
                occasion,
                custom_text: customText,
                custom_message: customMessage,
                custom_photo_url: customPhotoUrl,
                delivery_date: deliveryDate,
              })
            }
            style={styles.cartBtn}
          >
            <Text style={styles.cartBtnText}>Add to Cart</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              await addToCart(product, quantity, {
                selected_size: size,
                selected_color: color,
                occasion,
                custom_text: customText,
                custom_message: customMessage,
                custom_photo_url: customPhotoUrl,
                delivery_date: deliveryDate,
              });
              router.push("/checkout");
            }}
            style={styles.buyBtn}
          >
            <Text style={styles.buyBtnText}>Request Order</Text>
          </Pressable>
        </View>
        <View style={styles.actions}>
          <Pressable
            onPress={() => Linking.openURL(`tel:${OWNER_PHONE}`)}
            style={styles.cartBtn}
          >
            <Text style={styles.cartBtnText}>Call {OWNER_PHONE}</Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL(waUrl)}
            style={[styles.buyBtn, { backgroundColor: "#047857" }]}
          >
            <Text style={styles.buyBtnText}>WhatsApp Inquiry</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { paddingBottom: 34 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroImg: { width: "100%", height: 340, backgroundColor: COLORS.creamSoft },
  thumbs: { gap: 10, padding: 12 },
  thumb: { width: 64, height: 64, borderRadius: 14, opacity: 0.7 },
  thumbActive: { opacity: 1, borderWidth: 2, borderColor: COLORS.berryDeep },
  card: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  subcat: { fontSize: 11.5, fontWeight: "700", color: COLORS.berryDeep },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 12, fontWeight: "700", color: COLORS.inkSecondary },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.ink },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  price: { fontSize: 24, fontWeight: "800", color: COLORS.berryDeep },
  strike: { fontSize: 14, color: COLORS.inkMuted, textDecorationLine: "line-through" },
  desc: { fontSize: 13.5, color: COLORS.inkSecondary, lineHeight: 20 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.ink, marginTop: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.blush200,
    backgroundColor: COLORS.creamBg,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: COLORS.berryDeep, borderColor: COLORS.berryDeep },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.inkSecondary },
  chipTextActive: { color: COLORS.white },
  input: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
  },
  uploadBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.lavender100,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.lavender200,
  },
  uploadTitle: { fontSize: 13, fontWeight: "700", color: COLORS.ink },
  uploadSub: { fontSize: 11.5, color: COLORS.inkSecondary },
  uploadBtn: {
    backgroundColor: COLORS.berryDeep,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
  },
  uploadBtnText: { color: COLORS.white, fontSize: 12, fontWeight: "700" },
  row2: { flexDirection: "row", gap: 12, alignItems: "flex-end" },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.creamBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    height: 44,
  },
  qBtn: { paddingHorizontal: 12 },
  qVal: { fontSize: 14, fontWeight: "800", color: COLORS.ink },
  actions: { flexDirection: "row", gap: 10, marginTop: 10 },
  wishBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    backgroundColor: COLORS.blush50,
    alignItems: "center",
    justifyContent: "center",
  },
  wishBtnActive: { backgroundColor: COLORS.berryDeep, borderColor: COLORS.berryDeep },
  cartBtn: {
    flex: 1,
    backgroundColor: COLORS.blush100,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    alignItems: "center",
    justifyContent: "center",
    height: 48,
  },
  cartBtnText: { color: COLORS.berryDeep, fontWeight: "800", fontSize: 13.5 },
  buyBtn: {
    flex: 1,
    backgroundColor: COLORS.berryDeep,
    borderRadius: 99,
    alignItems: "center",
    justifyContent: "center",
    height: 48,
  },
  buyBtnText: { color: COLORS.white, fontWeight: "800", fontSize: 13.5 },
});
