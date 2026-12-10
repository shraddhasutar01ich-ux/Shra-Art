import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { jsonOk, jsonError } from "@/lib/api-helpers";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().optional().default(""),
  occasion: z.string().trim().optional().default(""),
  message: z.string().trim().min(8, "Please share a short message about your gift request"),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid contact submission", 400);
  }

  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO contact_messages (name, email, phone, occasion, message) VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      parsed.data.name,
      parsed.data.email,
      parsed.data.phone,
      parsed.data.occasion,
      parsed.data.message
    );

  return jsonOk(
    {
      ok: true,
      id: Number(res.lastInsertRowid),
      message: "Thank you for reaching out! Our studio team will reply within 24 hours.",
    },
    201
  );
}
