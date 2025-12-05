// db/schema.js
import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  uuid,
  pgEnum,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", ["admin", "murid"]);

export const subjectEnum = pgEnum("subject", [
  "b_arab",
  "nahwu",
  "shorof",
  "tahfidz",
  "aqidah",
  "fiqih",
  "hadits",
  "adab_akhlaq",
  "b_inggris",
  "mtk",
  "bootcamp",
]);

// Users table - EMAIL NOW NULLABLE, USERNAME UNIQUE
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(), // Login pake username
  name: text("name").notNull(), // Display name
  password: text("password").notNull(),
  role: userRoleEnum("role").default("murid").notNull(),
  email: text("email"), // Nullable, ga dipake
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Notes table
export const notes = pgTable("notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  subject: subjectEnum("subject").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
  authorId: uuid("author_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  likesCount: integer("likes_count").default(0).notNull(),
  dislikesCount: integer("dislikes_count").default(0).notNull(),
  commentsCount: integer("comments_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Note likes
export const noteLikes = pgTable("note_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  noteId: uuid("note_id")
    .references(() => notes.id, { onDelete: "cascade" })
    .notNull(),
  visitorId: text("visitor_id").notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  isLike: boolean("is_like").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comments table
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  noteId: uuid("note_id")
    .references(() => notes.id, { onDelete: "cascade" })
    .notNull(),
  authorId: uuid("author_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  content: text("content").notNull(),
  likesCount: integer("likes_count").default(0).notNull(),
  dislikesCount: integer("dislikes_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comment likes
export const commentLikes = pgTable("comment_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  commentId: uuid("comment_id")
    .references(() => comments.id, { onDelete: "cascade" })
    .notNull(),
  visitorId: text("visitor_id").notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  isLike: boolean("is_like").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Activity logs
export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: uuid("target_id"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
