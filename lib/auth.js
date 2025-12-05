// lib/auth.js
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { parse } from "cookie";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);
const COOKIE_NAME = "auth_token";

// Hash password
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// Verify password
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Generate JWT
export async function generateToken(user) {
  return new SignJWT({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

// Verify JWT
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

// Get user from request
export async function getUserFromRequest(request) {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookies = parse(cookieHeader);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;

  return verifyToken(token);
}

// Create auth cookie
export function createAuthCookie(token) {
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

// Clear auth cookie
export function clearAuthCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

// Middleware helper - check if user is authenticated
export async function requireAuth(request) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }
  return { user };
}

// Middleware helper - check if user is admin
export async function requireAdmin(request) {
  const { user, error, status } = await requireAuth(request);
  if (error) return { error, status };

  if (user.role !== "admin") {
    return { error: "Forbidden", status: 403 };
  }
  return { user };
}
