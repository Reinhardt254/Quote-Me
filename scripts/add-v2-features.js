const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  const text = fs.readFileSync(envPath, "utf8");
  const values = {};

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    values[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }

  return values;
}

async function main() {
  const env = loadEnv();
  const client = new Client({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 10000,
  });

  await client.connect();

  await client.query(`
    ALTER TABLE "user"
    ADD COLUMN IF NOT EXISTS "bio" text;

    ALTER TABLE "user"
    ADD COLUMN IF NOT EXISTS "brand_kit" jsonb;

    ALTER TABLE "library_image"
    ADD COLUMN IF NOT EXISTS "category" text DEFAULT 'general' NOT NULL;

    ALTER TABLE "template"
    ADD COLUMN IF NOT EXISTS "category" text DEFAULT 'minimal' NOT NULL;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "author" text;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "aspect_ratio" text DEFAULT '1:1' NOT NULL;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "style_config" jsonb;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'published' NOT NULL;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "featured" boolean DEFAULT false NOT NULL;

    ALTER TABLE "quote"
    ADD COLUMN IF NOT EXISTS "downloads" integer DEFAULT 0 NOT NULL;

    CREATE TABLE IF NOT EXISTS "collection" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "name" text NOT NULL,
      "description" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "collection_quote" (
      "id" text PRIMARY KEY NOT NULL,
      "collection_id" text NOT NULL REFERENCES "collection"("id") ON DELETE CASCADE,
      "quote_id" text NOT NULL REFERENCES "quote"("id") ON DELETE CASCADE,
      "created_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "quote_like" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "quote_id" text NOT NULL REFERENCES "quote"("id") ON DELETE CASCADE,
      "created_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "quote_bookmark" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "quote_id" text NOT NULL REFERENCES "quote"("id") ON DELETE CASCADE,
      "created_at" timestamp DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "collection_userId_idx" ON "collection" ("user_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "collection_quote_unique_idx" ON "collection_quote" ("collection_id", "quote_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "quote_like_unique_idx" ON "quote_like" ("user_id", "quote_id");
    CREATE INDEX IF NOT EXISTS "quote_like_quoteId_idx" ON "quote_like" ("quote_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "quote_bookmark_unique_idx" ON "quote_bookmark" ("user_id", "quote_id");
    CREATE INDEX IF NOT EXISTS "quote_bookmark_userId_idx" ON "quote_bookmark" ("user_id");
  `);

  console.log("v2 features migrated");
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
