import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AUTH_COOKIE_NAME, signAuthToken, verifyPassword } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-helpers";
import type { User } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid login details", 400);
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as Record<string, unknown> | undefined;

    if (!row || !row.password_hash || !verifyPassword(parsed.data.password, String(row.password_hash))) {
      return jsonError("Invalid email or password", 401);
    }

    if (!row.is_active) {
      return jsonError("Your account has been suspended. Please contact support.", 403);
    }

    const user: User = {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      role: row.role === "admin" ? "admin" : "customer",
      avatar_url: String(row.avatar_url ?? ""),
      is_active: Boolean(row.is_active),
      created_at: String(row.created_at),
    };

    const token = signAuthToken(user);
    const res = jsonOk({ user, token });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch (err) {
    return jsonError("Login failed", 500, String(err));
  }
}
