// api/admin/stats.js
import { db } from "../../db/index.js";
import { users, notes, comments, activityLogs } from "../../db/schema.js";
import { requireAdmin } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { sql, desc, eq } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const { user, error, status } = await requireAdmin(request);
    if (error) {
      return errorResponse(error, status);
    }

    // Get counts
    const [userCount] = await db
      .select({ count: sql`count(*)` })
      .from(users)
      .where(eq(users.role, "murid"));

    const [noteCount] = await db.select({ count: sql`count(*)` }).from(notes);

    const [commentCount] = await db
      .select({ count: sql`count(*)` })
      .from(comments);

    // Get total likes
    const [likeStats] = await db
      .select({
        totalLikes: sql`sum(${notes.likesCount})`,
        totalDislikes: sql`sum(${notes.dislikesCount})`,
      })
      .from(notes);

    // Get recent activity logs
    const recentLogs = await db
      .select({
        id: activityLogs.id,
        action: activityLogs.action,
        targetType: activityLogs.targetType,
        metadata: activityLogs.metadata,
        createdAt: activityLogs.createdAt,
        user: {
          id: users.id,
          name: users.name,
        },
      })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .orderBy(desc(activityLogs.createdAt))
      .limit(20);

    // Get top notes
    const topNotes = await db
      .select({
        id: notes.id,
        title: notes.title,
        subject: notes.subject,
        likesCount: notes.likesCount,
        commentsCount: notes.commentsCount,
        author: {
          name: users.name,
        },
      })
      .from(notes)
      .leftJoin(users, eq(notes.authorId, users.id))
      .orderBy(desc(notes.likesCount))
      .limit(5);

    // Get recent notes
    const recentNotes = await db
      .select({
        id: notes.id,
        title: notes.title,
        subject: notes.subject,
        createdAt: notes.createdAt,
        author: {
          name: users.name,
        },
      })
      .from(notes)
      .leftJoin(users, eq(notes.authorId, users.id))
      .orderBy(desc(notes.createdAt))
      .limit(5);

    return jsonResponse({
      stats: {
        totalUsers: Number(userCount.count),
        totalNotes: Number(noteCount.count),
        totalComments: Number(commentCount.count),
        totalLikes: Number(likeStats.totalLikes) || 0,
        totalDislikes: Number(likeStats.totalDislikes) || 0,
      },
      recentLogs,
      topNotes,
      recentNotes,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
