import { isAdminUser } from "@lib/admin";
import { listQuotes } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async (request, { params }) => {
  try {
    const currentUser = await getCurrentUser();
    const { id } = await params;
    const includeDrafts =
      currentUser?.id === id || isAdminUser(currentUser);

    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get("page");
    const pageSizeParam =
      searchParams.get("pageSize") || searchParams.get("limit");
    const wantsPagination = pageParam != null || pageSizeParam != null;
    const status = searchParams.get("status") || undefined;
    const q = searchParams.get("q") || undefined;

    const result = await listQuotes({
      userId: id,
      includeDrafts,
      status:
        status === "published" || status === "draft" ? status : undefined,
      q,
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

    const prompts = Array.isArray(result) ? result : result.items;
    return Response.json(prompts);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch user prompts", { status: 500 });
  }
};
