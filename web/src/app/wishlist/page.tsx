"use client";

import React from "react";
import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600 inline-flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 fill-blush-500 text-blush-500" /> Saved Keepsakes
          </span>
          <h1 className="font-display text-4xl font-bold text-ink mt-1">
            My Wishlist ({wishlist.length})
          </h1>
        </div>
        <Link href="/shop" className="text-sm font-semibold text-blush-600 hover:underline">
          Continue browsing →
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-[32px] p-14 text-center border border-blush-200/70 shadow-card space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-blush-100 text-blush-600 flex items-center justify-center">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-display text-3xl font-bold text-ink">
            No gifts saved yet
          </h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Tap the heart icon on any bouquet, photo frame, or hamper to save your favorite gift
            ideas here.
          </p>
          <Link href="/shop" className="btn-berry inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold">
            <Sparkles className="w-4 h-4" /> Explore Shra Art
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
