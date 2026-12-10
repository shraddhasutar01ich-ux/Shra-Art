import { getDb, getProductBySlugOrId, getStoreSettings } from "./db";
import { effectivePrice } from "./format";
import type { Product } from "./types";

export interface CheckoutLineInput {
  product_id: number;
  quantity: number;
  selected_size?: string;
  selected_color?: string;
  occasion?: string;
  custom_text?: string;
  custom_message?: string;
  custom_photo_url?: string;
  delivery_date?: string;
}

export interface PricedLineItem extends CheckoutLineInput {
  product: Product;
  unit_price_inr: number;
}

export interface ServerOrderTotals {
  items: PricedLineItem[];
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  total_inr: number;
  coupon_code: string;
}

export function calculateOrderTotals(
  rawItems: CheckoutLineInput[],
  couponCode?: string
): ServerOrderTotals {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const items: PricedLineItem[] = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const product = getProductBySlugOrId(Number(item.product_id));
    if (!product || !product.is_active) {
      throw new Error(`Product #${item.product_id} is unavailable.`);
    }
    const qty = Math.max(1, Math.floor(Number(item.quantity || 1)));
    if (product.stock < qty) {
      throw new Error(`Only ${product.stock} left in stock for "${product.name}".`);
    }
    const unitPrice = effectivePrice(product.price_inr, product.discount_price_inr);
    subtotal += unitPrice * qty;
    items.push({
      ...item,
      quantity: qty,
      product,
      unit_price_inr: unitPrice,
    });
  }

  let discount = 0;
  let validCode = "";
  const cleanCode = String(couponCode || "").trim().toUpperCase();

  if (cleanCode) {
    const db = getDb();
    const coupon = db
      .prepare("SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1")
      .get(cleanCode) as Record<string, unknown> | undefined;

    if (coupon && subtotal >= Number(coupon.min_order_inr ?? 0)) {
      const notExpired =
        !coupon.expires_at ||
        new Date(String(coupon.expires_at)).getTime() >= Date.now() - 86400000;
      if (notExpired) {
        if (coupon.discount_type === "percent") {
          discount = Math.round((subtotal * Number(coupon.discount_value)) / 100);
          const cap = coupon.max_discount_inr !== null && coupon.max_discount_inr !== undefined
            ? Number(coupon.max_discount_inr)
            : null;
          if (cap && cap > 0) discount = Math.min(discount, cap);
        } else {
          discount = Math.round(Number(coupon.discount_value));
        }
        discount = Math.min(discount, subtotal);
        validCode = String(coupon.code);
      }
    }
  }

  const settings = getStoreSettings();
  const taxable = Math.max(0, subtotal - discount);
  const shipping =
    taxable >= settings.free_shipping_threshold || taxable === 0 ? 0 : settings.shipping_charge_inr;

  return {
    items,
    subtotal_inr: subtotal,
    discount_inr: discount,
    shipping_inr: shipping,
    total_inr: taxable + shipping,
    coupon_code: validCode,
  };
}
