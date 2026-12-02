import { toggleQuoteBookmark } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const POST = async (_req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const { id } = await params;
    const result = await toggleQuoteBookmark({
      userId: currentUser.id,
      quoteId: id,
    });
    return Response.json(result);
  } catch (error) {
    console.error(error);
    return new Response("Failed to toggle bookmark", { status: 500 });
  }
};
