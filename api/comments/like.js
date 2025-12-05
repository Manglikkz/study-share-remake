// api/comments/like.js
import { db } from "../../db/index.js";
import { comments, commentLikes } from "../../db/schema.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, and } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const { commentId, visitorId, isLike } = await request.json();

    if (!commentId || !visitorId || typeof isLike !== "boolean") {
      return errorResponse("Data tidak valid");
    }

    // Check if comment exists
    const [comment] = await db
      .select({
        id: comments.id,
        likesCount: comments.likesCount,
        dislikesCount: comments.dislikesCount,
      })
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment) {
      return errorResponse("Komentar tidak ditemukan", 404);
    }

    const user = await getUserFromRequest(request);

    // Check existing reaction
    const [existing] = await db
      .select()
      .from(commentLikes)
      .where(
        and(
          eq(commentLikes.commentId, commentId),
          eq(commentLikes.visitorId, visitorId)
        )
      )
      .limit(1);

    let newLikesCount = comment.likesCount;
    let newDislikesCount = comment.dislikesCount;
    let action = null;

    if (existing) {
      if (existing.isLike === isLike) {
        // Remove reaction
        await db.delete(commentLikes).where(eq(commentLikes.id, existing.id));

        if (isLike) {
          newLikesCount -= 1;
        } else {
          newDislikesCount -= 1;
        }
        action = "removed";
      } else {
        // Change reaction
        await db
          .update(commentLikes)
          .set({ isLike, userId: user?.id || null })
          .where(eq(commentLikes.id, existing.id));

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
      await db.insert(commentLikes).values({
        commentId,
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

    // Update comment counts
    await db
      .update(comments)
      .set({
        likesCount: newLikesCount,
        dislikesCount: newDislikesCount,
      })
      .where(eq(comments.id, commentId));

    return jsonResponse({
      likesCount: newLikesCount,
      dislikesCount: newDislikesCount,
      userReaction: action === "removed" ? null : isLike ? "like" : "dislike",
    });
  } catch (error) {
    console.error("Like comment error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
