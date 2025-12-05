// api/auth/register.js
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "../../db/schema.js";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

export const config = { runtime: "edge" };

export default async function handler(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await request.json();
    const { username, name, password } = body;

    // Validation
    if (!username || !name || !password) {
      return Response.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return Response.json(
        { error: "Username minimal 3 karakter" },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9_]+$/.test(username.toLowerCase())) {
      return Response.json(
        { error: "Username hanya boleh huruf, angka, dan underscore" },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return Response.json(
        { error: "Nama minimal 2 karakter" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password minimal 6 karakter" },
        { status: 400 }
      );
    }

    // Database connection
    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql);

    // Check if username exists
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username.toLowerCase()))
      .limit(1);

    if (existing) {
      return Response.json(
        { error: "Username sudah dipakai" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        username: username.toLowerCase(),
        name: name.trim(),
        password: hashedPassword,
        role: "murid",
        email: null,
      })
      .returning();

    // Generate JWT
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const token = await new SignJWT({
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      role: newUser.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(secret);

    // Return user data
    const { password: _, ...userData } = newUser;

    return new Response(
      JSON.stringify({
        success: true,
        user: userData,
      }),
      {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${
            60 * 60 * 24 * 7
          }`,
        },
      }
    );
  } catch (error) {
    console.error("Register error:", error);
    return Response.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
