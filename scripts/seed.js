// scripts/seed.js
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import { users } from "../db/schema.js";

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

async function seed() {
  console.log("🌱 Seeding database...");

  const hashedPassword = await bcrypt.hash("admin123", 10);

  await db
    .insert(users)
    .values({
      username: "admin",
      name: "Administrator",
      password: hashedPassword,
      role: "admin",
      email: null,
    })
    .onConflictDoNothing();

  console.log("✅ Admin account created!");
  console.log("👤 Username: admin");
  console.log("🔑 Password: admin123");
  console.log("");
  console.log("⚠️  Jangan lupa ganti password setelah login!");

  process.exit(0);
}

seed().catch(console.error);
