import { isAdminUser } from "@lib/admin";
import { listQuotes } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async (req) => {
  try {
    const currentUser = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const includeAll =
      searchParams.get("all") === "1" && isAdminUser(currentUser);
    const featuredOnly = searchParams.get("featured") === "1";
    const tag = searchParams.get("tag") || undefined;
    const templateId = searchParams.get("templateId") || undefined;
    const q = searchParams.get("q") || undefined;
    const sort = searchParams.get("sort") || "newest";

    const prompts = await listQuotes({
      includeDrafts: includeAll,
      featuredOnly,
      tag,
      templateId,
      q,
      sort,
      viewerUserId: currentUser?.id || null,
    });

    return Response.json(prompts);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch all prompts", { status: 500 });
  }
};
