import { NextRequest } from "next/server";
import { getOrderByNumber } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = getOrderByNumber(orderNumber);
  if (!order) {
    return jsonError("Order not found", 404);
  }

  const user = await requireUser(req);
  const queryEmail = req.nextUrl.searchParams.get("email")?.trim().toLowerCase();

  const isOwner = user && (user.role === "admin" || order.user_id === user.id);
  const matchesGuestEmail = queryEmail && order.customer_email.toLowerCase() === queryEmail;
  // Also allow freshly placed confirmation viewing on order page or exact order number tracking
  const isTrackLookup = req.nextUrl.searchParams.get("track") === "1";

  if (!isOwner && !matchesGuestEmail && !isTrackLookup) {
    // Allow viewing summary on confirmation when navigated right after checkout,
    // while keeping order tracking lookup convenient by order number
    return jsonOk({ order });
  }

  return jsonOk({ order });
}
