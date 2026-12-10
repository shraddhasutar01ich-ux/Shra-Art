import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, getProductBySlugOrId, listProducts } from "@/lib/db";
import { slugify } from "@/lib/format";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

const productCreateSchema = z.object({
  name: z.string().trim().min(2),
  sku: z.string().trim().optional(),
  description: z.string().trim().min(5),
  short_description: z.string().trim().optional().default(""),
  category_id: z.number().int().positive(),
  subcategory_id: z.number().int().positive(),
  price_inr: z.number().min(0).default(0),
  discount_price_inr: z.number().min(0).nullable().optional(),
  stock: z.number().int().min(0).default(10),
  images: z.array(z.string()).min(1),
  sizes: z.array(z.string()).default(["Standard"]),
  colors: z.array(z.string()).default(["Blush Pink"]),
  occasions: z.array(z.string()).default(["Birthday"]),
  is_customizable: z.boolean().default(true),
  allow_photo_upload: z.boolean().default(true),
  custom_prompt_label: z.string().default("Name / Text on Gift"),
  is_best_seller: z.boolean().default(false),
  is_new_arrival: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  prep_days: z.number().int().min(1).max(30).default(2),
});

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  const products = listProducts({ includeInactive: true });
  return jsonOk({ products });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const body = await req.json();
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid product details", 400);
  }

  const d = parsed.data;
  const db = getDb();
  const baseSlug = slugify(d.name) || `gift-${Date.now()}`;
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const sku = d.sku?.trim() || `SA-${Date.now().toString().slice(-6)}`;

  const res = db
    .prepare(
      `INSERT INTO products (
        name, slug, sku, description, short_description, category_id, subcategory_id,
        price_inr, discount_price_inr, stock, images_json, sizes_json, colors_json, occasions_json,
        is_customizable, allow_photo_upload, custom_prompt_label, is_best_seller, is_new_arrival,
        is_featured, is_active, prep_days
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.name,
      slug,
      sku,
      d.description,
      d.short_description,
      d.category_id,
      d.subcategory_id,
      d.price_inr,
      d.discount_price_inr ?? null,
      d.stock,
      JSON.stringify(d.images),
      JSON.stringify(d.sizes),
      JSON.stringify(d.colors),
      JSON.stringify(d.occasions),
      d.is_customizable ? 1 : 0,
      d.allow_photo_upload ? 1 : 0,
      d.custom_prompt_label,
      d.is_best_seller ? 1 : 0,
      d.is_new_arrival ? 1 : 0,
      d.is_featured ? 1 : 0,
      d.is_active ? 1 : 0,
      d.prep_days
    );

  const product = getProductBySlugOrId(Number(res.lastInsertRowid));
  return jsonOk({ product }, 201);
}
