import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.is_active, u.created_at,
              COUNT(o.id) as order_count,
              COALESCE(SUM(CASE WHEN o.order_status != 'Cancelled' THEN o.total_inr ELSE 0 END), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY u.id
       ORDER BY u.id DESC`
    )
    .all() as Record<string, unknown>[];

  const customers = rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone ?? ""),
    role: String(r.role),
    is_active: Boolean(r.is_active),
    created_at: String(r.created_at),
    order_count: Number(r.order_count),
    total_spent: Number(r.total_spent),
  }));

  return jsonOk({ customers });
}
