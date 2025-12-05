// api/comments/index.js (updated)
import { db } from "../../db/index.js";
import { comments, users, commentLikes } from "../../db/schema.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, desc, and, inArray } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const url = new URL(request.url);
    const noteId = url.searchParams.get("noteId");
    const visitorId = url.searchParams.get("visitor");

    if (!noteId) {
      return errorResponse("Note ID required");
    }

    // Get comments with author info
    const result = await db
      .select({
        id: comments.id,
        content: comments.content,
        likesCount: comments.likesCount,
        dislikesCount: comments.dislikesCount,
        createdAt: comments.createdAt,
        author: {
          id: users.id,
          name: users.name,
          avatar: users.avatar,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.noteId, noteId))
      .orderBy(desc(comments.createdAt));

    // Get user reactions if visitorId provided
    let commentsWithReactions = result;

    if (visitorId && result.length > 0) {
      const commentIds = result.map((c) => c.id);

      const reactions = await db
        .select({
          commentId: commentLikes.commentId,
          isLike: commentLikes.isLike,
        })
        .from(commentLikes)
        .where(
          and(
            eq(commentLikes.visitorId, visitorId),
            inArray(commentLikes.commentId, commentIds)
          )
        );

      const reactionMap = {};
      reactions.forEach((r) => {
        reactionMap[r.commentId] = r.isLike ? "like" : "dislike";
      });

      commentsWithReactions = result.map((c) => ({
        ...c,
        userReaction: reactionMap[c.id] || null,
      }));
    }

    return jsonResponse({ comments: commentsWithReactions });
  } catch (error) {
    console.error("Get comments error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
