import { NextRequest } from "next/server";
import { getDb, getStoreSettings } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ settings: getStoreSettings() });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const b = (await req.json()) as Record<string, unknown>;
  const db = getDb();
  const upsert = db.prepare("INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)");

  if (b.cod_enabled !== undefined) upsert.run("cod_enabled", b.cod_enabled ? "true" : "false");
  if (b.free_shipping_threshold !== undefined)
    upsert.run("free_shipping_threshold", String(Number(b.free_shipping_threshold)));
  if (b.shipping_charge_inr !== undefined)
    upsert.run("shipping_charge_inr", String(Number(b.shipping_charge_inr)));
  if (b.instagram_handle !== undefined)
    upsert.run("instagram_handle", String(b.instagram_handle));
  if (b.support_phone !== undefined) upsert.run("support_phone", String(b.support_phone));
  if (b.support_email !== undefined) upsert.run("support_email", String(b.support_email));

  return jsonOk({ settings: getStoreSettings() });
}
