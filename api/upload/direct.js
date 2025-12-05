// api/upload/direct.js
import { put } from "@vercel/blob";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return errorResponse("File tidak ditemukan");
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return errorResponse("File harus berupa gambar");
    }

    // Validate size (4MB)
    if (file.size > 4 * 1024 * 1024) {
      return errorResponse("Ukuran file maksimal 4MB");
    }

    // Generate unique filename
    const ext = file.name.split(".").pop();
    const filename = `notes/${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}.${ext}`;

    // Upload to Vercel Blob
    const blob = await put(filename, file, {
      access: "public",
      addRandomSuffix: false,
    });

    return jsonResponse({ url: blob.url });
  } catch (error) {
    console.error("Upload error:", error);
    return errorResponse("Gagal upload file", 500);
  }
}

export const config = {
  runtime: "edge",
};
