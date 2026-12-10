import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import {
  getDb,
  getOrderByNumber,
  getStoreSettings,
  listOrdersForUser,
} from "@/lib/db";
import { calculateOrderTotals, type CheckoutLineInput } from "@/lib/checkout-helpers";
import { getRazorpayConfig, signRazorpayPayload, verifyRazorpaySignature } from "@/lib/razorpay";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

const addressSchema = z.object({
  full_name: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pincode: z.string().trim().min(5).max(10),
});

const createOrderSchema = z.object({
  customer_name: z.string().trim().min(2),
  customer_email: z.string().trim().email(),
  customer_phone: z.string().trim().min(8),
  shipping_address: addressSchema,
  items: z.array(z.any()).min(1),
  coupon_code: z.string().optional().default(""),
  payment_method: z.enum(["razorpay", "upi", "card", "netbanking", "cod"]),
  razorpay_order_id: z.string().optional().default(""),
  razorpay_payment_id: z.string().optional().default(""),
  razorpay_signature: z.string().optional().default(""),
  sandbox_paid: z.boolean().optional().default(false),
  save_address: z.boolean().optional().default(false),
  clear_cart: z.boolean().optional().default(true),
  notes: z.string().optional().default(""),
});

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) {
    return jsonError("Please log in to view your orders", 401);
  }
  const orders = listOrdersForUser(user.id);
  return jsonOk({ orders });
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  const body = await req.json();
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid checkout fields", 400);
  }

  const data = parsed.data;
  const settings = getStoreSettings();
  if (data.payment_method === "cod" && !settings.cod_enabled) {
    return jsonError("Cash on Delivery is currently disabled.", 400);
  }

  let totals;
  try {
    totals = calculateOrderTotals(data.items as CheckoutLineInput[], data.coupon_code);
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Invalid cart items", 400);
  }

  let paymentStatus: "pending" | "paid" = "pending";
  let rzpOrderId = data.razorpay_order_id || "";
  let rzpPaymentId = data.razorpay_payment_id || "";

  if (data.payment_method !== "cod") {
    const config = getRazorpayConfig();
    if (rzpOrderId && rzpPaymentId && data.razorpay_signature) {
      const ok = verifyRazorpaySignature(rzpOrderId, rzpPaymentId, data.razorpay_signature);
      if (!ok) return jsonError("Invalid Razorpay payment signature", 400);
      paymentStatus = "paid";
    } else if (!config.isConfigured && data.sandbox_paid) {
      rzpOrderId = rzpOrderId || `order_shra_${crypto.randomBytes(5).toString("hex")}`;
      rzpPaymentId = rzpPaymentId || `pay_shra_${crypto.randomBytes(5).toString("hex")}`;
      // Verify consistency with sandbox signing helper
      const sig = signRazorpayPayload(rzpOrderId, rzpPaymentId);
      if (verifyRazorpaySignature(rzpOrderId, rzpPaymentId, sig)) {
        paymentStatus = "paid";
      }
    } else {
      return jsonError("Please complete online payment verification before placing order.", 400);
    }
  }

  const db = getDb();
  const orderNumber = `SHRA-2026-${Math.floor(1000 + Math.random() * 9000)}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`.slice(0, 19);

  try {
    db.exec("BEGIN");

    const orderInsert = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address_json, subtotal_inr, discount_inr, shipping_inr, total_inr,
          coupon_code, payment_method, payment_status, razorpay_order_id, razorpay_payment_id,
          order_status, tracking_number, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Placed', ?, ?)`
      )
      .run(
        orderNumber,
        user?.id ?? null,
        data.customer_name,
        data.customer_email.toLowerCase(),
        data.customer_phone,
        JSON.stringify(data.shipping_address),
        totals.subtotal_inr,
        totals.discount_inr,
        totals.shipping_inr,
        totals.total_inr,
        totals.coupon_code,
        data.payment_method,
        paymentStatus,
        rzpOrderId,
        rzpPaymentId,
        `SHRA-TRK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        data.notes
      );

    const orderId = Number(orderInsert.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, product_image, unit_price_inr, quantity,
        selected_size, selected_color, occasion, custom_text, custom_message, custom_photo_url, delivery_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare(
      `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`
    );

    for (const item of totals.items) {
      const stockRes = decrementStock.run(item.quantity, item.product.id, item.quantity);
      if (stockRes.changes === 0) {
        throw new Error(`Insufficient stock for "${item.product.name}".`);
      }
      insertItem.run(
        orderId,
        item.product.id,
        item.product.name,
        item.product.images[0] || "/images/products/cat-bouquet.jpg",
        item.unit_price_inr,
        item.quantity,
        item.selected_size || item.product.sizes[0] || "Standard",
        item.selected_color || item.product.colors[0] || "Blush Pink",
        item.occasion || item.product.occasions[0] || "Birthday",
        item.custom_text || "",
        item.custom_message || "",
        item.custom_photo_url || "",
        item.delivery_date || ""
      );
    }

    if (totals.coupon_code) {
      db.prepare("UPDATE coupons SET used_count = used_count + 1 WHERE code = ?").run(
        totals.coupon_code
      );
    }

    if (user && data.save_address) {
      db.prepare(
        `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, label, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Saved', 0)`
      ).run(
        user.id,
        data.shipping_address.full_name,
        data.shipping_address.phone,
        data.shipping_address.line1,
        data.shipping_address.line2 || "",
        data.shipping_address.city,
        data.shipping_address.state,
        data.shipping_address.pincode
      );
    }

    if (user && data.clear_cart) {
      db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(user.id);
    }

    if (user) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, body, type) VALUES (?, ?, ?, 'order')`
      ).run(
        user.id,
        `Order ${orderNumber} Confirmed`,
        `Thank you for gifting with Shra Art! Your handmade order is now queued for crafting.`
      );
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    return jsonError(err instanceof Error ? err.message : "Failed to create order", 400);
  }

  const order = getOrderByNumber(orderNumber);
  return jsonOk({ order }, 201);
}
