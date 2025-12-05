// api/notes/index.js
import { db } from "../../db/index.js";
import { notes, users } from "../../db/schema.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, desc, asc, sql } from "drizzle-orm";

export default async function handler(request) {
  if (request.method !== "GET") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const limit = parseInt(url.searchParams.get("limit")) || 12;
    const sort = url.searchParams.get("sort") || "terbaru"; // terbaru, terlama, top
    const subject = url.searchParams.get("subject");
    const search = url.searchParams.get("search");
    const authorId = url.searchParams.get("author");

    const offset = (page - 1) * limit;

    // Build query
    let query = db
      .select({
        id: notes.id,
        title: notes.title,
        subject: notes.subject,
        imageUrl: notes.imageUrl,
        description: notes.description,
        likesCount: notes.likesCount,
        dislikesCount: notes.dislikesCount,
        commentsCount: notes.commentsCount,
        createdAt: notes.createdAt,
        author: {
          id: users.id,
          name: users.name,
          avatar: users.avatar,
        },
      })
      .from(notes)
      .leftJoin(users, eq(notes.authorId, users.id));

    // Filters
    const conditions = [];

    if (subject) {
      conditions.push(eq(notes.subject, subject));
    }

    if (authorId) {
      conditions.push(eq(notes.authorId, authorId));
    }

    if (search) {
      conditions.push(sql`${notes.title} ILIKE ${"%" + search + "%"}`);
    }

    if (conditions.length > 0) {
      query = query.where(sql`${sql.join(conditions, sql` AND `)}`);
    }

    // Sorting
    switch (sort) {
      case "top":
        query = query.orderBy(desc(notes.likesCount));
        break;
      case "terlama":
        query = query.orderBy(asc(notes.createdAt));
        break;
      case "terbaru":
      default:
        query = query.orderBy(desc(notes.createdAt));
    }

    // Pagination
    query = query.limit(limit).offset(offset);

    const result = await query;

    // Get total count for pagination
    let countQuery = db.select({ count: sql`count(*)` }).from(notes);

    if (conditions.length > 0) {
      countQuery = countQuery.where(sql`${sql.join(conditions, sql` AND `)}`);
    }

    const [{ count }] = await countQuery;
    const totalPages = Math.ceil(Number(count) / limit);

    return jsonResponse({
      notes: result,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error("Get notes error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
