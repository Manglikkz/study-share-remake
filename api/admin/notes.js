// api/admin/notes.js
import { db } from "../../db/index.js";
import { notes, users } from "../../db/schema.js";
import { requireAdmin } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { desc, eq, sql } from "drizzle-orm";

export default async function handler(request) {
  const { error, status } = await requireAdmin(request);
  if (error) {
    return errorResponse(error, status);
  }

  if (request.method === "GET") {
    return getNotes(request);
  } else if (request.method === "DELETE") {
    return deleteNote(request);
  }

  return errorResponse("Method not allowed", 405);
}

async function getNotes(request) {
  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const limit = parseInt(url.searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    const result = await db
      .select({
        id: notes.id,
        title: notes.title,
        subject: notes.subject,
        imageUrl: notes.imageUrl,
        likesCount: notes.likesCount,
        dislikesCount: notes.dislikesCount,
        commentsCount: notes.commentsCount,
        createdAt: notes.createdAt,
        author: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(notes)
      .leftJoin(users, eq(notes.authorId, users.id))
      .orderBy(desc(notes.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await db.select({ count: sql`count(*)` }).from(notes);

    return jsonResponse({
      notes: result,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
    });
  } catch (error) {
    console.error("Get admin notes error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

async function deleteNote(request) {
  try {
    const { noteId } = await request.json();

    if (!noteId) {
      return errorResponse("Note ID required");
    }

    await db.delete(notes).where(eq(notes.id, noteId));

    return jsonResponse({ success: true });
  } catch (error) {
    console.error("Delete note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
