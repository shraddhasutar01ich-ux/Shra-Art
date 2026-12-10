import { NextRequest } from "next/server";
import { calculateOrderTotals, type CheckoutLineInput } from "@/lib/checkout-helpers";
import { createRazorpayOrder } from "@/lib/razorpay";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      items?: CheckoutLineInput[];
      coupon_code?: string;
    };
    const totals = calculateOrderTotals(body.items ?? [], body.coupon_code);
    const receipt = `shra_${Date.now()}`;
    const razorpayOrder = await createRazorpayOrder(totals.total_inr, receipt);

    return jsonOk({
      razorpayOrder,
      totals: {
        subtotal_inr: totals.subtotal_inr,
        discount_inr: totals.discount_inr,
        shipping_inr: totals.shipping_inr,
        total_inr: totals.total_inr,
        coupon_code: totals.coupon_code,
      },
    });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Failed to initiate payment", 400);
  }
}
