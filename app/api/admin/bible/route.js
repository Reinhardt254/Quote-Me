import { requireAdmin } from "@lib/admin";
import { lookupBibleReference } from "@lib/bible";

export const dynamic = "force-dynamic";

/** Admin alias — same local TLB dataset as POST /api/bible. */
export const POST = async (req) => {
  const admin = await requireAdmin();
  if (!admin) return new Response("Not found", { status: 404 });

  try {
    const body = await req.json();
    const reference = String(body.reference || body.query || "").trim();
    if (!reference) {
      return Response.json({ error: "Reference is required" }, { status: 400 });
    }

    const result = lookupBibleReference(reference);
    if (result.error) {
      return Response.json({ error: result.error }, { status: 404 });
    }

    return Response.json(result);
  } catch (error) {
    console.error(error);
    return new Response("Failed to look up Bible verse", { status: 500 });
  }
};
