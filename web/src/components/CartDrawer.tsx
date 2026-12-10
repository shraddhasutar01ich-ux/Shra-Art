"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from "lucide-react";
import { OWNER_PHONE } from "@/lib/navigation-domains";
import { useStore } from "./StoreProvider";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeCartItem,
    cartCount,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-cream-50 h-full shadow-glow flex flex-col border-l border-blush-200 animate-fadeInUp">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-blush-200/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-blush-600" />
            <h2 className="font-display text-2xl font-bold text-ink">Your Gift Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-blush-100 text-ink"
            aria-label="Close gift bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio inquiry banner */}
        <div className="px-6 py-2.5 bg-lavender-100/80 text-xs font-medium text-ink-secondary border-b border-lavender-200">
          <span className="text-blush-600 font-semibold inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Made with Love • Call / WhatsApp {OWNER_PHONE} for custom details
          </span>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-blush-100 flex items-center justify-center text-blush-600">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-display text-2xl font-bold text-ink">Your gift bag is empty</p>
              <p className="text-sm text-ink-secondary">
                Explore handmade bouquets, LED frames &amp; custom keepsake hampers.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="btn-berry inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Explore Gifts
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              return (
                <div
                  key={String(item.id)}
                  className="bg-white rounded-2xl p-3.5 border border-blush-200/70 flex gap-3.5 shadow-card"
                >
                  <img
                    src={item.product.images[0] || "/images/products/cat-bouquet.jpg"}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-blush-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="font-semibold text-sm text-ink line-clamp-1 hover:text-blush-600"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        className="text-ink-muted hover:text-red-500 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-ink-muted mt-0.5">
                      {item.selected_size} • {item.selected_color}
                    </p>
                    {item.custom_text && (
                      <p className="text-[11px] text-blush-600 mt-0.5 truncate">
                        Custom: &ldquo;{item.custom_text}&rdquo;
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-full border border-blush-200 bg-cream-50">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 hover:text-blush-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 hover:text-blush-600"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-semibold text-[11px] text-blush-600 bg-blush-50 border border-blush-200 rounded-full px-2.5 py-0.5">
                        Custom Quote
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-blush-200/70 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-secondary">Selected Items</span>
              <span className="text-base font-bold text-ink">
                {cartCount} {cartCount === 1 ? "Gift" : "Gifts"}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">
              Personalized details &amp; estimate confirmed directly by Shraddha Sutar ({OWNER_PHONE}).
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="btn-blush rounded-full py-3 text-center text-sm font-semibold"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="btn-berry rounded-full py-3 text-center text-sm font-semibold"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
