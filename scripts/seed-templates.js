const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
const { randomUUID } = require("crypto");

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

const IMAGES = [
  {
    file: "library-01.jpg",
    title: "Warm sunrise",
    alt: "Soft golden light over a quiet landscape",
    category: "nature",
  },
  {
    file: "library-02.jpg",
    title: "City dusk",
    alt: "City skyline at dusk with warm tones",
    category: "urban",
  },
  {
    file: "library-03.jpg",
    title: "Ocean calm",
    alt: "Calm ocean water with soft blue hues",
    category: "nature",
  },
  {
    file: "library-04.jpg",
    title: "Forest path",
    alt: "Sunlit path through green trees",
    category: "nature",
  },
  {
    file: "library-05.jpg",
    title: "Desert dunes",
    alt: "Sand dunes under warm sunlight",
    category: "nature",
  },
  {
    file: "library-06.jpg",
    title: "Mountain mist",
    alt: "Misty mountains in soft light",
    category: "nature",
  },
  {
    file: "library-07.jpg",
    title: "Coffee table",
    alt: "Minimal coffee and notebook scene",
    category: "minimal",
  },
  {
    file: "library-08.jpg",
    title: "Abstract texture",
    alt: "Soft abstract textured background",
    category: "texture",
  },
  {
    file: "library-09.jpg",
    title: "Coastal horizon",
    alt: "Wide coastal view at golden hour",
    category: "nature",
  },
  {
    file: "library-10.jpg",
    title: "Evening architecture",
    alt: "Clean geometric city architecture",
    category: "urban",
  },
  {
    file: "library-11.jpg",
    title: "Botanical studio",
    alt: "Crisp botanical detail in soft light",
    category: "minimal",
  },
  {
    file: "library-12.jpg",
    title: "Nordic fjord",
    alt: "Quiet water framed by dark cliffs",
    category: "nature",
  },
  {
    file: "library-13.jpg",
    title: "Workspace desk",
    alt: "Minimal creator desk flatlay",
    category: "minimal",
  },
  {
    file: "library-14.jpg",
    title: "Floral petals",
    alt: "Warm floral close-up background",
    category: "texture",
  },
  {
    file: "library-15.jpg",
    title: "Canal twilight",
    alt: "European street canal at twilight",
    category: "urban",
  },
  {
    file: "library-16.jpg",
    title: "Highland light",
    alt: "Atmospheric hills under soft clouds",
    category: "texture",
  },
];

const TEMPLATES = [
  {
    slug: "classic",
    name: "Classic",
    layoutKey: "classic",
    category: "minimal",
    description: "White card, black type, orange rule, green tag",
    sortOrder: 1,
  },
  {
    slug: "gradient",
    name: "Gradient",
    layoutKey: "gradient",
    category: "bold",
    description: "Green-to-yellow wash behind the quote",
    sortOrder: 2,
  },
  {
    slug: "poster",
    name: "Poster",
    layoutKey: "poster",
    category: "bold",
    description: "Black field, white type, orange highlight",
    sortOrder: 3,
  },
  {
    slug: "overlay",
    name: "Overlay",
    layoutKey: "overlay",
    category: "photo",
    description: "Full-bleed photo with a dark scrim",
    sortOrder: 4,
  },
  {
    slug: "split",
    name: "Split",
    layoutKey: "split",
    category: "photo",
    description: "Photo beside the quote copy",
    sortOrder: 5,
  },
  {
    slug: "editorial",
    name: "Editorial",
    layoutKey: "editorial",
    category: "editorial",
    description: "Large quote, green kicker, thin orange frame",
    sortOrder: 6,
  },
  {
    slug: "social",
    name: "Social Note",
    layoutKey: "social",
    category: "social",
    description: "Creator handle card designed for X and Threads",
    sortOrder: 7,
  },
  {
    slug: "quotemark",
    name: "Quote Mark",
    layoutKey: "quotemark",
    category: "editorial",
    description: "Oversized quotation mark behind crisp serif typography",
    sortOrder: 8,
  },
  {
    slug: "polaroid",
    name: "Polaroid",
    layoutKey: "polaroid",
    category: "photo",
    description: "Warm instant-photo frame with caption below",
    sortOrder: 9,
  },
  {
    slug: "glass",
    name: "Glass Card",
    layoutKey: "glass",
    category: "photo",
    description: "Frosted translucent card floating over your photo",
    sortOrder: 10,
  },
  {
    slug: "brutalist",
    name: "Brutalist",
    layoutKey: "brutalist",
    category: "bold",
    description: "Heavy black frame with hard offset orange shadow",
    sortOrder: 11,
  },
  {
    slug: "duotone",
    name: "Duotone",
    layoutKey: "duotone",
    category: "photo",
    description: "Monochrome photo washed in brand orange & green",
    sortOrder: 12,
  },
  {
    slug: "magazine",
    name: "Magazine",
    layoutKey: "magazine",
    category: "editorial",
    description: "Warm paper layout with hairline rules and serif type",
    sortOrder: 13,
  },
  {
    slug: "accentbar",
    name: "Accent Bar",
    layoutKey: "accentbar",
    category: "minimal",
    description: "Clean LinkedIn-ready card with vertical accent bar",
    sortOrder: 14,
  },
];

async function main() {
  const env = loadEnv();
  const client = new Client({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 10000,
  });

  await client.connect();

  const imageIds = [];

  for (const image of IMAGES) {
    const url = `/library/${image.file}`;
    const existing = await client.query(
      `SELECT id FROM "library_image" WHERE url = $1 LIMIT 1`,
      [url]
    );

    if (existing.rows[0]) {
      await client.query(
        `UPDATE "library_image" SET title = $2, alt = $3, category = $4 WHERE id = $1`,
        [existing.rows[0].id, image.title, image.alt, image.category]
      );
      imageIds.push(existing.rows[0].id);
    } else {
      const id = randomUUID();
      await client.query(
        `
        INSERT INTO "library_image" ("id", "title", "url", "alt", "category")
        VALUES ($1, $2, $3, $4, $5)
        `,
        [id, image.title, url, image.alt, image.category]
      );
      imageIds.push(id);
    }
  }

  for (let i = 0; i < TEMPLATES.length; i += 1) {
    const tpl = TEMPLATES[i];
    const defaultImageId = imageIds[i % imageIds.length];
    const existing = await client.query(
      `SELECT id FROM "template" WHERE slug = $1 LIMIT 1`,
      [tpl.slug]
    );

    if (existing.rows[0]) {
      await client.query(
        `
        UPDATE "template"
        SET name = $2,
            layout_key = $3,
            category = $4,
            description = $5,
            active = true,
            sort_order = $6,
            default_image_id = $7,
            updated_at = now()
        WHERE slug = $1
        `,
        [
          tpl.slug,
          tpl.name,
          tpl.layoutKey,
          tpl.category,
          tpl.description,
          tpl.sortOrder,
          defaultImageId,
        ]
      );
    } else {
      await client.query(
        `
        INSERT INTO "template"
          ("id", "name", "slug", "layout_key", "category", "description", "active", "sort_order", "default_image_id")
        VALUES ($1, $2, $3, $4, $5, $6, true, $7, $8)
        `,
        [
          randomUUID(),
          tpl.name,
          tpl.slug,
          tpl.layoutKey,
          tpl.category,
          tpl.description,
          tpl.sortOrder,
          defaultImageId,
        ]
      );
    }
  }

  // Mark one quote as featured if none is featured yet
  const featuredCheck = await client.query(
    `SELECT count(*)::int AS cnt FROM "quote" WHERE featured = true`
  );
  if (featuredCheck.rows[0]?.cnt === 0) {
    await client.query(`
      UPDATE "quote"
      SET featured = true
      WHERE id = (SELECT id FROM "quote" ORDER BY created_at DESC LIMIT 1)
    `);
  }

  const counts = await client.query(`
    SELECT
      (SELECT count(*)::int FROM library_image) AS images,
      (SELECT count(*)::int FROM template) AS templates
  `);

  console.log(
    `seeded images=${counts.rows[0].images} templates=${counts.rows[0].templates}`
  );

  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
