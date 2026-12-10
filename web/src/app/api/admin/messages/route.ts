import { NextRequest } from "next/server";
import { getDb, listContactMessages } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  return jsonOk({ messages: listContactMessages() });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);
  const { id, status } = (await req.json()) as { id?: number; status?: string };
  if (!id) return jsonError("Message id required", 400);
  const db = getDb();
  db.prepare("UPDATE contact_messages SET status = ? WHERE id = ?").run(status || "replied", Number(id));
  return jsonOk({ messages: listContactMessages() });
}
