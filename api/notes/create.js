// api/notes/create.js
import { db } from "../../db/index.js";
import { notes, activityLogs } from "../../db/schema.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";

const validSubjects = [
  "b_arab",
  "nahwu",
  "shorof",
  "tahfidz",
  "aqidah",
  "fiqih",
  "hadits",
  "adab_akhlaq",
  "b_inggris",
  "mtk",
  "bootcamp",
];

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const { title, subject, description, imageUrl } = await request.json();

    // Validation
    if (!title || !subject || !imageUrl) {
      return errorResponse("Judul, mata pelajaran, dan foto wajib diisi");
    }

    if (title.length < 3) {
      return errorResponse("Judul minimal 3 karakter");
    }

    if (!validSubjects.includes(subject)) {
      return errorResponse("Mata pelajaran tidak valid");
    }

    // Create note
    const [note] = await db
      .insert(notes)
      .values({
        title: title.trim(),
        subject,
        description: description?.trim() || null,
        imageUrl,
        authorId: user.id,
      })
      .returning();

    // Log activity
    await db.insert(activityLogs).values({
      userId: user.id,
      action: "create_note",
      targetType: "note",
      targetId: note.id,
      metadata: JSON.stringify({ title: note.title }),
    });

    return jsonResponse({ note }, 201);
  } catch (error) {
    console.error("Create note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
