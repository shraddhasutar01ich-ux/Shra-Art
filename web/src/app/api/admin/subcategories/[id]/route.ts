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
  const { name, description } = (await req.json()) as { name?: string; description?: string };
  const db = getDb();
  const existing = db.prepare("SELECT * FROM subcategories WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Subcategory not found", 404);

  db.prepare("UPDATE subcategories SET name = ?, description = ? WHERE id = ?").run(
    name?.trim() || String(existing.name),
    description !== undefined ? description.trim() : String(existing.description),
    Number(id)
  );
  return jsonOk({ categories: listCategoriesWithSubcategories() });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const db = getDb();
  const productCount = (
    db.prepare("SELECT COUNT(*) as c FROM products WHERE subcategory_id = ?").get(Number(id)) as {
      c: number;
    }
  ).c;
  if (Number(productCount) > 0) {
    return jsonError(
      "Reassign or delete products in this subcategory before removing it.",
      400
    );
  }
  db.prepare("DELETE FROM subcategories WHERE id = ?").run(Number(id));
  return jsonOk({ categories: listCategoriesWithSubcategories() });
}
