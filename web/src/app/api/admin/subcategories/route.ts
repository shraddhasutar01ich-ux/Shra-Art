import { NextRequest } from "next/server";
import { getDb, listCategoriesWithSubcategories } from "@/lib/db";
import { slugify } from "@/lib/format";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { category_id, name, description } = (await req.json()) as {
    category_id?: number;
    name?: string;
    description?: string;
  };
  if (!category_id || !name?.trim()) {
    return jsonError("Category and subcategory name are required", 400);
  }

  const db = getDb();
  const baseSlug = slugify(name);
  const exists = db.prepare("SELECT id FROM subcategories WHERE slug = ?").get(baseSlug);
  const slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-3)}` : baseSlug;
  const maxOrder = (
    db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM subcategories WHERE category_id = ?")
      .get(Number(category_id)) as { m: number }
  ).m;

  db.prepare(
    `INSERT INTO subcategories (category_id, name, slug, description, sort_order) VALUES (?, ?, ?, ?, ?)`
  ).run(Number(category_id), name.trim(), slug, description?.trim() || "", Number(maxOrder) + 1);

  return jsonOk({ categories: listCategoriesWithSubcategories() }, 201);
}
