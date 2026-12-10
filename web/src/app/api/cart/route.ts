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

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonOk({ items: [] });
  return jsonOk({ items: getUserCartItems(user.id) });
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Please log in to sync cart", 401);

  const body = (await req.json()) as Record<string, unknown>;
  const productId = Number(body.product_id);
  const quantity = Math.max(1, Number(body.quantity ?? 1));
  const product = getProductBySlugOrId(productId);
  if (!product) return jsonError("Product not found", 404);

  const db = getDb();
  const selectedSize = String(body.selected_size ?? product.sizes[0] ?? "Standard");
  const selectedColor = String(body.selected_color ?? product.colors[0] ?? "Blush Pink");
  const occasion = String(body.occasion ?? product.occasions[0] ?? "Birthday");
  const customText = String(body.custom_text ?? "");
  const customMessage = String(body.custom_message ?? "");
  const customPhotoUrl = String(body.custom_photo_url ?? "");
  const deliveryDate = String(body.delivery_date ?? "");

  const matching = db
    .prepare(
      `SELECT id, quantity FROM cart_items
       WHERE user_id = ? AND product_id = ? AND selected_size = ? AND selected_color = ?
         AND occasion = ? AND custom_text = ? AND custom_message = ? AND custom_photo_url = ? AND delivery_date = ?`
    )
    .get(
      user.id,
      productId,
      selectedSize,
      selectedColor,
      occasion,
      customText,
      customMessage,
      customPhotoUrl,
      deliveryDate
    ) as { id: number; quantity: number } | undefined;

  if (matching) {
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
      Math.min(product.stock || 99, matching.quantity + quantity),
      matching.id
    );
  } else {
    db.prepare(
      `INSERT INTO cart_items (user_id, product_id, quantity, selected_size, selected_color, occasion, custom_text, custom_message, custom_photo_url, delivery_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      productId,
      Math.min(product.stock || 99, quantity),
      selectedSize,
      selectedColor,
      occasion,
      customText,
      customMessage,
      customPhotoUrl,
      deliveryDate
    );
  }

  return jsonOk({ items: getUserCartItems(user.id) });
}

export async function DELETE(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const db = getDb();
  db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(user.id);
  return jsonOk({ items: [] });
}
