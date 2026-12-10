import { NextRequest } from "next/server";
import { getDb, listCategoriesWithSubcategories } from "@/lib/db";
import { slugify } from "@/lib/format";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ categories: listCategoriesWithSubcategories() });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { name, description, image_url, icon } = (await req.json()) as {
    name?: string;
    description?: string;
    image_url?: string;
    icon?: string;
  };
  if (!name?.trim()) return jsonError("Category name is required", 400);

  const db = getDb();
  const slug = `${slugify(name)}-${Date.now().toString(36).slice(-3)}`;
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM categories").get() as { m: number }
  ).m;

  db.prepare(
    `INSERT INTO categories (name, slug, description, image_url, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    name.trim(),
    slug,
    description?.trim() || "",
    image_url?.trim() || "/images/products/cat-giftbox.jpg",
    icon?.trim() || "Gift",
    Number(maxOrder) + 1
  );

  return jsonOk({ categories: listCategoriesWithSubcategories() }, 201);
}
