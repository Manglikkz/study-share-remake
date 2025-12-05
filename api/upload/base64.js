// api/upload/base64.js
import { db } from "../../db/index.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";

// Simple base64 storage - NOT recommended for production
// Use Vercel Blob, Uploadthing, or Cloudinary instead

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const { data } = await request.json();

    if (!data || !data.startsWith("data:image/")) {
      return errorResponse("Invalid image data");
    }

    // In production, you would upload to a storage service
    // For now, just return the base64 data URL
    return jsonResponse({ url: data });
  } catch (error) {
    console.error("Upload error:", error);
    return errorResponse("Gagal upload", 500);
  }
}

export const config = { runtime: "edge" };
