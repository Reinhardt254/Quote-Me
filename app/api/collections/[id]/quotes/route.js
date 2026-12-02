import {
  addQuoteToCollection,
  removeQuoteFromCollection,
} from "@lib/collections";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const POST = async (req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    if (!body?.quoteId) {
      return Response.json({ error: "quoteId is required" }, { status: 400 });
    }
    const result = await addQuoteToCollection({
      collectionId: id,
      userId: currentUser.id,
      quoteId: body.quoteId,
    });
    if (!result) return new Response("Not found", { status: 404 });
    return Response.json(result);
  } catch (error) {
    console.error(error);
    return new Response("Failed to add quote", { status: 500 });
  }
};

export const DELETE = async (req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const quoteId = searchParams.get("quoteId");
    if (!quoteId) {
      return Response.json({ error: "quoteId is required" }, { status: 400 });
    }
    const result = await removeQuoteFromCollection({
      collectionId: id,
      userId: currentUser.id,
      quoteId,
    });
    if (!result) return new Response("Not found", { status: 404 });
    return Response.json(result);
  } catch (error) {
    console.error(error);
    return new Response("Failed to remove quote", { status: 500 });
  }
};
