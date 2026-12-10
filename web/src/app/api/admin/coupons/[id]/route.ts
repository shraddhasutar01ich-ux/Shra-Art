import { NextRequest } from "next/server";
import { getDb, listCoupons } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const b = (await req.json()) as Record<string, unknown>;
  const db = getDb();
  const existing = db.prepare("SELECT * FROM coupons WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Coupon not found", 404);

  db.prepare(
    `UPDATE coupons SET description = ?, discount_type = ?, discount_value = ?, min_order_inr = ?,
     max_discount_inr = ?, is_active = ?, expires_at = ? WHERE id = ?`
  ).run(
    String(b.description ?? existing.description),
    String(b.discount_type ?? existing.discount_type),
    Number(b.discount_value ?? existing.discount_value),
    Number(b.min_order_inr ?? existing.min_order_inr),
    b.max_discount_inr === null
      ? null
      : b.max_discount_inr !== undefined
        ? Number(b.max_discount_inr)
        : (existing.max_discount_inr as number | null),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
    b.expires_at !== undefined ? (b.expires_at ? String(b.expires_at) : null) : (existing.expires_at as string | null),
    Number(id)
  );

  return jsonOk({ coupons: listCoupons(false) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM coupons WHERE id = ?").run(Number(id));
  return jsonOk({ coupons: listCoupons(false) });
}
