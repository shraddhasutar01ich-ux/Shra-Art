import { getDb } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
    return jsonOk({ ok: true, products: Number(row.count), timestamp: new Date().toISOString() });
  } catch (err) {
    return jsonError("Database health check failed", 500, String(err));
  }
}
