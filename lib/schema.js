import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  username: text("username"),
  role: text("role").default("user").notNull(),
  bio: text("bio"),
  brandKit: jsonb("brand_kit"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)]
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

export const libraryImage = pgTable("library_image", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  category: text("category").default("general").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const template = pgTable(
  "template",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    layoutKey: text("layout_key").notNull(),
    category: text("category").default("minimal").notNull(),
    description: text("description").notNull(),
    active: boolean("active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    defaultImageId: text("default_image_id").references(() => libraryImage.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("template_slug_idx").on(table.slug)]
);

export const quote = pgTable(
  "quote",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    author: text("author"),
    tag: text("tag").notNull(),
    image: text("image"),
    templateId: text("template_id").references(() => template.id, {
      onDelete: "set null",
    }),
    aspectRatio: text("aspect_ratio").default("1:1").notNull(),
    styleConfig: jsonb("style_config"),
    status: text("status").default("published").notNull(),
    featured: boolean("featured").default(false).notNull(),
    downloads: integer("downloads").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("quote_userId_idx").on(table.userId),
    index("quote_templateId_idx").on(table.templateId),
  ]
);

export const collection = pgTable(
  "collection",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("collection_userId_idx").on(table.userId)]
);

export const collectionQuote = pgTable(
  "collection_quote",
  {
    id: text("id").primaryKey(),
    collectionId: text("collection_id")
      .notNull()
      .references(() => collection.id, { onDelete: "cascade" }),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("collection_quote_unique_idx").on(
      table.collectionId,
      table.quoteId
    ),
  ]
);

export const quoteLike = pgTable(
  "quote_like",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("quote_like_unique_idx").on(table.userId, table.quoteId),
    index("quote_like_quoteId_idx").on(table.quoteId),
  ]
);

export const quoteBookmark = pgTable(
  "quote_bookmark",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("quote_bookmark_unique_idx").on(table.userId, table.quoteId),
    index("quote_bookmark_userId_idx").on(table.userId),
  ]
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  quotes: many(quote),
  collections: many(collection),
  likes: many(quoteLike),
  bookmarks: many(quoteBookmark),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const libraryImageRelations = relations(libraryImage, ({ many }) => ({
  templates: many(template),
}));

export const templateRelations = relations(template, ({ one, many }) => ({
  defaultImage: one(libraryImage, {
    fields: [template.defaultImageId],
    references: [libraryImage.id],
  }),
  quotes: many(quote),
}));

export const quoteRelations = relations(quote, ({ one, many }) => ({
  creator: one(user, {
    fields: [quote.userId],
    references: [user.id],
  }),
  template: one(template, {
    fields: [quote.templateId],
    references: [template.id],
  }),
  likes: many(quoteLike),
  bookmarks: many(quoteBookmark),
  collectionItems: many(collectionQuote),
}));

export const collectionRelations = relations(collection, ({ one, many }) => ({
  owner: one(user, {
    fields: [collection.userId],
    references: [user.id],
  }),
  items: many(collectionQuote),
}));

export const collectionQuoteRelations = relations(
  collectionQuote,
  ({ one }) => ({
    collection: one(collection, {
      fields: [collectionQuote.collectionId],
      references: [collection.id],
    }),
    quote: one(quote, {
      fields: [collectionQuote.quoteId],
      references: [quote.id],
    }),
  })
);

export const quoteLikeRelations = relations(quoteLike, ({ one }) => ({
  user: one(user, {
    fields: [quoteLike.userId],
    references: [user.id],
  }),
  quote: one(quote, {
    fields: [quoteLike.quoteId],
    references: [quote.id],
  }),
}));

export const quoteBookmarkRelations = relations(quoteBookmark, ({ one }) => ({
  user: one(user, {
    fields: [quoteBookmark.userId],
    references: [user.id],
  }),
  quote: one(quote, {
    fields: [quoteBookmark.quoteId],
    references: [quote.id],
  }),
}));

export const schema = {
  user,
  session,
  account,
  verification,
  libraryImage,
  template,
  quote,
  collection,
  collectionQuote,
  quoteLike,
  quoteBookmark,
  userRelations,
  sessionRelations,
  accountRelations,
  libraryImageRelations,
  templateRelations,
  quoteRelations,
  collectionRelations,
  collectionQuoteRelations,
  quoteLikeRelations,
  quoteBookmarkRelations,
};
