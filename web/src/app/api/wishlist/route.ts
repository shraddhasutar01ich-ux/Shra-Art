import { NextRequest } from "next/server";
import { getDb, getProductBySlugOrId } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";
import type { Product } from "@/lib/types";

function getWishlistProducts(userId: number): Product[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT product_id FROM wishlist WHERE user_id = ? ORDER BY id DESC")
    .all(userId) as { product_id: number }[];
  return rows
    .map((r) => getProductBySlugOrId(Number(r.product_id)))
    .filter((p): p is Product => Boolean(p && p.is_active));
}

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonOk({ items: [] });
  return jsonOk({ items: getWishlistProducts(user.id) });
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Please log in to sync wishlist", 401);

  const { productId, action } = (await req.json()) as { productId?: number; action?: "add" | "remove" | "toggle" };
  if (!productId) return jsonError("productId is required", 400);

  const db = getDb();
  const exists = db
    .prepare("SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?")
    .get(user.id, Number(productId));

  if (action === "remove" || (action !== "add" && exists)) {
    db.prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?").run(user.id, Number(productId));
  } else if (!exists) {
    db.prepare("INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)").run(
      user.id,
      Number(productId)
    );
  }

  return jsonOk({ items: getWishlistProducts(user.id) });
}
