import { listCatalogQuotes } from "@lib/catalog";

export const dynamic = "force-dynamic";

export const GET = async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || null;
    const q = searchParams.get("q") || "";
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || searchParams.get("pageSize") || 12);

    const result = listCatalogQuotes({
      category,
      q,
      page,
      pageSize: limit,
    });

    return Response.json(result);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch catalog", { status: 500 });
  }
};
