// api/notes/like.js
import { db } from "../../db/index.js";
import { notes, noteLikes, activityLogs } from "../../db/schema.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, and, sql } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const { noteId, visitorId, isLike } = await request.json();

    if (!noteId || !visitorId || typeof isLike !== "boolean") {
      return errorResponse("Data tidak valid");
    }

    // Check if note exists
    const [note] = await db
      .select({
        id: notes.id,
        likesCount: notes.likesCount,
        dislikesCount: notes.dislikesCount,
      })
      .from(notes)
      .where(eq(notes.id, noteId))
      .limit(1);

    if (!note) {
      return errorResponse("Catatan tidak ditemukan", 404);
    }

    // Get user if logged in
    const user = await getUserFromRequest(request);

    // Check existing reaction
    const [existing] = await db
      .select()
      .from(noteLikes)
      .where(
        and(eq(noteLikes.noteId, noteId), eq(noteLikes.visitorId, visitorId))
      )
      .limit(1);

    let newLikesCount = note.likesCount;
    let newDislikesCount = note.dislikesCount;
    let action = null;

    if (existing) {
      if (existing.isLike === isLike) {
        // Remove reaction (toggle off)
        await db.delete(noteLikes).where(eq(noteLikes.id, existing.id));

        if (isLike) {
          newLikesCount -= 1;
        } else {
          newDislikesCount -= 1;
        }
        action = "removed";
      } else {
        // Change reaction
        await db
          .update(noteLikes)
          .set({ isLike, userId: user?.id || null })
          .where(eq(noteLikes.id, existing.id));

        if (isLike) {
          newLikesCount += 1;
          newDislikesCount -= 1;
        } else {
          newLikesCount -= 1;
          newDislikesCount += 1;
        }
        action = "changed";
      }
    } else {
      // New reaction
      await db.insert(noteLikes).values({
        noteId,
        visitorId,
        userId: user?.id || null,
        isLike,
      });

      if (isLike) {
        newLikesCount += 1;
      } else {
        newDislikesCount += 1;
      }
      action = "added";
    }

    // Update note counts
    await db
      .update(notes)
      .set({
        likesCount: newLikesCount,
        dislikesCount: newDislikesCount,
      })
      .where(eq(notes.id, noteId));

    // Log activity if user is logged in
    if (user && action === "added") {
      await db.insert(activityLogs).values({
        userId: user.id,
        action: isLike ? "like_note" : "dislike_note",
        targetType: "note",
        targetId: noteId,
      });
    }

    return jsonResponse({
      likesCount: newLikesCount,
      dislikesCount: newDislikesCount,
      userReaction: action === "removed" ? null : isLike ? "like" : "dislike",
    });
  } catch (error) {
    console.error("Like note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
