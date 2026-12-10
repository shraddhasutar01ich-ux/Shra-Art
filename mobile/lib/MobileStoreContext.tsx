import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, setStoredToken } from "./api";
import { effectivePrice } from "./theme";
import { registerForPushNotificationsAsync, sendLocalGiftNotification } from "./notifications";
import type {
  MobileBanner,
  MobileCartItem,
  MobileCategory,
  MobileProduct,
  MobileReview,
  MobileStoreSettings,
  MobileUser,
} from "./types";

interface MobileContextValue {
  user: MobileUser | null;
  categories: MobileCategory[];
  banners: MobileBanner[];
  bestSellers: MobileProduct[];
  newArrivals: MobileProduct[];
  reviews: MobileReview[];
  settings: MobileStoreSettings;
  cart: MobileCartItem[];
  wishlist: MobileProduct[];
  loadingHome: boolean;
  refreshStorefront: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  addToCart: (
    product: MobileProduct,
    quantity?: number,
    custom?: Partial<Omit<MobileCartItem, "id" | "product_id" | "quantity" | "product">>
  ) => Promise<void>;
  updateCartQty: (id: string | number, qty: number) => Promise<void>;
  removeCartItem: (id: string | number) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: MobileProduct) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => Promise<void>;
  cartCount: number;
  cartSubtotal: number;
}

const MobileContext = createContext<MobileContextValue | null>(null);
const GUEST_CART_KEY = "shra_mobile_cart_v1";
const GUEST_WISH_KEY = "shra_mobile_wish_v1";

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [categories, setCategories] = useState<MobileCategory[]>([]);
  const [banners, setBanners] = useState<MobileBanner[]>([]);
  const [bestSellers, setBestSellers] = useState<MobileProduct[]>([]);
  const [newArrivals, setNewArrivals] = useState<MobileProduct[]>([]);
  const [reviews, setReviews] = useState<MobileReview[]>([]);
  const [settings, setSettings] = useState<MobileStoreSettings>({
    cod_enabled: true,
    free_shipping_threshold: 1499,
    shipping_charge_inr: 79,
  });
  const [cart, setCart] = useState<MobileCartItem[]>([]);
  const [wishlist, setWishlist] = useState<MobileProduct[]>([]);
  const [loadingHome, setLoadingHome] = useState(true);

  const loadGuestStorage = useCallback(async () => {
    try {
      const c = await AsyncStorage.getItem(GUEST_CART_KEY);
      if (c) setCart(JSON.parse(c) as MobileCartItem[]);
      const w = await AsyncStorage.getItem(GUEST_WISH_KEY);
      if (w) setWishlist(JSON.parse(w) as MobileProduct[]);
    } catch {
      // ignore
    }
  }, []);

  const refreshStorefront = useCallback(async () => {
    setLoadingHome(true);
    try {
      const data = await apiRequest<{
        banners: MobileBanner[];
        categories: MobileCategory[];
        bestSellers: MobileProduct[];
        newArrivals: MobileProduct[];
        reviews: MobileReview[];
        settings: MobileStoreSettings;
      }>("/api/storefront");
      setBanners(data.banners || []);
      setCategories(data.categories || []);
      setBestSellers(data.bestSellers || []);
      setNewArrivals(data.newArrivals || []);
      setReviews(data.reviews || []);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Offline / local server not started yet
    } finally {
      setLoadingHome(false);
    }
  }, []);

  const syncUserLists = useCallback(async () => {
    try {
      const [cData, wData] = await Promise.all([
        apiRequest<{ items: MobileCartItem[] }>("/api/cart"),
        apiRequest<{ items: MobileProduct[] }>("/api/wishlist"),
      ]);
      setCart(cData.items || []);
      setWishlist(wData.items || []);
    } catch {
      // ignore
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: MobileUser | null }>("/api/auth/me");
      setUser(data.user);
      if (data.user) {
        await syncUserLists();
      } else {
        await loadGuestStorage();
      }
    } catch {
      await loadGuestStorage();
    }
  }, [loadGuestStorage, syncUserLists]);

  useEffect(() => {
    refreshStorefront();
    refreshAuth();
    registerForPushNotificationsAsync();
  }, [refreshAuth, refreshStorefront]);

  const saveGuestCart = async (next: MobileCartItem[]) => {
    setCart(next);
    await AsyncStorage.setItem(GUEST_CART_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const saveGuestWish = async (next: MobileProduct[]) => {
    setWishlist(next);
    await AsyncStorage.setItem(GUEST_WISH_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const addToCart = async (
    product: MobileProduct,
    quantity = 1,
    custom: Partial<Omit<MobileCartItem, "id" | "product_id" | "quantity" | "product">> = {}
  ) => {
    const payload = {
      product_id: product.id,
      quantity,
      selected_size: custom.selected_size || product.sizes[0] || "Standard",
      selected_color: custom.selected_color || product.colors[0] || "Blush Pink",
      occasion: custom.occasion || product.occasions[0] || "Birthday",
      custom_text: custom.custom_text || "",
      custom_message: custom.custom_message || "",
      custom_photo_url: custom.custom_photo_url || "",
      delivery_date: custom.delivery_date || "",
    };

    if (user) {
      const data = await apiRequest<{ items: MobileCartItem[] }>("/api/cart", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setCart(data.items || []);
    } else {
      const item: MobileCartItem = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        ...payload,
        product,
      };
      await saveGuestCart([item, ...cart]);
    }
    Alert.alert("Added to Gift Bag", `"${product.name}" is ready in your Shra Art cart.`);
  };

  const updateCartQty = async (id: string | number, qty: number) => {
    if (user) {
      const data = await apiRequest<{ items: MobileCartItem[] }>(`/api/cart/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: qty }),
      });
      setCart(data.items || []);
    } else {
      const next =
        qty <= 0
          ? cart.filter((i) => i.id !== id)
          : cart.map((i) => (i.id === id ? { ...i, quantity: qty } : i));
      await saveGuestCart(next);
    }
  };

  const removeCartItem = async (id: string | number) => {
    if (user) {
      const data = await apiRequest<{ items: MobileCartItem[] }>(`/api/cart/${id}`, {
        method: "DELETE",
      });
      setCart(data.items || []);
    } else {
      await saveGuestCart(cart.filter((i) => i.id !== id));
    }
  };

  const clearCart = async () => {
    if (user) {
      await apiRequest("/api/cart", { method: "DELETE" }).catch(() => undefined);
    }
    await AsyncStorage.removeItem(GUEST_CART_KEY).catch(() => undefined);
    setCart([]);
  };

  const toggleWishlist = async (product: MobileProduct) => {
    const exists = wishlist.some((p) => p.id === product.id);
    if (user) {
      const data = await apiRequest<{ items: MobileProduct[] }>("/api/wishlist", {
        method: "POST",
        body: JSON.stringify({ productId: product.id, action: "toggle" }),
      });
      setWishlist(data.items || []);
    } else {
      const next = exists
        ? wishlist.filter((p) => p.id !== product.id)
        : [product, ...wishlist];
      await saveGuestWish(next);
    }
  };

  const isWishlisted = (productId: number) => wishlist.some((p) => p.id === productId);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ user: MobileUser; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    await setStoredToken(data.token);
    setUser(data.user);
    await syncUserLists();
    await registerForPushNotificationsAsync();
  };

  const signup = async (name: string, email: string, phone: string, password: string) => {
    const data = await apiRequest<{ user: MobileUser; token: string }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, phone, password }),
    });
    await setStoredToken(data.token);
    setUser(data.user);
    await syncUserLists();
    await sendLocalGiftNotification(
      "Welcome to Shra Art!",
      "Use WELCOME15 at checkout for 15% off your first handmade gift."
    );
  };

  const googleLogin = async () => {
    const data = await apiRequest<{ user: MobileUser; token: string }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        email: "priya.google@shraart.in",
        name: "Priya Google",
        googleId: "google-mobile-demo",
      }),
    });
    await setStoredToken(data.token);
    setUser(data.user);
    await syncUserLists();
  };

  const logout = async () => {
    await setStoredToken(null);
    setUser(null);
    await loadGuestStorage();
  };

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, i) => acc + effectivePrice(i.product.price_inr, i.product.discount_price_inr) * i.quantity,
    0
  );

  return (
    <MobileContext.Provider
      value={{
        user,
        categories,
        banners,
        bestSellers,
        newArrivals,
        reviews,
        settings,
        cart,
        wishlist,
        loadingHome,
        refreshStorefront,
        refreshAuth,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        toggleWishlist,
        isWishlisted,
        login,
        signup,
        googleLogin,
        logout,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </MobileContext.Provider>
  );
}

export function useMobileStore() {
  const ctx = useContext(MobileContext);
  if (!ctx) throw new Error("useMobileStore must be inside MobileStoreProvider");
  return ctx;
}
