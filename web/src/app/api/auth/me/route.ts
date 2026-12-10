import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { jsonOk, jsonError, requireUser } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) {
    return jsonOk({ user: null });
  }
  return jsonOk({ user });
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional().default(""),
  avatar_url: z.string().trim().max(500).optional().default(""),
});

export async function PATCH(req: NextRequest) {
  const user = await requireUser(req);
  if (!user) {
    return jsonError("Please log in to update your profile", 401);
  }
  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid profile details", 400);
  }

  const db = getDb();
  db.prepare("UPDATE users SET name = ?, phone = ?, avatar_url = ? WHERE id = ?").run(
    parsed.data.name,
    parsed.data.phone,
    parsed.data.avatar_url || user.avatar_url,
    user.id
  );

  return jsonOk({
    user: {
      ...user,
      name: parsed.data.name,
      phone: parsed.data.phone,
      avatar_url: parsed.data.avatar_url || user.avatar_url,
    },
  });
}
