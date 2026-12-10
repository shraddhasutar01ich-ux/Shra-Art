import { NextRequest } from "next/server";
import { getProductBySlugOrId, listProducts, listReviews } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = getProductBySlugOrId(id);
    if (!product || !product.is_active) {
      return jsonError("Product not found", 404);
    }

    const reviews = listReviews({ productId: product.id });
    const related = listProducts({ category: product.category_slug, limit: 5 }).filter(
      (p) => p.id !== product.id
    ).slice(0, 4);

    return jsonOk({ product, reviews, related });
  } catch (err) {
    return jsonError("Failed to fetch product", 500, String(err));
  }
}
