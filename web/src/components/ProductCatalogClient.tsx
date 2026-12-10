"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Filter, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface CatalogClientProps {
  initialProducts: Product[];
  categories: Category[];
  activeCategorySlug?: string;
  initialQuery?: Record<string, string | undefined>;
}

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Valentine's Day",
  "Friendship",
  "Wedding",
  "Festive",
  "Thank You",
  "Romantic",
  "Self-Care",
];

const COLORS = [
  "Blush Pink",
  "Lavender Mist",
  "Cream Ivory",
  "Rose Gold",
];

export function ProductCatalogClient({
  initialProducts,
  categories,
  activeCategorySlug,
  initialQuery = {},
}: CatalogClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(initialQuery.search || "");
  const [category, setCategory] = useState(activeCategorySlug || initialQuery.category || "");
  const [subcategory, setSubcategory] = useState(initialQuery.subcategory || "");
  const [occasion, setOccasion] = useState(initialQuery.occasion || "");
  const [color, setColor] = useState(initialQuery.color || "");
  const [customizable, setCustomizable] = useState(initialQuery.customizable || "");
  const [inStock, setInStock] = useState(initialQuery.inStock === "true");
  const [bestSeller, setBestSeller] = useState(initialQuery.bestSeller === "true");
  const [newArrival, setNewArrival] = useState(initialQuery.newArrival === "true");
  const [sort, setSort] = useState(initialQuery.sort || "featured");

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.slug === category),
    [categories, category]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (search.trim()) sp.set("search", search.trim());
        if (category) sp.set("category", category);
        if (subcategory) sp.set("subcategory", subcategory);
        if (occasion) sp.set("occasion", occasion);
        if (color) sp.set("color", color);
        if (customizable) sp.set("customizable", customizable);
        if (inStock) sp.set("inStock", "true");
        if (bestSeller) sp.set("bestSeller", "true");
        if (newArrival) sp.set("newArrival", "true");
        if (sort) sp.set("sort", sort);

        const res = await fetch(`/api/products?${sp.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setProducts(data.products || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    search,
    category,
    subcategory,
    occasion,
    color,
    customizable,
    inStock,
    bestSeller,
    newArrival,
    sort,
  ]);

  const resetFilters = () => {
    setSearch("");
    if (!activeCategorySlug) setCategory("");
    setSubcategory("");
    setOccasion("");
    setColor("");
    setCustomizable("");
    setInStock(false);
    setBestSeller(false);
    setNewArrival(false);
    setSort("featured");
  };

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-blush-600" />
          Refine Gifts
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-blush-600 hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Category Filter */}
      {!activeCategorySlug && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
            Category
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setSubcategory("");
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                category === ""
                  ? "bg-blush-600 text-white"
                  : "bg-cream-50 text-ink-secondary hover:bg-blush-100"
              }`}
            >
              All {categories.length} Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setSubcategory("");
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                  category === cat.slug
                    ? "bg-blush-600 text-white"
                    : "bg-cream-50 text-ink-secondary hover:bg-blush-100"
                }`}
              >
                <span>{cat.name}</span>
                <span className="opacity-75">{cat.product_count ?? ""}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subcategories */}
      {selectedCategoryObj && (selectedCategoryObj.subcategories?.length || 0) > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
            Subcategory ({selectedCategoryObj.subcategories?.length})
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setSubcategory("")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                subcategory === ""
                  ? "bg-blush-600 text-white border-blush-600"
                  : "bg-cream-50 text-ink-secondary border-blush-200"
              }`}
            >
              All
            </button>
            {(selectedCategoryObj.subcategories || []).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSubcategory(subcategory === sub.slug ? "" : sub.slug)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                  subcategory === sub.slug
                    ? "bg-blush-600 text-white border-blush-600"
                    : "bg-cream-50 text-ink-secondary border-blush-200 hover:bg-blush-100"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Occasion */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
          Occasion
        </p>
        <div className="flex flex-wrap gap-1.5">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setOccasion(occasion === occ ? "" : occ)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                occasion === occ
                  ? "bg-lavender-400 text-white border-lavender-400"
                  : "bg-cream-50 text-ink-secondary border-blush-200 hover:bg-lavender-100"
              }`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
          Pastel Shade
        </p>
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setColor(color === col ? "" : col)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                color === col
                  ? "bg-blush-600 text-white border-blush-600"
                  : "bg-cream-50 text-ink-secondary border-blush-200 hover:bg-blush-100"
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* Personalization */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
          Personalization
        </p>
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          {[
            { label: "All", val: "" },
            { label: "Personalized", val: "true" },
            { label: "Ready-made", val: "false" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setCustomizable(opt.val)}
              className={`py-2 rounded-xl border font-medium ${
                customizable === opt.val
                  ? "bg-blush-600 text-white border-blush-600"
                  : "bg-cream-50 text-ink-secondary border-blush-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Checkboxes: Availability & Best Sellers */}
      <div className="space-y-2.5 pt-2 border-t border-blush-100 text-xs font-medium text-ink">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="rounded accent-[#8B3A52]"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={bestSeller}
            onChange={(e) => setBestSeller(e.target.checked)}
            className="rounded accent-[#8B3A52]"
          />
          <span>Best Sellers Only</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={newArrival}
            onChange={(e) => setNewArrival(e.target.checked)}
            className="rounded accent-[#8B3A52]"
          />
          <span>New Arrivals</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Search & Sort Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-blush-200/70 shadow-card mb-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bouquets, Spotify frames, explosion boxes, scrapbooks..."
            className="w-full rounded-full border border-blush-200 bg-cream-50 pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-blush rounded-full px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-blush-200 bg-cream-50 px-4 py-2.5 text-xs font-semibold text-ink focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="best_seller">Sort: Best Sellers</option>
            <option value="newest">Sort: Newest</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card sticky top-28">
            {filterSidebar}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4 text-xs text-ink-muted">
            <span>
              Showing <strong className="text-ink">{products.length}</strong> handcrafted gifts
              {loading ? " (updating...)" : ""}
            </span>
            {selectedCategoryObj && (
              <Link href="/shop" className="text-blush-600 font-semibold hover:underline">
                View All Categories
              </Link>
            )}
          </div>

          {products.length === 0 ? (
            <div className="bg-white rounded-3xl p-14 text-center border border-blush-200/70 space-y-4">
              <Sparkles className="w-10 h-10 text-blush-400 mx-auto" />
              <h3 className="font-display text-2xl font-bold text-ink">
                No matching gifts found
              </h3>
              <p className="text-sm text-ink-secondary max-w-md mx-auto">
                Try clearing one of your filters—or call/WhatsApp us on{" "}
                <strong className="text-blush-600">8830218613</strong> for a 100% custom handmade
                creation!
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-berry rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm flex justify-end lg:hidden">
          <div className="w-full max-w-sm bg-white h-full p-6 overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-blush-50 text-ink"
            >
              <X className="w-4 h-4" />
            </button>
            {filterSidebar}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full btn-berry rounded-full py-3 mt-6 text-sm font-semibold"
            >
              Show {products.length} Gifts
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
