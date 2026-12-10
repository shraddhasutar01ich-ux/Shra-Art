import { NextRequest } from "next/server";
import { listProducts, type ProductFilterOptions } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const limitRaw = sp.get("limit");

    const sortParam = sp.get("sort");
    const validSorts = ["featured", "best_seller", "newest", "price_asc", "price_desc", "rating"] as const;
    const sort = validSorts.includes(sortParam as (typeof validSorts)[number])
      ? (sortParam as ProductFilterOptions["sort"])
      : "featured";

    const products = listProducts({
      search: sp.get("search") || undefined,
      category: sp.get("category") || undefined,
      subcategory: sp.get("subcategory") || undefined,
      occasion: sp.get("occasion") || undefined,
      color: sp.get("color") || undefined,
      customizable: sp.get("customizable") || undefined,
      inStock: sp.get("inStock") === "true",
      bestSeller: sp.get("bestSeller") === "true",
      newArrival: sp.get("newArrival") === "true",
      featured: sp.get("featured") === "true",
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort,
      limit: limitRaw ? Number(limitRaw) : undefined,
    });

    return jsonOk({ products, total: products.length });
  } catch (err) {
    return jsonError("Failed to fetch products", 500, String(err));
  }
}
