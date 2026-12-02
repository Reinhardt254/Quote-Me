import { desc, eq, sql } from "drizzle-orm";
import { db } from "@lib/db";
import { quote, user } from "@lib/schema";

export async function getUserProfileById(id) {
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      username: user.username,
      role: user.role,
      bio: user.bio,
      brandKit: user.brandKit,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, id))
    .limit(1);

  return row || null;
}

export async function getUserByUsername(username) {
  const normalized = (username || "").trim().toLowerCase();
  if (!normalized) return null;

  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
      username: user.username,
      bio: user.bio,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(sql`lower(${user.username}) = ${normalized}`)
    .limit(1);

  return row || null;
}

export async function updateUserProfile(userId, { name, username, bio, brandKit }) {
  const values = { updatedAt: new Date() };
  if (typeof name === "string" && name.trim()) values.name = name.trim();
  if (typeof username === "string" && username.trim()) {
    values.username = username
      .trim()
      .replace(/^@/, "")
      .replace(/[^a-zA-Z0-9._-]/g, "")
      .toLowerCase();
  }
  if (bio !== undefined) {
    values.bio = typeof bio === "string" ? bio.trim().slice(0, 280) : null;
  }
  if (brandKit !== undefined) {
    values.brandKit = brandKit && typeof brandKit === "object" ? brandKit : null;
  }

  const [updated] = await db
    .update(user)
    .set(values)
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      username: user.username,
      role: user.role,
      bio: user.bio,
      brandKit: user.brandKit,
    });

  return updated || null;
}

export async function listUsersForAdmin() {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      username: user.username,
      role: user.role,
      bio: user.bio,
      createdAt: user.createdAt,
      quoteCount: sql`(select count(*)::int from "quote" where "quote"."user_id" = "user"."id")`,
    })
    .from(user)
    .orderBy(desc(user.createdAt));

  return rows.map((row) => ({
    ...row,
    quoteCount: Number(row.quoteCount || 0),
  }));
}

export async function updateUserRole(userId, role) {
  const normalized = role === "admin" ? "admin" : "user";
  const [updated] = await db
    .update(user)
    .set({ role: normalized, updatedAt: new Date() })
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
    });

  return updated || null;
}
