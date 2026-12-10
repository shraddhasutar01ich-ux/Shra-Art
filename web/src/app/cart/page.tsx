"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, Phone, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";
import { useStore } from "@/components/StoreProvider";

export default function CartPage() {
  const { cart, cartCount, updateCartQuantity, removeCartItem } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-4xl font-bold text-ink mb-8">Shopping Bag</h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-[32px] p-14 text-center border border-blush-200/70 shadow-card space-y-4">
          <ShoppingBag className="w-12 h-12 text-blush-500 mx-auto" />
          <h2 className="font-display text-3xl font-bold text-ink">Your gift bag is empty</h2>
          <p className="text-sm text-ink-secondary">
            Discover customized keepsakes, bouquets, frames &amp; birthday cards.
          </p>
          <Link href="/shop" className="btn-berry inline-block rounded-full px-8 py-3 text-sm font-semibold">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              return (
                <div
                  key={String(item.id)}
                  className="bg-white rounded-3xl p-5 border border-blush-200/70 shadow-card flex flex-col sm:flex-row gap-5"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-28 h-28 rounded-2xl object-cover shrink-0 border border-blush-100"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="font-display text-xl font-bold text-ink hover:text-blush-600"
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
                    <p className="text-xs text-ink-secondary">
                      Size: <strong>{item.selected_size}</strong> • Shade:{" "}
                      <strong>{item.selected_color}</strong> • Occasion:{" "}
                      <strong>{item.occasion}</strong>
                    </p>
                    {item.custom_text && (
                      <p className="text-xs text-blush-600">Custom Text: {item.custom_text}</p>
                    )}
                    {item.custom_message && (
                      <p className="text-xs text-ink-muted">Note: &ldquo;{item.custom_message}&rdquo;</p>
                    )}
                    {item.delivery_date && (
                      <p className="text-xs text-ink-muted">Preferred Delivery: {item.delivery_date}</p>
                    )}
                    {item.custom_photo_url && (
                      <div className="flex items-center gap-2 pt-1">
                        <img
                          src={item.custom_photo_url}
                          alt="Custom upload"
                          className="w-8 h-8 rounded object-cover border border-blush-200"
                        />
                        <span className="text-[11px] text-blush-600 font-semibold">
                          Custom photo attached
                        </span>
                      </div>
                    )}

                    <div className="pt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-blush-200 bg-cream-50">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="p-2 hover:text-blush-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="p-2 hover:text-blush-600"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="inline-block text-xs font-semibold text-blush-700 bg-blush-50 border border-blush-200 rounded-full px-3 py-1">
                          Custom Quote
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-6 border border-blush-200/80 shadow-soft space-y-5 sticky top-28">
              <h2 className="font-display text-2xl font-bold text-ink">Gift Bag Summary</h2>

              <div className="space-y-2.5 text-sm border-t border-blush-100 pt-4">
                <div className="flex justify-between text-ink-secondary">
                  <span>Unique Creations</span>
                  <span className="font-semibold text-ink">{cart.length}</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-ink">{cartCount} items</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Pricing</span>
                  <span className="font-semibold text-blush-600">Shared via Call / WhatsApp</span>
                </div>
              </div>

              <div className="rounded-2xl bg-blush-50/70 border border-blush-200/70 p-4 text-xs text-ink-secondary space-y-2">
                <p>
                  Every creation at <strong>Shra Art</strong> is handmade to your customization.
                  Submit your request below or reach Shraddha Sutar directly on{" "}
                  <strong className="text-blush-700">{OWNER_PHONE}</strong>.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`tel:${OWNER_PHONE}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-blush-200 px-3 py-1.5 font-semibold text-blush-700 hover:bg-blush-100"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call {OWNER_PHONE}
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-emerald-200 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-berry w-full rounded-full py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                Proceed to Order Request <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
