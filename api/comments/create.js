// api/comments/create.js
import { db } from "../../db/index.js";
import { comments, notes, activityLogs } from "../../db/schema.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, sql } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Login untuk berkomentar", 401);
    }

    const { noteId, content } = await request.json();

    if (!noteId || !content) {
      return errorResponse("Data tidak lengkap");
    }

    if (content.trim().length < 1) {
      return errorResponse("Komentar tidak boleh kosong");
    }

    if (content.length > 500) {
      return errorResponse("Komentar maksimal 500 karakter");
    }

    // Check if note exists
    const [note] = await db
      .select({ id: notes.id })
      .from(notes)
      .where(eq(notes.id, noteId))
      .limit(1);

    if (!note) {
      return errorResponse("Catatan tidak ditemukan", 404);
    }

    // Create comment
    const [comment] = await db
      .insert(comments)
      .values({
        noteId,
        authorId: user.id,
        content: content.trim(),
      })
      .returning();

    // Update note comment count
    await db
      .update(notes)
      .set({
        commentsCount: sql`${notes.commentsCount} + 1`,
      })
      .where(eq(notes.id, noteId));

    // Log activity
    await db.insert(activityLogs).values({
      userId: user.id,
      action: "comment",
      targetType: "note",
      targetId: noteId,
      metadata: JSON.stringify({ commentId: comment.id }),
    });

    return jsonResponse(
      {
        comment: {
          ...comment,
          author: {
            id: user.id,
            name: user.name,
            avatar: null,
          },
        },
      },
      201
    );
  } catch (error) {
    console.error("Create comment error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
