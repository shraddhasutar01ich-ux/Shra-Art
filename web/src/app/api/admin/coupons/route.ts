import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, listCoupons } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(30),
  description: z.string().trim().optional().default(""),
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.number().positive(),
  min_order_inr: z.number().min(0).default(0),
  max_discount_inr: z.number().positive().nullable().optional(),
  is_active: z.boolean().default(true),
  expires_at: z.string().nullable().optional(),
});

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ coupons: listCoupons(false) });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const body = await req.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid coupon", 400);
  }

  const d = parsed.data;
  const db = getDb();
  try {
    db.prepare(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      d.code.toUpperCase(),
      d.description,
      d.discount_type,
      d.discount_value,
      d.min_order_inr,
      d.max_discount_inr ?? null,
      d.is_active ? 1 : 0,
      d.expires_at || null
    );
  } catch {
    return jsonError("A coupon with that code already exists.", 409);
  }

  return jsonOk({ coupons: listCoupons(false) }, 201);
}
