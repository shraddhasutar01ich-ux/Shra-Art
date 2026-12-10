import { NextRequest } from "next/server";
import { getDb, listAllBanners } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ banners: listAllBanners() });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const b = (await req.json()) as {
    title?: string;
    subtitle?: string;
    cta_text?: string;
    cta_link?: string;
    image_url?: string;
    badge_text?: string;
    is_active?: boolean;
  };
  if (!b.title?.trim() || !b.image_url?.trim()) {
    return jsonError("Title and banner image URL are required", 400);
  }

  const db = getDb();
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM banners").get() as { m: number }
  ).m;

  db.prepare(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image_url, badge_text, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    b.title.trim(),
    b.subtitle?.trim() || "",
    b.cta_text?.trim() || "Shop Now",
    b.cta_link?.trim() || "/shop",
    b.image_url.trim(),
    b.badge_text?.trim() || "Made with Love",
    b.is_active !== false ? 1 : 0,
    Number(maxOrder) + 1
  );

  return jsonOk({ banners: listAllBanners() }, 201);
}
