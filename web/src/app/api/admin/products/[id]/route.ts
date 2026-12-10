import { NextRequest } from "next/server";
import { getDb, getProductBySlugOrId } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const existing = getProductBySlugOrId(id);
  if (!existing) return jsonError("Product not found", 404);

  const b = (await req.json()) as Record<string, unknown>;
  const db = getDb();

  db.prepare(
    `UPDATE products SET
      name = ?, sku = ?, description = ?, short_description = ?,
      category_id = ?, subcategory_id = ?, price_inr = ?, discount_price_inr = ?,
      stock = ?, images_json = ?, sizes_json = ?, colors_json = ?, occasions_json = ?,
      is_customizable = ?, allow_photo_upload = ?, custom_prompt_label = ?,
      is_best_seller = ?, is_new_arrival = ?, is_featured = ?, is_active = ?, prep_days = ?
     WHERE id = ?`
  ).run(
    String(b.name ?? existing.name),
    String(b.sku ?? existing.sku),
    String(b.description ?? existing.description),
    String(b.short_description ?? existing.short_description),
    Number(b.category_id ?? existing.category_id),
    Number(b.subcategory_id ?? existing.subcategory_id),
    Number(b.price_inr ?? existing.price_inr),
    b.discount_price_inr === null
      ? null
      : b.discount_price_inr !== undefined
        ? Number(b.discount_price_inr)
        : existing.discount_price_inr,
    Number(b.stock ?? existing.stock),
    JSON.stringify(Array.isArray(b.images) ? b.images : existing.images),
    JSON.stringify(Array.isArray(b.sizes) ? b.sizes : existing.sizes),
    JSON.stringify(Array.isArray(b.colors) ? b.colors : existing.colors),
    JSON.stringify(Array.isArray(b.occasions) ? b.occasions : existing.occasions),
    b.is_customizable !== undefined ? (b.is_customizable ? 1 : 0) : existing.is_customizable ? 1 : 0,
    b.allow_photo_upload !== undefined ? (b.allow_photo_upload ? 1 : 0) : existing.allow_photo_upload ? 1 : 0,
    String(b.custom_prompt_label ?? existing.custom_prompt_label),
    b.is_best_seller !== undefined ? (b.is_best_seller ? 1 : 0) : existing.is_best_seller ? 1 : 0,
    b.is_new_arrival !== undefined ? (b.is_new_arrival ? 1 : 0) : existing.is_new_arrival ? 1 : 0,
    b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured ? 1 : 0,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active ? 1 : 0,
    Number(b.prep_days ?? existing.prep_days),
    existing.id
  );

  return jsonOk({ product: getProductBySlugOrId(existing.id) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM products WHERE id = ?").run(Number(id));
  return jsonOk({ deleted: true });
}
