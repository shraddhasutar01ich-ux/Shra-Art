import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AUTH_COOKIE_NAME, hashPassword, signAuthToken } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-helpers";
import type { User } from "@/lib/types";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(8, "Please enter a valid phone number").optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid signup details", 400);
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return jsonError("An account with this email already exists. Please log in.", 409);
    }

    const result = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, 'customer')`
      )
      .run(
        parsed.data.name,
        email,
        hashPassword(parsed.data.password),
        parsed.data.phone || ""
      );

    const userId = Number(result.lastInsertRowid);
    const user: User = {
      id: userId,
      name: parsed.data.name,
      email,
      phone: parsed.data.phone || "",
      role: "customer",
      avatar_url: "",
      is_active: true,
      created_at: new Date().toISOString(),
    };

    db.prepare(
      `INSERT INTO notifications (user_id, title, body, type) VALUES (?, ?, ?, 'welcome')`
    ).run(
      userId,
      "Welcome to Shra Art!",
      "Enjoy 15% off your first handcrafted gift order with code WELCOME15."
    );

    const token = signAuthToken(user);
    const res = jsonOk({ user, token }, 201);
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch (err) {
    return jsonError("Failed to create account", 500, String(err));
  }
}
