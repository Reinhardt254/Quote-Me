import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "@lib/db";
import { collection, collectionQuote, quote, template, user } from "@lib/schema";
import { mapQuoteRow } from "@lib/quotes";

export async function listUserCollections(userId) {
  const rows = await db
    .select()
    .from(collection)
    .where(eq(collection.userId, userId))
    .orderBy(desc(collection.updatedAt));

  if (!rows.length) return [];

  const ids = rows.map((r) => r.id);
  const counts = await db
    .select({
      collectionId: collectionQuote.collectionId,
      count: sql`count(*)::int`,
    })
    .from(collectionQuote)
    .where(inArray(collectionQuote.collectionId, ids))
    .groupBy(collectionQuote.collectionId);

  const countMap = new Map(counts.map((c) => [c.collectionId, Number(c.count)]));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description || "",
    quoteCount: countMap.get(r.id) || 0,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function getCollectionWithQuotes(collectionId, userId) {
  const [col] = await db
    .select()
    .from(collection)
    .where(and(eq(collection.id, collectionId), eq(collection.userId, userId)))
    .limit(1);

  if (!col) return null;

  const quoteRows = await db
    .select({
      quote,
      user,
      template,
    })
    .from(collectionQuote)
    .innerJoin(quote, eq(collectionQuote.quoteId, quote.id))
    .innerJoin(user, eq(quote.userId, user.id))
    .leftJoin(template, eq(quote.templateId, template.id))
    .where(eq(collectionQuote.collectionId, collectionId))
    .orderBy(desc(collectionQuote.createdAt));

  return {
    id: col.id,
    name: col.name,
    description: col.description || "",
    createdAt: col.createdAt,
    updatedAt: col.updatedAt,
    quotes: quoteRows.map((row) => mapQuoteRow(row)),
  };
}

export async function createCollection({ userId, name, description }) {
  const [created] = await db
    .insert(collection)
    .values({
      id: randomUUID(),
      userId,
      name: name.trim(),
      description: description?.trim() || null,
    })
    .returning();

  return {
    id: created.id,
    name: created.name,
    description: created.description || "",
    quoteCount: 0,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  };
}

export async function updateCollection({ id, userId, name, description }) {
  const values = { updatedAt: new Date() };
  if (name !== undefined) values.name = name.trim();
  if (description !== undefined) values.description = description?.trim() || null;

  const [updated] = await db
    .update(collection)
    .set(values)
    .where(and(eq(collection.id, id), eq(collection.userId, userId)))
    .returning();

  return updated || null;
}

export async function deleteCollection({ id, userId }) {
  const [deleted] = await db
    .delete(collection)
    .where(and(eq(collection.id, id), eq(collection.userId, userId)))
    .returning({ id: collection.id });

  return Boolean(deleted);
}

export async function addQuoteToCollection({ collectionId, userId, quoteId }) {
  const [col] = await db
    .select({ id: collection.id })
    .from(collection)
    .where(and(eq(collection.id, collectionId), eq(collection.userId, userId)))
    .limit(1);

  if (!col) return null;

  const existing = await db
    .select({ id: collectionQuote.id })
    .from(collectionQuote)
    .where(
      and(
        eq(collectionQuote.collectionId, collectionId),
        eq(collectionQuote.quoteId, quoteId)
      )
    )
    .limit(1);

  if (!existing[0]) {
    await db.insert(collectionQuote).values({
      id: randomUUID(),
      collectionId,
      quoteId,
    });
  }

  await db
    .update(collection)
    .set({ updatedAt: new Date() })
    .where(eq(collection.id, collectionId));

  return { ok: true };
}

export async function removeQuoteFromCollection({
  collectionId,
  userId,
  quoteId,
}) {
  const [col] = await db
    .select({ id: collection.id })
    .from(collection)
    .where(and(eq(collection.id, collectionId), eq(collection.userId, userId)))
    .limit(1);

  if (!col) return null;

  await db
    .delete(collectionQuote)
    .where(
      and(
        eq(collectionQuote.collectionId, collectionId),
        eq(collectionQuote.quoteId, quoteId)
      )
    );

  return { ok: true };
}
