import { NextRequest } from "next/server";
import { getDb, listUserNotifications } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonOk({ notifications: [] });
  return jsonOk({ notifications: listUserNotifications(user.id) });
}

export async function PATCH(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) return jsonError("Authentication required", 401);
  const db = getDb();
  db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(user.id);
  return jsonOk({ notifications: listUserNotifications(user.id) });
}
