import { NextRequest } from "next/server";
import { getDb, getOrderByNumber, getOrderItems } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const body = (await req.json()) as {
    order_status?: string;
    tracking_number?: string;
    payment_status?: string;
    cancellation_status?: "none" | "requested" | "approved" | "rejected";
  };

  const db = getDb();
  const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Order not found", 404);

  const prevStatus = String(existing.order_status);
  let nextStatus = body.order_status ?? prevStatus;
  let nextCancelStatus = body.cancellation_status ?? String(existing.cancellation_status);
  let nextPaymentStatus = body.payment_status ?? String(existing.payment_status);

  if (body.cancellation_status === "approved") {
    nextStatus = "Cancelled";
    if (nextPaymentStatus === "paid") nextPaymentStatus = "refunded";
  } else if (body.cancellation_status === "rejected" && prevStatus === "Cancellation Requested") {
    nextStatus = "Crafting";
  }

  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE orders SET
        order_status = ?, tracking_number = ?, payment_status = ?, cancellation_status = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(
      nextStatus,
      body.tracking_number ?? String(existing.tracking_number),
      nextPaymentStatus,
      nextCancelStatus,
      Number(id)
    );

    // Restock items if newly cancelled
    if (prevStatus !== "Cancelled" && nextStatus === "Cancelled") {
      const items = getOrderItems(Number(id));
      for (const item of items) {
        if (item.product_id) {
          db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(
            item.quantity,
            item.product_id
          );
        }
      }
    }

    if (existing.user_id && nextStatus !== prevStatus) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, body, type) VALUES (?, ?, ?, 'order')`
      ).run(
        Number(existing.user_id),
        `Order ${String(existing.order_number)} is now ${nextStatus}`,
        `Your Shra Art handmade gift order status updated to "${nextStatus}".`
      );
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    return jsonError("Failed to update order", 500, String(err));
  }

  return jsonOk({ order: getOrderByNumber(String(existing.order_number)) });
}
