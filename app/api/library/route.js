import { listLibraryImages } from "@lib/templates";

export const dynamic = "force-dynamic";

export const GET = async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || null;
    const images = await listLibraryImages({ category });
    return Response.json(images);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch images", { status: 500 });
  }
};
