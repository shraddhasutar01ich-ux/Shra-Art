import { NextRequest } from "next/server";
import { getDb, listUserAddresses } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const { id } = await context.params;
  const addrId = Number(id);
  const body = (await req.json()) as Record<string, unknown>;

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM addresses WHERE id = ? AND user_id = ?")
    .get(addrId, user.id) as Record<string, unknown> | undefined;
  if (!existing) return jsonError("Address not found", 404);

  if (body.is_default) {
    db.prepare("UPDATE addresses SET is_default = 0 WHERE user_id = ?").run(user.id);
  }

  db.prepare(
    `UPDATE addresses SET
      full_name = ?, phone = ?, line1 = ?, line2 = ?, city = ?, state = ?, pincode = ?, label = ?, is_default = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    String(body.full_name ?? existing.full_name),
    String(body.phone ?? existing.phone),
    String(body.line1 ?? existing.line1),
    String(body.line2 ?? existing.line2),
    String(body.city ?? existing.city),
    String(body.state ?? existing.state),
    String(body.pincode ?? existing.pincode),
    String(body.label ?? existing.label),
    body.is_default !== undefined ? (body.is_default ? 1 : 0) : Number(existing.is_default),
    addrId,
    user.id
  );

  return jsonOk({ addresses: listUserAddresses(user.id) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM addresses WHERE id = ? AND user_id = ?").run(Number(id), user.id);
  return jsonOk({ addresses: listUserAddresses(user.id) });
}
