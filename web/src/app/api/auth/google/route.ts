import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AUTH_COOKIE_NAME, signAuthToken } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-helpers";
import type { User } from "@/lib/types";

const googleSchema = z.object({
  idToken: z.string().optional(),
  email: z.string().email().optional(),
  name: z.string().optional(),
  googleId: z.string().optional(),
  avatarUrl: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = googleSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Invalid Google sign-in payload", 400);
    }

    let email = parsed.data.email?.toLowerCase() || "";
    let name = parsed.data.name || "";
    let googleId = parsed.data.googleId || "";
    let avatarUrl = parsed.data.avatarUrl || "";

    const configuredClientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

    if (parsed.data.idToken) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(parsed.data.idToken)}`
      );
      if (!verifyRes.ok) {
        return jsonError("Invalid Google ID token", 401);
      }
      const tokenInfo = (await verifyRes.json()) as {
        aud?: string;
        email?: string;
        name?: string;
        sub?: string;
        picture?: string;
      };
      if (configuredClientId && tokenInfo.aud !== configuredClientId) {
        return jsonError("Google Client ID mismatch", 401);
      }
      email = (tokenInfo.email || "").toLowerCase();
      name = tokenInfo.name || email.split("@")[0] || "Shra Art Guest";
      googleId = tokenInfo.sub || "";
      avatarUrl = tokenInfo.picture || "";
    } else if (configuredClientId) {
      return jsonError("Google ID token is required when Google OAuth is configured.", 400);
    } else {
      // Development fallback when GOOGLE_CLIENT_ID is not yet configured in .env
      if (!email) {
        email = "priya.google@shraart.in";
        name = name || "Priya (Google Account)";
        googleId = googleId || "google-dev-1610";
      }
    }

    if (!email) {
      return jsonError("Unable to retrieve Google account email", 400);
    }

    const db = getDb();
    let row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as Record<string, unknown> | undefined;

    if (!row) {
      const ins = db
        .prepare(
          `INSERT INTO users (name, email, google_id, avatar_url, role) VALUES (?, ?, ?, ?, 'customer')`
        )
        .run(name || "Shra Art Customer", email, googleId, avatarUrl);
      row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(ins.lastInsertRowid)) as Record<string, unknown>;
    } else if (!row.google_id && googleId) {
      db.prepare("UPDATE users SET google_id = ?, avatar_url = COALESCE(NULLIF(avatar_url, ''), ?) WHERE id = ?").run(
        googleId,
        avatarUrl,
        Number(row.id)
      );
      row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(row.id)) as Record<string, unknown>;
    }

    if (!row.is_active) {
      return jsonError("Account is disabled", 403);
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
    return jsonError("Google authentication failed", 500, String(err));
  }
}
