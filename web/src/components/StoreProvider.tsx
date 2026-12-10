"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  CartCustomization,
  CartItem,
  Category,
  Product,
  StoreSettings,
  User,
} from "@/lib/types";
import { effectivePrice, getMinDeliveryDate } from "@/lib/format";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  user: User | null;
  authLoaded: boolean;
  categories: Category[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlist: Product[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (
    product: Product,
    quantity?: number,
    customization?: Partial<CartCustomization>,
    openDrawer?: boolean
  ) => Promise<void>;
  updateCartQuantity: (itemId: string | number, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string | number) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
  showToast: (text: string, type?: ToastMessage["type"]) => void;
  cartCount: number;
  cartSubtotal: number;
}

const DEFAULT_SETTINGS: StoreSettings = {
  cod_enabled: true,
  free_shipping_threshold: 1499,
  shipping_charge_inr: 79,
  instagram_handle: "@shra_art_1610",
  support_phone: "+91 8830218613",
  support_email: "hello@shraart.in",
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "shra_art_guest_cart_v1";
const WISHLIST_KEY = "shra_art_guest_wishlist_v1";

export function StoreProvider({
  children,
  initialCategories = [],
  initialSettings = DEFAULT_SETTINGS,
}: {
  children: React.ReactNode;
  initialCategories?: Category[];
  initialSettings?: StoreSettings;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [settings] = useState<StoreSettings>(initialSettings);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: ToastMessage["type"] = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const loadGuestData = useCallback(() => {
    try {
      const cRaw = localStorage.getItem(CART_KEY);
      if (cRaw) setCart(JSON.parse(cRaw) as CartItem[]);
      const wRaw = localStorage.getItem(WISHLIST_KEY);
      if (wRaw) setWishlist(JSON.parse(wRaw) as Product[]);
    } catch {
      // ignore storage errors
    }
  }, []);

  const syncAfterAuth = useCallback(async (loggedUser: User) => {
    // Merge any guest cart or wishlist items cleanly into SQLite
    try {
      const guestCartRaw = localStorage.getItem(CART_KEY);
      if (guestCartRaw) {
        const guestItems = JSON.parse(guestCartRaw) as CartItem[];
        for (const item of guestItems) {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              product_id: item.product_id,
              quantity: item.quantity,
              selected_size: item.selected_size,
              selected_color: item.selected_color,
              occasion: item.occasion,
              custom_text: item.custom_text,
              custom_message: item.custom_message,
              custom_photo_url: item.custom_photo_url,
              delivery_date: item.delivery_date,
            }),
          });
        }
        localStorage.removeItem(CART_KEY);
      }

      const guestWishRaw = localStorage.getItem(WISHLIST_KEY);
      if (guestWishRaw) {
        const guestWish = JSON.parse(guestWishRaw) as Product[];
        for (const p of guestWish) {
          await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: p.id, action: "add" }),
          });
        }
        localStorage.removeItem(WISHLIST_KEY);
      }

      const [cartRes, wishRes] = await Promise.all([fetch("/api/cart"), fetch("/api/wishlist")]);
      if (cartRes.ok) {
        const cData = (await cartRes.json()) as { items: CartItem[] };
        setCart(cData.items || []);
      }
      if (wishRes.ok) {
        const wData = (await wishRes.json()) as { items: Product[] };
        setWishlist(wData.items || []);
      }
    } catch {
      // keep existing state on network blip
    }
    return loggedUser;
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: User | null };
        setUser(data.user);
        setAuthLoaded(true);
        if (data.user) {
          await syncAfterAuth(data.user);
        } else {
          loadGuestData();
        }
        return data.user;
      }
    } catch {
      loadGuestData();
    }
    setAuthLoaded(true);
    return null;
  }, [loadGuestData, syncAfterAuth]);

  useEffect(() => {
    refreshUser();
    if (initialCategories.length === 0) {
      fetch("/api/categories")
        .then((r) => r.json())
        .then((d: { categories?: Category[] }) => {
          if (d.categories) setCategories(d.categories);
        })
        .catch(() => undefined);
    }
  }, [initialCategories.length, refreshUser]);

  const persistGuestCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistGuestWishlist = (next: Product[]) => {
    setWishlist(next);
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addToCart = useCallback(
    async (
      product: Product,
      quantity = 1,
      customization: Partial<CartCustomization> = {},
      openDrawer = true
    ) => {
      if (product.stock <= 0) {
        showToast("Sorry, this handmade gift is currently out of stock.", "error");
        return;
      }

      const payload: CartCustomization = {
        selected_size: customization.selected_size || product.sizes[0] || "Standard",
        selected_color: customization.selected_color || product.colors[0] || "Blush Pink",
        occasion: customization.occasion || product.occasions[0] || "Birthday",
        custom_text: customization.custom_text || "",
        custom_message: customization.custom_message || "",
        custom_photo_url: customization.custom_photo_url || "",
        delivery_date: customization.delivery_date || getMinDeliveryDate(product.prep_days),
      };

      if (user) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: product.id, quantity, ...payload }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items || []);
        }
      } else {
        const idx = cart.findIndex(
          (c) =>
            c.product_id === product.id &&
            c.selected_size === payload.selected_size &&
            c.selected_color === payload.selected_color &&
            c.occasion === payload.occasion &&
            c.custom_text === payload.custom_text &&
            c.custom_message === payload.custom_message &&
            c.custom_photo_url === payload.custom_photo_url &&
            c.delivery_date === payload.delivery_date
        );
        if (idx >= 0) {
          const updated = [...cart];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(product.stock, updated[idx].quantity + quantity),
          };
          persistGuestCart(updated);
        } else {
          const newItem: CartItem = {
            id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            product_id: product.id,
            quantity: Math.min(product.stock, quantity),
            ...payload,
            product,
          };
          persistGuestCart([newItem, ...cart]);
        }
      }

      showToast(`Added "${product.name}" to your gift bag!`);
      if (openDrawer) setCartOpen(true);
    },
    [cart, showToast, user]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string | number, quantity: number) => {
      if (user) {
        const res = await fetch(`/api/cart/${itemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items || []);
        }
      } else {
        const next =
          quantity <= 0
            ? cart.filter((i) => i.id !== itemId)
            : cart.map((i) => (i.id === itemId ? { ...i, quantity: Math.min(i.product.stock || 99, quantity) } : i));
        persistGuestCart(next);
      }
    },
    [cart, user]
  );

  const removeCartItem = useCallback(
    async (itemId: string | number) => {
      if (user) {
        const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItem[] };
          setCart(data.items || []);
        }
      } else {
        persistGuestCart(cart.filter((i) => i.id !== itemId));
      }
      showToast("Removed item from gift bag", "info");
    },
    [cart, showToast, user]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch("/api/cart", { method: "DELETE" });
    }
    try {
      localStorage.removeItem(CART_KEY);
    } catch {
      // ignore
    }
    setCart([]);
  }, [user]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlist.some((p) => p.id === product.id);
      if (user) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, action: "toggle" }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: Product[] };
          setWishlist(data.items || []);
        }
      } else {
        const next = exists
          ? wishlist.filter((p) => p.id !== product.id)
          : [product, ...wishlist];
        persistGuestWishlist(next);
      }
      showToast(
        exists ? `Removed from wishlist` : `Saved "${product.name}" to your wishlist`,
        exists ? "info" : "success"
      );
    },
    [showToast, user, wishlist]
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCart([]);
    setWishlist([]);
    loadGuestData();
    showToast("Signed out safely", "info");
  }, [loadGuestData, showToast]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + effectivePrice(item.product.price_inr, item.product.discount_price_inr) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoaded,
        categories,
        settings,
        cart,
        wishlist,
        isCartOpen,
        setCartOpen,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
        toggleWishlist,
        isWishlisted,
        refreshUser,
        logout,
        showToast,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}

      {/* Floating Toasts */}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm font-medium shadow-glow border backdrop-blur-md animate-fadeInUp ${
              toast.type === "error"
                ? "bg-red-50/95 border-red-200 text-red-800"
                : toast.type === "info"
                  ? "bg-lavender-100/95 border-lavender-200 text-ink"
                  : "bg-white/95 border-blush-200 text-blush-600"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
