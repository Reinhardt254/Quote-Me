import { listBookmarkedQuotes } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const quotes = await listBookmarkedQuotes(currentUser.id);
    return Response.json(quotes);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch bookmarks", { status: 500 });
  }
};
