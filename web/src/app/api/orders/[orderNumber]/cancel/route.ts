import { NextRequest } from "next/server";
import { getDb, getOrderByNumber } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const user = await requireUser(req);
  const { orderNumber } = await context.params;
  const { reason, email } = (await req.json()) as { reason?: string; email?: string };

  const order = getOrderByNumber(orderNumber);
  if (!order) return jsonError("Order not found", 404);

  const authorized =
    (user && (user.role === "admin" || order.user_id === user.id)) ||
    (email && order.customer_email.toLowerCase() === email.trim().toLowerCase());
  if (!authorized) {
    return jsonError("You are not authorized to cancel this order.", 403);
  }

  if (["Shipped", "Delivered", "Cancelled"].includes(order.order_status)) {
    return jsonError(`Orders with status "${order.order_status}" cannot be cancelled.`, 400);
  }

  const cleanReason = String(reason || "").trim() || "Customer requested cancellation";
  const db = getDb();
  db.prepare(
    `UPDATE orders
     SET order_status = 'Cancellation Requested', cancellation_status = 'requested',
         cancellation_reason = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(cleanReason, order.id);

  if (order.user_id) {
    db.prepare(
      `INSERT INTO notifications (user_id, title, body, type) VALUES (?, ?, ?, 'order')`
    ).run(
      order.user_id,
      `Cancellation Requested (${order.order_number})`,
      `We received your cancellation request and our studio team is reviewing it.`
    );
  }

  return jsonOk({ order: getOrderByNumber(orderNumber) });
}
