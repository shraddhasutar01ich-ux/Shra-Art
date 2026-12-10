"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, ShoppingBag, Sparkles, Star, X } from "lucide-react";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";
import { useStore } from "./StoreProvider";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [customText, setCustomText] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[0] || "Standard");
      setSelectedColor(quickViewProduct.colors[0] || "Blush Pink");
      setCustomText("");
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const wishlisted = isWishlisted(p.id);

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-cream-50 rounded-3xl border border-blush-200 shadow-glow overflow-hidden grid grid-cols-1 md:grid-cols-2 animate-fadeInUp">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 h-9 w-9 rounded-full bg-white/90 border border-blush-200 flex items-center justify-center text-ink hover:bg-blush-100"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-cream-200 aspect-square md:aspect-auto">
          <img
            src={p.images[0] || "/images/products/cat-bouquet.jpg"}
            alt={p.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col justify-between gap-4 bg-white">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="rounded-full bg-blush-100 text-blush-600 px-2.5 py-0.5 font-semibold">
                {p.category_name}
              </span>
              <span className="inline-flex items-center gap-1 text-rosegold-600 font-semibold">
                <Star className="w-3.5 h-3.5 fill-rosegold-400 text-rosegold-400" />
                {p.rating_avg.toFixed(1)} ({p.rating_count} reviews)
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold text-ink">{p.name}</h2>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-50 border border-blush-200 px-3 py-1 text-xs font-semibold text-blush-700">
                Handcrafted to Order • Call / WhatsApp {OWNER_PHONE}
              </span>
              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                  `Hi Shra Art! I would like details about "${p.name}".`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Enquire
              </a>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed line-clamp-3">
              {p.description}
            </p>

            {/* Size */}
            <div>
              <p className="text-xs font-semibold text-ink mb-1.5">Size / Style</p>
              <div className="flex flex-wrap gap-1.5">
                {p.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      selectedSize === size
                        ? "bg-blush-600 text-white border-blush-600"
                        : "bg-cream-50 text-ink-secondary border-blush-200 hover:bg-blush-100"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <p className="text-xs font-semibold text-ink mb-1.5">Pastel Palette</p>
              <div className="flex flex-wrap gap-1.5">
                {p.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      selectedColor === color
                        ? "bg-lavender-400 text-white border-lavender-400"
                        : "bg-cream-50 text-ink-secondary border-blush-200 hover:bg-lavender-100"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {p.is_customizable && (
              <div>
                <label className="text-xs font-semibold text-ink mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blush-500" />
                  {p.custom_prompt_label}
                </label>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Optional personalization text..."
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blush-300"
                />
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={p.stock === 0}
                onClick={async () => {
                  await addToCart(p, 1, {
                    selected_size: selectedSize,
                    selected_color: selectedColor,
                    custom_text: customText,
                  });
                  setQuickViewProduct(null);
                }}
                className="flex-1 btn-berry rounded-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Gift Bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(p)}
                className={`h-11 w-11 rounded-full border flex items-center justify-center transition-colors ${
                  wishlisted
                    ? "bg-blush-600 text-white border-blush-600"
                    : "bg-blush-50 text-blush-600 border-blush-200 hover:bg-blush-100"
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
            <Link
              href={`/product/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold text-blush-600 hover:underline pt-1"
            >
              Open Full Customization Studio (Upload Photo, Occasion &amp; Delivery Date) →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
