// api/notes/[id].js
import { db } from "../../db/index.js";
import { notes, users, noteLikes } from "../../db/schema.js";
import { getUserFromRequest } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { eq, and } from "drizzle-orm";

export default async function handler(request) {
  const url = new URL(request.url);
  const id = url.pathname.split("/").pop();

  if (request.method === "GET") {
    return getNote(request, id);
  } else if (request.method === "PUT") {
    return updateNote(request, id);
  } else if (request.method === "DELETE") {
    return deleteNote(request, id);
  }

  return errorResponse("Method not allowed", 405);
}

async function getNote(request, id) {
  try {
    const url = new URL(request.url);
    const visitorId = url.searchParams.get("visitor");

    const [note] = await db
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
        updatedAt: notes.updatedAt,
        authorId: notes.authorId,
        author: {
          id: users.id,
          name: users.name,
          avatar: users.avatar,
        },
      })
      .from(notes)
      .leftJoin(users, eq(notes.authorId, users.id))
      .where(eq(notes.id, id))
      .limit(1);

    if (!note) {
      return errorResponse("Catatan tidak ditemukan", 404);
    }

    // Check if visitor has liked/disliked
    let userReaction = null;
    if (visitorId) {
      const [like] = await db
        .select({ isLike: noteLikes.isLike })
        .from(noteLikes)
        .where(
          and(eq(noteLikes.noteId, id), eq(noteLikes.visitorId, visitorId))
        )
        .limit(1);

      if (like) {
        userReaction = like.isLike ? "like" : "dislike";
      }
    }

    return jsonResponse({
      note: { ...note, userReaction },
    });
  } catch (error) {
    console.error("Get note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

async function updateNote(request, id) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    // Check if note exists and user owns it
    const [note] = await db
      .select({ authorId: notes.authorId })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);

    if (!note) {
      return errorResponse("Catatan tidak ditemukan", 404);
    }

    if (note.authorId !== user.id && user.role !== "admin") {
      return errorResponse("Forbidden", 403);
    }

    const { title, subject, description, imageUrl } = await request.json();

    const updateData = { updatedAt: new Date() };
    if (title) updateData.title = title;
    if (subject) updateData.subject = subject;
    if (description !== undefined) updateData.description = description;
    if (imageUrl) updateData.imageUrl = imageUrl;

    const [updated] = await db
      .update(notes)
      .set(updateData)
      .where(eq(notes.id, id))
      .returning();

    return jsonResponse({ note: updated });
  } catch (error) {
    console.error("Update note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

async function deleteNote(request, id) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const [note] = await db
      .select({ authorId: notes.authorId })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);

    if (!note) {
      return errorResponse("Catatan tidak ditemukan", 404);
    }

    if (note.authorId !== user.id && user.role !== "admin") {
      return errorResponse("Forbidden", 403);
    }

    await db.delete(notes).where(eq(notes.id, id));

    return jsonResponse({ success: true });
  } catch (error) {
    console.error("Delete note error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
