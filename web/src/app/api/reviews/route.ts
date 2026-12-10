import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, listReviews } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

const reviewSchema = z.object({
  product_id: z.number().int().positive(),
  author_name: z.string().trim().min(2),
  author_city: z.string().trim().optional().default(""),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Please share a few words about your gift"),
  photo_url: z.string().trim().optional().default(""),
});

export async function GET(req: NextRequest) {
  const pid = req.nextUrl.searchParams.get("productId");
  const reviews = listReviews({
    productId: pid ? Number(pid) : undefined,
  });
  return jsonOk({ reviews });
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid review data", 400);
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO reviews (product_id, user_id, author_name, author_city, rating, comment, photo_url, is_featured, is_approved)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1)`
  ).run(
    parsed.data.product_id,
    user?.id ?? null,
    parsed.data.author_name,
    parsed.data.author_city,
    parsed.data.rating,
    parsed.data.comment,
    parsed.data.photo_url
  );

  const stats = db
    .prepare(
      `SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ? AND is_approved = 1`
    )
    .get(parsed.data.product_id) as { avg_r: number | null; cnt: number };

  if (stats && stats.cnt > 0) {
    db.prepare(`UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?`).run(
      Number((stats.avg_r ?? 4.8).toFixed(1)),
      Number(stats.cnt),
      parsed.data.product_id
    );
  }

  return jsonOk(
    { reviews: listReviews({ productId: parsed.data.product_id }) },
    201
  );
}
