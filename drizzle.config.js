// drizzle.config.js
import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.js",
  out: "./drizzle",
  dialect: "postgresql", // ganti driver → dialect
  dbCredentials: {
    url: process.env.DATABASE_URL, // ganti connectionString → url
  },
});
