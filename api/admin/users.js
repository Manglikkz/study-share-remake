// api/admin/users.js
import { db } from "../../db/index.js";
import { users, notes } from "../../db/schema.js";
import { requireAdmin } from "../../lib/auth.js";
import { jsonResponse, errorResponse } from "../../lib/utils.js";
import { desc, eq, sql, ne } from "drizzle-orm";

export default async function handler(request) {
  const { user, error, status } = await requireAdmin(request);
  if (error) {
    return errorResponse(error, status);
  }

  if (request.method === "GET") {
    return getUsers(request);
  } else if (request.method === "DELETE") {
    return deleteUser(request, user);
  }

  return errorResponse("Method not allowed", 405);
}

async function getUsers(request) {
  try {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const limit = parseInt(url.searchParams.get("limit")) || 20;
    const offset = (page - 1) * limit;

    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
        notesCount: sql`(SELECT count(*) FROM notes WHERE notes.author_id = users.id)`,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await db.select({ count: sql`count(*)` }).from(users);

    return jsonResponse({
      users: result,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

async function deleteUser(request, adminUser) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return errorResponse("User ID required");
    }

    // Prevent self-deletion
    if (userId === adminUser.id) {
      return errorResponse("Tidak bisa menghapus akun sendiri");
    }

    // Check if user exists
    const [targetUser] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return errorResponse("User tidak ditemukan", 404);
    }

    // Prevent deleting other admins
    if (targetUser.role === "admin") {
      return errorResponse("Tidak bisa menghapus admin lain");
    }

    // Delete user (cascade will delete notes, comments, etc)
    await db.delete(users).where(eq(users.id, userId));

    return jsonResponse({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return errorResponse("Terjadi kesalahan server", 500);
  }
}

export const config = { runtime: "edge" };
