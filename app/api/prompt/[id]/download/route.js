import { incrementQuoteDownloads } from "@lib/quotes";

export const dynamic = "force-dynamic";

export const POST = async (_req, { params }) => {
  try {
    const { id } = await params;
    const downloads = await incrementQuoteDownloads(id);
    if (downloads === null) {
      return new Response("Not found", { status: 404 });
    }
    return Response.json({ downloads });
  } catch (error) {
    console.error(error);
    return new Response("Failed to record download", { status: 500 });
  }
};
