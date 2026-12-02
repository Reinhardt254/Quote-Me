import { lookupBibleReference, getBibleMeta } from "@lib/bible";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }
  return Response.json(getBibleMeta());
};

export const POST = async (req) => {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }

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
