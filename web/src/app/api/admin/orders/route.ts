import { NextRequest } from "next/server";
import { listAllOrders } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ orders: listAllOrders() });
}
