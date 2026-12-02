import { isAdminUser } from "@lib/admin";
import { listQuotes } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async (_request, { params }) => {
  try {
    const currentUser = await getCurrentUser();
    const { id } = await params;
    const includeDrafts =
      currentUser?.id === id || isAdminUser(currentUser);
    const prompts = await listQuotes({
      userId: id,
      includeDrafts,
      viewerUserId: currentUser?.id || null,
    });

    return Response.json(prompts);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch user prompts", { status: 500 });
  }
};
