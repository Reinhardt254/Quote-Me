import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "@lib/db";
import {
  libraryImage,
  quote,
  quoteBookmark,
  quoteLike,
  template,
  user,
} from "@lib/schema";
import { stripHtml } from "@lib/sanitize-html";

export function mapQuoteRow(row, extras = {}) {
  return {
    _id: row.quote.id,
    prompt: row.quote.prompt,
    author: row.quote.author || "",
    tag: row.quote.tag,
    image: row.quote.image || null,
    templateId: row.quote.templateId || null,
    aspectRatio: row.quote.aspectRatio || "1:1",
    styleConfig: row.quote.styleConfig || null,
    status: row.quote.status || "published",
    featured: Boolean(row.quote.featured),
    downloads: Number(row.quote.downloads || 0),
    createdAt: row.quote.createdAt,
    updatedAt: row.quote.updatedAt,
    likesCount: extras.likesCount ?? 0,
    liked: Boolean(extras.liked),
    bookmarked: Boolean(extras.bookmarked),
    template: row.template
      ? {
          id: row.template.id,
          name: row.template.name,
          slug: row.template.slug,
          layoutKey: row.template.layoutKey,
          category: row.template.category,
          description: row.template.description,
        }
      : null,
    creator: {
      _id: row.user.id,
      name: row.user.name,
      email: row.user.email,
      username: row.user.username,
      image: row.user.image,
      bio: row.user.bio || "",
    },
  };
}

async function hydrateQuoteExtras(rows, viewerUserId) {
  if (!rows.length) return [];
  const quoteIds = rows.map((r) => r.quote.id);

  const [likeCounts, viewerLikes, viewerBookmarks] = await Promise.all([
    db
      .select({
        quoteId: quoteLike.quoteId,
        count: sql`count(*)::int`,
      })
      .from(quoteLike)
      .where(inArray(quoteLike.quoteId, quoteIds))
      .groupBy(quoteLike.quoteId),
    viewerUserId
      ? db
          .select({ quoteId: quoteLike.quoteId })
          .from(quoteLike)
          .where(
            and(
              eq(quoteLike.userId, viewerUserId),
              inArray(quoteLike.quoteId, quoteIds)
            )
          )
      : Promise.resolve([]),
    viewerUserId
      ? db
          .select({ quoteId: quoteBookmark.quoteId })
          .from(quoteBookmark)
          .where(
            and(
              eq(quoteBookmark.userId, viewerUserId),
              inArray(quoteBookmark.quoteId, quoteIds)
            )
          )
      : Promise.resolve([]),
  ]);

  const likeMap = new Map(likeCounts.map((r) => [r.quoteId, Number(r.count)]));
  const likedSet = new Set(viewerLikes.map((r) => r.quoteId));
  const bookmarkedSet = new Set(viewerBookmarks.map((r) => r.quoteId));

  return rows.map((row) =>
    mapQuoteRow(row, {
      likesCount: likeMap.get(row.quote.id) || 0,
      liked: likedSet.has(row.quote.id),
      bookmarked: bookmarkedSet.has(row.quote.id),
    })
  );
}

export async function listQuotes({
  userId,
  includeDrafts = false,
  featuredOnly = false,
  status,
  tag,
  templateId,
  q,
  sort = "newest",
  viewerUserId = null,
  page,
  pageSize,
} = {}) {
  const conditions = [];
  if (userId) {
    conditions.push(eq(quote.userId, userId));
  }
  if (status === "published" || status === "draft") {
    conditions.push(eq(quote.status, status));
  } else if (!includeDrafts) {
    conditions.push(eq(quote.status, "published"));
  }
  if (featuredOnly) {
    conditions.push(eq(quote.featured, true));
  }
  if (templateId) {
    conditions.push(eq(quote.templateId, templateId));
  }

  const base = db
    .select({
      quote,
      user,
      template,
    })
    .from(quote)
    .innerJoin(user, eq(quote.userId, user.id))
    .leftJoin(template, eq(quote.templateId, template.id));

  const query = conditions.length ? base.where(and(...conditions)) : base;
  const rows = await query.orderBy(desc(quote.createdAt));

  let items = await hydrateQuoteExtras(rows, viewerUserId);

  if (tag) {
    const target = tag.replace(/^#/, "").trim().toLowerCase();
    items = items.filter(
      (item) => item.tag.replace(/^#/, "").trim().toLowerCase() === target
    );
  }

  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    items = items.filter((item) => {
      const promptText = stripHtml(item.prompt || "").toLowerCase();
      return (
        promptText.includes(term) ||
        item.author?.toLowerCase().includes(term) ||
        item.tag?.toLowerCase().includes(term) ||
        item.creator?.username?.toLowerCase().includes(term) ||
        item.template?.name?.toLowerCase().includes(term)
      );
    });
  }

  if (sort === "liked") {
    items.sort((a, b) => b.likesCount - a.likesCount);
  } else if (sort === "downloaded") {
    items.sort((a, b) => b.downloads - a.downloads);
  }

  if (page != null || pageSize != null) {
    const safePageSize = Math.min(Math.max(Number(pageSize) || 12, 1), 48);
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / safePageSize) || 1);
    const safePage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
    const start = (safePage - 1) * safePageSize;
    return {
      items: items.slice(start, start + safePageSize),
      page: safePage,
      pageSize: safePageSize,
      total,
      totalPages,
    };
  }

  return items;
}

export async function getQuoteById(id, viewerUserId = null) {
  const rows = await db
    .select({
      quote,
      user,
      template,
    })
    .from(quote)
    .innerJoin(user, eq(quote.userId, user.id))
    .leftJoin(template, eq(quote.templateId, template.id))
    .where(eq(quote.id, id))
    .limit(1);

  if (!rows[0]) return null;
  const [hydrated] = await hydrateQuoteExtras(rows, viewerUserId);
  return hydrated;
}

export async function createQuote({
  id,
  userId,
  prompt,
  author,
  tag,
  image,
  templateId,
  aspectRatio,
  styleConfig,
  status,
  featured,
}) {
  const [created] = await db
    .insert(quote)
    .values({
      id,
      userId,
      prompt,
      author: author || null,
      tag,
      image: image || null,
      templateId: templateId || null,
      aspectRatio: aspectRatio || "1:1",
      styleConfig: styleConfig || null,
      status: status === "draft" ? "draft" : "published",
      featured: Boolean(featured),
    })
    .returning();

  return getQuoteById(created.id, userId);
}

export async function updateQuote({
  id,
  prompt,
  author,
  tag,
  image,
  templateId,
  aspectRatio,
  styleConfig,
  status,
  featured,
  viewerUserId = null,
}) {
  const values = {
    updatedAt: new Date(),
  };

  if (prompt !== undefined) values.prompt = prompt;
  if (author !== undefined) values.author = author || null;
  if (tag !== undefined) values.tag = tag;
  if (image !== undefined) values.image = image || null;
  if (templateId !== undefined) values.templateId = templateId || null;
  if (aspectRatio !== undefined) values.aspectRatio = aspectRatio || "1:1";
  if (styleConfig !== undefined) values.styleConfig = styleConfig || null;
  if (status !== undefined) {
    values.status = status === "draft" ? "draft" : "published";
  }
  if (featured !== undefined) values.featured = Boolean(featured);

  const [updated] = await db
    .update(quote)
    .set(values)
    .where(eq(quote.id, id))
    .returning();

  return updated ? getQuoteById(id, viewerUserId) : null;
}

export async function deleteQuote(id) {
  const [deleted] = await db
    .delete(quote)
    .where(eq(quote.id, id))
    .returning({ id: quote.id });

  return Boolean(deleted);
}

export async function getQuoteOwnerId(id) {
  const rows = await db
    .select({ userId: quote.userId })
    .from(quote)
    .where(eq(quote.id, id))
    .limit(1);

  return rows[0]?.userId || null;
}

export async function toggleQuoteLike({ userId, quoteId }) {
  const existing = await db
    .select({ id: quoteLike.id })
    .from(quoteLike)
    .where(and(eq(quoteLike.userId, userId), eq(quoteLike.quoteId, quoteId)))
    .limit(1);

  let liked = false;
  if (existing[0]) {
    await db.delete(quoteLike).where(eq(quoteLike.id, existing[0].id));
    liked = false;
  } else {
    await db.insert(quoteLike).values({
      id: randomUUID(),
      userId,
      quoteId,
    });
    liked = true;
  }

  const [{ count }] = await db
    .select({ count: sql`count(*)::int` })
    .from(quoteLike)
    .where(eq(quoteLike.quoteId, quoteId));

  return { liked, likesCount: Number(count || 0) };
}

export async function toggleQuoteBookmark({ userId, quoteId }) {
  const existing = await db
    .select({ id: quoteBookmark.id })
    .from(quoteBookmark)
    .where(
      and(eq(quoteBookmark.userId, userId), eq(quoteBookmark.quoteId, quoteId))
    )
    .limit(1);

  if (existing[0]) {
    await db.delete(quoteBookmark).where(eq(quoteBookmark.id, existing[0].id));
    return { bookmarked: false };
  }

  await db.insert(quoteBookmark).values({
    id: randomUUID(),
    userId,
    quoteId,
  });
  return { bookmarked: true };
}

export async function incrementQuoteDownloads(quoteId) {
  const [updated] = await db
    .update(quote)
    .set({
      downloads: sql`${quote.downloads} + 1`,
    })
    .where(eq(quote.id, quoteId))
    .returning({ downloads: quote.downloads });

  return updated ? Number(updated.downloads) : null;
}

export async function listBookmarkedQuotes(userId) {
  const rows = await db
    .select({
      quote,
      user,
      template,
    })
    .from(quoteBookmark)
    .innerJoin(quote, eq(quoteBookmark.quoteId, quote.id))
    .innerJoin(user, eq(quote.userId, user.id))
    .leftJoin(template, eq(quote.templateId, template.id))
    .where(eq(quoteBookmark.userId, userId))
    .orderBy(desc(quoteBookmark.createdAt));

  return hydrateQuoteExtras(rows, userId);
}

export async function getPlatformStats() {
  const [
    [quoteCounts],
    [templateCounts],
    [imageCounts],
    [userCounts],
    [likeCounts],
    topTagsRows,
  ] = await Promise.all([
    db
      .select({
        total: sql`count(*)::int`,
        published: sql`count(*) filter (where ${quote.status} = 'published')::int`,
        drafts: sql`count(*) filter (where ${quote.status} = 'draft')::int`,
        downloads: sql`coalesce(sum(${quote.downloads}), 0)::int`,
      })
      .from(quote),
    db
      .select({
        total: sql`count(*)::int`,
        active: sql`count(*) filter (where ${template.active} = true)::int`,
      })
      .from(template),
    db.select({ total: sql`count(*)::int` }).from(libraryImage),
    db.select({ total: sql`count(*)::int` }).from(user),
    db.select({ total: sql`count(*)::int` }).from(quoteLike),
    db
      .select({
        tag: sql`lower(trim(leading '#' from ${quote.tag}))`,
        count: sql`count(*)::int`,
      })
      .from(quote)
      .where(eq(quote.status, "published"))
      .groupBy(sql`lower(trim(leading '#' from ${quote.tag}))`)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
  ]);

  return {
    quotes: Number(quoteCounts?.total || 0),
    publishedQuotes: Number(quoteCounts?.published || 0),
    draftQuotes: Number(quoteCounts?.drafts || 0),
    downloads: Number(quoteCounts?.downloads || 0),
    templates: Number(templateCounts?.total || 0),
    activeTemplates: Number(templateCounts?.active || 0),
    images: Number(imageCounts?.total || 0),
    users: Number(userCounts?.total || 0),
    likes: Number(likeCounts?.total || 0),
    topTags: topTagsRows.map((r) => ({
      tag: String(r.tag || "").trim(),
      count: Number(r.count || 0),
    })),
  };
}
