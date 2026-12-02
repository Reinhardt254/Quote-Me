import { requireAdmin } from "@lib/admin";

export const dynamic = "force-dynamic";

function normalizeReference(input = "") {
  return String(input)
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*:\s*/g, ":")
    .replace(/\s*-\s*/g, "-");
}

export const POST = async (req) => {
  const admin = await requireAdmin();
  if (!admin) return new Response("Not found", { status: 404 });

  try {
    const body = await req.json();
    const reference = normalizeReference(body.reference || body.query || "");
    if (!reference) {
      return Response.json({ error: "Reference is required" }, { status: 400 });
    }

    const url = `https://bible-api.com/${encodeURIComponent(reference)}?translation=kjv`;
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      return Response.json(
        { error: "Verse not found. Try a reference like John 3:16 or Psalms 3:4-5." },
        { status: 404 }
      );
    }

    const data = await response.json();
    const text = String(data.text || "")
      .replace(/\s+/g, " ")
      .trim();

    if (!text) {
      return Response.json({ error: "Empty verse response" }, { status: 502 });
    }

    return Response.json({
      reference: data.reference || reference,
      text,
      translation: data.translation_name || data.translation_id || "KJV",
    });
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch Bible verse", { status: 500 });
  }
};
