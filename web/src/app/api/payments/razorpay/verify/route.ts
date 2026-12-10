import { NextRequest } from "next/server";
import { getDb, getOrderByNumber } from "@/lib/db";
import { getRazorpayConfig, signRazorpayPayload, verifyRazorpaySignature } from "@/lib/razorpay";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_number,
      sandbox_confirm,
    } = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      order_number?: string;
      sandbox_confirm?: boolean;
    };

    if (!razorpay_order_id) {
      return jsonError("Missing razorpay_order_id", 400);
    }

    const config = getRazorpayConfig();
    let paymentId = razorpay_payment_id || "";
    let signature = razorpay_signature || "";

    if (!config.isConfigured && sandbox_confirm) {
      paymentId = paymentId || `pay_shra_${Date.now().toString(36)}`;
      signature = signRazorpayPayload(razorpay_order_id, paymentId);
    }

    if (!paymentId || !signature) {
      return jsonError("Incomplete payment verification payload", 400);
    }

    const isValid = verifyRazorpaySignature(razorpay_order_id, paymentId, signature);
    if (!isValid) {
      return jsonError("Payment signature verification failed", 400);
    }

    if (order_number) {
      const db = getDb();
      db.prepare(
        `UPDATE orders SET payment_status = 'paid', razorpay_order_id = ?, razorpay_payment_id = ?, updated_at = CURRENT_TIMESTAMP
         WHERE order_number = ?`
      ).run(razorpay_order_id, paymentId, order_number);
    }

    const updated = order_number ? getOrderByNumber(order_number) : null;
    return jsonOk({ verified: true, payment_id: paymentId, signature, order: updated });
  } catch (err) {
    return jsonError("Payment verification error", 500, String(err));
  }
}
