import { getPlatformStats } from "@lib/quotes";

export const dynamic = "force-dynamic";

export const GET = async () => {
  try {
    const stats = await getPlatformStats();
    return Response.json(stats);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch stats", { status: 500 });
  }
};
