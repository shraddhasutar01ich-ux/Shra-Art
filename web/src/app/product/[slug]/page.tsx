import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlugOrId, listProducts, listReviews } from "@/lib/db";
import { effectivePrice } from "@/lib/format";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlugOrId(slug);
  if (!product || !product.is_active) return { title: "Gift Not Found" };
  return {
    title: product.name,
    description: product.short_description || product.description,
    openGraph: {
      title: `${product.name} | Shra Art`,
      description: product.short_description,
      images: product.images,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlugOrId(slug);
  if (!product || !product.is_active) notFound();

  const reviews = listReviews({ productId: product.id });
  const related = listProducts({ category: product.category_slug, limit: 5 })
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: effectivePrice(product.price_inr, product.discount_price_inr),
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        relatedProducts={related}
      />
    </>
  );
}
