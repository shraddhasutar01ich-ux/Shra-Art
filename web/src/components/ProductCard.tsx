"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, Sparkles, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { OWNER_PHONE } from "@/lib/navigation-domains";
import { useStore } from "./StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group pastel-card rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
      {/* Image Frame */}
      <div className="relative aspect-square overflow-hidden bg-cream-200">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0] || "/images/products/cat-bouquet.jpg"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_best_seller && (
            <span className="rounded-full bg-white/95 backdrop-blur-sm text-blush-600 border border-blush-200 text-[11px] font-semibold px-2.5 py-0.5">
              Best Seller
            </span>
          )}
          {product.is_new_arrival && !product.is_best_seller && (
            <span className="rounded-full bg-lavender-100/95 backdrop-blur-sm text-ink border border-lavender-200 text-[11px] font-semibold px-2.5 py-0.5">
              New Arrival
            </span>
          )}
        </div>

        {/* Top Right Wishlist & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            className={`h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm border ${
              wishlisted
                ? "bg-blush-600 text-white border-blush-600"
                : "bg-white/90 text-ink hover:bg-blush-100 border-blush-200"
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick View"
            className="h-9 w-9 rounded-full bg-white/90 hover:bg-blush-100 text-ink border border-blush-200 flex items-center justify-center backdrop-blur-md transition-all shadow-sm"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {product.is_customizable && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-blush-600 border border-blush-200/80">
              <Sparkles className="w-3 h-3" /> Personalizable
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1">
            <span className="truncate">{product.subcategory_name || product.category_name}</span>
            <span className="inline-flex items-center gap-1 text-rosegold-600 font-semibold shrink-0">
              <Star className="w-3.5 h-3.5 fill-rosegold-400 text-rosegold-400" />
              {product.rating_avg.toFixed(1)} ({product.rating_count})
            </span>
          </div>

          <Link href={`/product/${product.slug}`}>
            <h3 className="font-display text-lg font-bold text-ink leading-snug line-clamp-2 hover:text-blush-600 transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-ink-secondary line-clamp-2 mt-1">{product.short_description}</p>
        </div>

        <div className="pt-2 border-t border-blush-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blush-600 truncate">
              Enquire: {OWNER_PHONE}
            </p>
            {product.stock <= 5 && product.stock > 0 && (
              <p className="text-[11px] font-medium text-rosegold-600">Only {product.stock} left</p>
            )}
            {product.stock === 0 && (
              <p className="text-[11px] font-semibold text-red-600">Out of stock</p>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => addToCart(product, 1)}
            className="btn-berry disabled:opacity-50 rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
