// api/upload/presign.js
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";

// Simple upload handler - stores to Vercel Blob or returns direct URL
// For production, integrate with Uploadthing or Cloudinary

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const { filename, contentType, size } = await request.json();

    // Validate
    if (!contentType?.startsWith("image/")) {
      return errorResponse("File harus berupa gambar");
    }

    const maxSize = 4 * 1024 * 1024; // 4MB
    if (size > maxSize) {
      return errorResponse("Ukuran file maksimal 4MB");
    }

    // Generate unique filename
    const ext = filename.split(".").pop();
    const uniqueName = `${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}.${ext}`;

    // For Vercel Blob Storage
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { put } = await import("@vercel/blob");

      // Return client upload URL
      return jsonResponse({
        uploadUrl: `/api/upload/direct`,
        fileUrl: `pending`, // Will be set after upload
        filename: uniqueName,
      });
    }

    // Fallback: Use Uploadthing
    if (process.env.UPLOADTHING_SECRET) {
      // Return uploadthing endpoint
      return jsonResponse({
        uploadUrl: "/api/uploadthing",
        method: "uploadthing",
        filename: uniqueName,
      });
    }

    // Development fallback: Accept base64
    return jsonResponse({
      method: "base64",
      filename: uniqueName,
    });
  } catch (error) {
    console.error("Presign error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
