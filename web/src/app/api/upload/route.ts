import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { jsonOk, jsonError } from "@/lib/api-helpers";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "customers");
    const folder = folderRaw === "products" || folderRaw === "banners" ? folderRaw : "customers";

    if (!file || !(file instanceof File)) {
      return jsonError("Please select an image file to upload.", 400);
    }

    const ext = ALLOWED_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return jsonError("Only JPG, PNG, and WebP images are supported.", 400);
    }

    if (file.size > 5 * 1024 * 1024) {
      return jsonError("Image must be 5 MB or smaller.", 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

    if (!isServerless) {
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const fullPath = path.join(uploadDir, filename);
        fs.writeFileSync(fullPath, bytes);

        return jsonOk({
          url: `/uploads/${folder}/${filename}`,
          filename,
          size: file.size,
          mimeType: file.type,
        });
      } catch {
        // Fall through to inline data URL on read-only filesystems
      }
    }

    const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
    return jsonOk({
      url: dataUrl,
      filename,
      size: file.size,
      mimeType: file.type,
    });
  } catch (err) {
    return jsonError("Failed to upload image", 500, String(err));
  }
}
