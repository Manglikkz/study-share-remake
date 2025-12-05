// api/auth/me.js
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "../../db/schema.js";
import { eq } from "drizzle-orm";
import { jwtVerify } from "jose";

export const config = { runtime: "edge" };

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(";").forEach((cookie) => {
    const [name, ...rest] = cookie.split("=");
    cookies[name.trim()] = rest.join("=").trim();
  });

  return cookies;
}

export default async function handler(request) {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const cookieHeader = request.headers.get("cookie");
    const cookies = parseCookies(cookieHeader);
    const token = cookies["auth_token"];

    if (!token) {
      return Response.json({ user: null });
    }

    // Verify JWT
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    let payload;
    try {
      const result = await jwtVerify(token, secret);
      payload = result.payload;
    } catch {
      return Response.json({ user: null });
    }

    // Get fresh user data
    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql);

    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        role: users.role,
        avatar: users.avatar,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, payload.id))
      .limit(1);

    return Response.json({ user: user || null });
  } catch (error) {
    console.error("Get me error:", error);
    return Response.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
