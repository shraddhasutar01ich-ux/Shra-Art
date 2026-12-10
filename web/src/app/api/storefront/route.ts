import {
  getStoreSettings,
  listActiveBanners,
  listCategoriesWithSubcategories,
  listProducts,
  listReviews,
} from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const banners = listActiveBanners();
    const categories = listCategoriesWithSubcategories();
    const bestSellers = listProducts({ bestSeller: true, limit: 8 });
    const newArrivals = listProducts({ newArrival: true, limit: 8 });
    const customizable = listProducts({ customizable: "true", limit: 6 });
    const reviews = listReviews({ featuredOnly: true });
    const settings = getStoreSettings();

    return jsonOk({
      banners,
      categories,
      bestSellers,
      newArrivals,
      customizable,
      reviews,
      settings,
    });
  } catch (err) {
    return jsonError("Failed to load storefront data", 500, String(err));
  }
}
