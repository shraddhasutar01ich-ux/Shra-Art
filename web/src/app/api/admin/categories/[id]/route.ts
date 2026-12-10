import { NextRequest } from "next/server";
import { getDb, listCategoriesWithSubcategories } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const body = (await req.json()) as {
    name?: string;
    description?: string;
    image_url?: string;
    sort_order?: number;
  };

  const db = getDb();
  const existing = db.prepare("SELECT * FROM categories WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Category not found", 404);

  db.prepare(
    `UPDATE categories SET name = ?, description = ?, image_url = ?, sort_order = ? WHERE id = ?`
  ).run(
    body.name?.trim() || String(existing.name),
    body.description !== undefined ? body.description.trim() : String(existing.description),
    body.image_url?.trim() || String(existing.image_url),
    body.sort_order !== undefined ? Number(body.sort_order) : Number(existing.sort_order),
    Number(id)
  );

  return jsonOk({ categories: listCategoriesWithSubcategories() });
}
