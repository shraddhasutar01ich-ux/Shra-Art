import { NextRequest } from "next/server";
import { getDb, listReviews } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const b = (await req.json()) as { is_approved?: boolean; is_featured?: boolean };
  const db = getDb();
  const existing = db.prepare("SELECT * FROM reviews WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Review not found", 404);

  db.prepare("UPDATE reviews SET is_approved = ?, is_featured = ? WHERE id = ?").run(
    b.is_approved !== undefined ? (b.is_approved ? 1 : 0) : Number(existing.is_approved),
    b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : Number(existing.is_featured),
    Number(id)
  );

  return jsonOk({ reviews: listReviews({ includeHidden: true }) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM reviews WHERE id = ?").run(Number(id));
  return jsonOk({ reviews: listReviews({ includeHidden: true }) });
}
