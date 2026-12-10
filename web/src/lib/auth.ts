import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { User } from "./types";

const JWT_SECRET = process.env.JWT_SECRET || "shra-art-dev-secret-change-in-production-2026";
export const AUTH_COOKIE_NAME = "shra_art_token";

export interface AuthTokenPayload {
  userId: number;
  email: string;
  role: "customer" | "admin";
  name: string;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signAuthToken(user: Pick<User, "id" | "email" | "role" | "name">): string {
  const payload: AuthTokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "14d" });
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
  } catch {
    return null;
  }
}

export async function getAuthFromRequest(req?: NextRequest): Promise<AuthTokenPayload | null> {
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      const parsed = verifyAuthToken(token);
      if (parsed) return parsed;
    }
    const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (cookieToken) {
      return verifyAuthToken(cookieToken);
    }
    return null;
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!cookieToken) return null;
  return verifyAuthToken(cookieToken);
}
