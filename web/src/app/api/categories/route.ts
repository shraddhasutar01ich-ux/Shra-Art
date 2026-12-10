import { listCategoriesWithSubcategories } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const categories = listCategoriesWithSubcategories();
    return jsonOk({ categories });
  } catch (err) {
    return jsonError("Failed to fetch categories", 500, String(err));
  }
}
