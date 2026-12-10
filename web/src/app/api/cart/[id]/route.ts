import { NextRequest } from "next/server";
import { getDb, getProductBySlugOrId } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";
import type { CartItem } from "@/lib/types";

function getUserCartItems(userId: number): CartItem[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id DESC")
    .all(userId) as Record<string, unknown>[];
  const items: CartItem[] = [];
  for (const r of rows) {
    const product = getProductBySlugOrId(Number(r.product_id));
    if (!product || !product.is_active) continue;
    items.push({
      id: Number(r.id),
      product_id: Number(r.product_id),
      quantity: Number(r.quantity),
      selected_size: String(r.selected_size ?? ""),
      selected_color: String(r.selected_color ?? ""),
      occasion: String(r.occasion ?? ""),
      custom_text: String(r.custom_text ?? ""),
      custom_message: String(r.custom_message ?? ""),
      custom_photo_url: String(r.custom_photo_url ?? ""),
      delivery_date: String(r.delivery_date ?? ""),
      product,
    });
  }
  return items;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const { id } = await context.params;
  const { quantity } = (await req.json()) as { quantity?: number };

  const db = getDb();
  const q = Number(quantity ?? 1);
  if (q <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?").run(Number(id), user.id);
  } else {
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?").run(q, Number(id), user.id);
  }
  return jsonOk({ items: getUserCartItems(user.id) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?").run(Number(id), user.id);
  return jsonOk({ items: getUserCartItems(user.id) });
}
