import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb, listUserAddresses } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

const addressSchema = z.object({
  full_name: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pincode: z.string().trim().min(5).max(10),
  label: z.string().trim().optional().default("Home"),
  is_default: z.boolean().optional().default(false),
});

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  return jsonOk({ addresses: listUserAddresses(user.id) });
}

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);

  const body = await req.json();
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid address", 400);
  }

  const db = getDb();
  if (parsed.data.is_default) {
    db.prepare("UPDATE addresses SET is_default = 0 WHERE user_id = ?").run(user.id);
  }
  const existingCount = (
    db.prepare("SELECT COUNT(*) as c FROM addresses WHERE user_id = ?").get(user.id) as { c: number }
  ).c;
  const isDefault = parsed.data.is_default || existingCount === 0 ? 1 : 0;

  db.prepare(
    `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, label, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    user.id,
    parsed.data.full_name,
    parsed.data.phone,
    parsed.data.line1,
    parsed.data.line2,
    parsed.data.city,
    parsed.data.state,
    parsed.data.pincode,
    parsed.data.label,
    isDefault
  );

  return jsonOk({ addresses: listUserAddresses(user.id) }, 201);
}
