import type { Metadata } from "next";
import { listCategoriesWithSubcategories, listProducts } from "@/lib/db";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Handmade Gifts",
  description:
    "Browse handmade bouquets, LED & Spotify photo frames, explosion gift boxes, 3D birthday cards, gift hampers & resin art crafted in India.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const categories = listCategoriesWithSubcategories();
  const initialProducts = listProducts({
    search: sp.search,
    category: sp.category,
    subcategory: sp.subcategory,
    occasion: sp.occasion,
    color: sp.color,
    customizable: sp.customizable,
    inStock: sp.inStock === "true",
    bestSeller: sp.bestSeller === "true",
    newArrival: sp.newArrival === "true",
  });

  return (
    <div>
      <section className="rose-gold-gradient border-b border-blush-200/70 py-10 px-4 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
          Shra Art Boutique
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
          Handcrafted Gifts Collection
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl mx-auto mt-2">
          Made with Love, Gifted with Emotions — filter by category, occasion, pastel shade &amp;
          personalization, or call <strong className="text-blush-600">8830218613</strong> for custom orders.
        </p>
      </section>

      <ProductCatalogClient
        initialProducts={initialProducts}
        categories={categories}
        initialQuery={sp}
      />
    </div>
  );
}
