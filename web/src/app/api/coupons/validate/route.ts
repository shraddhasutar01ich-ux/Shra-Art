import { NextRequest } from "next/server";
import { getDb, getStoreSettings } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = (await req.json()) as { code?: string; subtotal?: number };
    const cleanCode = String(code || "").trim().toUpperCase();
    const orderSubtotal = Number(subtotal || 0);

    if (!cleanCode) {
      return jsonError("Please enter a coupon code.", 400);
    }

    const db = getDb();
    const coupon = db
      .prepare("SELECT * FROM coupons WHERE UPPER(code) = ?")
      .get(cleanCode) as Record<string, unknown> | undefined;

    if (!coupon || !coupon.is_active) {
      return jsonError("This coupon code is invalid or inactive.", 404);
    }

    if (coupon.expires_at) {
      const exp = new Date(String(coupon.expires_at));
      if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now() - 86400000) {
        return jsonError("This coupon code has expired.", 400);
      }
    }

    const minOrder = Number(coupon.min_order_inr ?? 0);
    if (orderSubtotal < minOrder) {
      return jsonError(`Minimum order of ₹${minOrder} required for ${cleanCode}.`, 400);
    }

    let discount = 0;
    if (coupon.discount_type === "percent") {
      discount = Math.round((orderSubtotal * Number(coupon.discount_value)) / 100);
      const maxCap = coupon.max_discount_inr !== null && coupon.max_discount_inr !== undefined
        ? Number(coupon.max_discount_inr)
        : null;
      if (maxCap !== null && maxCap > 0) {
        discount = Math.min(discount, maxCap);
      }
    } else {
      discount = Math.round(Number(coupon.discount_value));
    }

    discount = Math.min(discount, orderSubtotal);
    const settings = getStoreSettings();
    const afterDiscount = Math.max(0, orderSubtotal - discount);
    const shipping = afterDiscount >= settings.free_shipping_threshold || afterDiscount === 0
      ? 0
      : settings.shipping_charge_inr;

    return jsonOk({
      valid: true,
      code: String(coupon.code),
      description: String(coupon.description),
      discount_inr: discount,
      shipping_inr: shipping,
      total_inr: afterDiscount + shipping,
    });
  } catch (err) {
    return jsonError("Failed to validate coupon", 500, String(err));
  }
}
