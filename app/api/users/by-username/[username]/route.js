import { listQuotes } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";
import { getUserByUsername } from "@lib/users";

export const dynamic = "force-dynamic";

export const GET = async (_req, { params }) => {
  try {
    const { username } = await params;
    const creator = await getUserByUsername(decodeURIComponent(username));
    if (!creator) {
      return new Response("Creator not found", { status: 404 });
    }

    const viewer = await getCurrentUser();
    const quotes = await listQuotes({
      userId: creator.id,
      includeDrafts: false,
      viewerUserId: viewer?.id || null,
    });

    const totalLikes = quotes.reduce((acc, q) => acc + (q.likesCount || 0), 0);
    const totalDownloads = quotes.reduce(
      (acc, q) => acc + (q.downloads || 0),
      0
    );

    return Response.json({
      creator,
      stats: {
        quotes: quotes.length,
        likes: totalLikes,
        downloads: totalDownloads,
      },
      quotes,
    });
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch creator profile", { status: 500 });
  }
};
