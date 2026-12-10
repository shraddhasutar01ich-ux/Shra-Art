import { NextRequest } from "next/server";
import { getDb, listAllBanners } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const { id } = await context.params;
  const b = (await req.json()) as Record<string, unknown>;
  const db = getDb();
  const existing = db.prepare("SELECT * FROM banners WHERE id = ?").get(Number(id)) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return jsonError("Banner not found", 404);

  db.prepare(
    `UPDATE banners SET title = ?, subtitle = ?, cta_text = ?, cta_link = ?, image_url = ?, badge_text = ?, is_active = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    String(b.title ?? existing.title),
    String(b.subtitle ?? existing.subtitle),
    String(b.cta_text ?? existing.cta_text),
    String(b.cta_link ?? existing.cta_link),
    String(b.image_url ?? existing.image_url),
    String(b.badge_text ?? existing.badge_text),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active),
    Number(b.sort_order ?? existing.sort_order),
    Number(id)
  );

  return jsonOk({ banners: listAllBanners() });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM banners WHERE id = ?").run(Number(id));
  return jsonOk({ banners: listAllBanners() });
}
