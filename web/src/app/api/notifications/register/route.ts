import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const user = await requireUser(req);
  const { token, platform } = (await req.json()) as { token?: string; platform?: string };
  if (!token) return jsonError("Push token is required", 400);

  const db = getDb();
  db.prepare(
    `INSERT INTO push_tokens (user_id, token, platform) VALUES (?, ?, ?)
     ON CONFLICT(token) DO UPDATE SET user_id = excluded.user_id, platform = excluded.platform`
  ).run(user?.id ?? null, token, platform || "expo");

  return jsonOk({ registered: true });
}
