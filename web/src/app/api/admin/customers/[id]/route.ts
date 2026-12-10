import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const { is_active } = (await req.json()) as { is_active?: boolean };
  if (Number(id) === admin.id) {
    return jsonError("You cannot disable your own admin account.", 400);
  }

  const db = getDb();
  db.prepare("UPDATE users SET is_active = ? WHERE id = ?").run(is_active ? 1 : 0, Number(id));
  return jsonOk({ ok: true });
}
