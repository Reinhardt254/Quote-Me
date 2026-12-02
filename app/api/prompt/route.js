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
    const pageParam = searchParams.get("page");
    const pageSizeParam =
      searchParams.get("pageSize") || searchParams.get("limit");
    const wantsPagination = pageParam != null || pageSizeParam != null;

    const result = await listQuotes({
      includeDrafts: includeAll,
      featuredOnly,
      tag,
      templateId,
      q,
      sort,
      viewerUserId: currentUser?.id || null,
      ...(wantsPagination
        ? {
            page: Number(pageParam || 1),
            pageSize: Number(pageSizeParam || 12),
          }
        : {}),
    });

    if (wantsPagination && result && !Array.isArray(result)) {
      return Response.json(result);
    }

    // Backward-compatible array response when page/limit omitted
    return Response.json(Array.isArray(result) ? result : result.items);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch all prompts", { status: 500 });
  }
};
