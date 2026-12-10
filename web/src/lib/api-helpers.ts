import { NextRequest, NextResponse } from "next/server";
import { getAuthFromRequest } from "./auth";
import { getUserById } from "./db";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export async function requireUser(req: NextRequest) {
  const auth = await getAuthFromRequest(req);
  if (!auth) return null;
  const user = getUserById(auth.userId);
  if (!user || !user.is_active) return null;
  return user;
}

export async function requireAdmin(req: NextRequest) {
  const user = await requireUser(req);
  if (!user || user.role !== "admin") return null;
  return user;
}
