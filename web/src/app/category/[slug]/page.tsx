import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { listCategoriesWithSubcategories, listProducts } from "@/lib/db";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

const ALIAS_SLUGS: Record<string, string> = {
  "box-hamper": "box-gift-hamper",
  "box-gifts-and-gift-hampers": "box-gift-hamper",
  "photo-frames": "photo-frame",
  "other-gift-hampers": "combo",
  "more-gifts": "other",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSlug = ALIAS_SLUGS[slug] || slug;
  const categories = listCategoriesWithSubcategories();
  const cat = categories.find((c) => c.slug === resolvedSlug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: `${cat.name} — Shra Art`,
    description: cat.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const resolvedSlug = ALIAS_SLUGS[slug] || slug;
  const sp = await searchParams;
  const categories = listCategoriesWithSubcategories();
  const cat = categories.find((c) => c.slug === resolvedSlug);
  if (!cat) notFound();

  const initialProducts = listProducts({
    category: resolvedSlug,
    subcategory: sp.subcategory,
  });

  return (
    <div>
      <section className="rose-gold-gradient border-b border-blush-200/70 py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-ink-muted mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-blush-600">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-blush-600">
              Categories
            </Link>
            <span>/</span>
            <span className="font-semibold text-blush-600">{cat.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">{cat.name}</h1>
              <p className="text-sm sm:text-base text-ink-secondary mt-2">{cat.description}</p>
            </div>
            <img
              src={cat.image_url}
              alt={cat.name}
              className="w-28 h-28 rounded-3xl object-cover border-2 border-white shadow-soft shrink-0"
            />
          </div>
        </div>
      </section>

      <ProductCatalogClient
        initialProducts={initialProducts}
        categories={categories}
        activeCategorySlug={resolvedSlug}
        initialQuery={sp}
      />
    </div>
  );
}
