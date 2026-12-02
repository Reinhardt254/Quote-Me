import { createCollection, listUserCollections } from "@lib/collections";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const items = await listUserCollections(currentUser.id);
    return Response.json(items);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch collections", { status: 500 });
  }
};

export const POST = async (req) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.name || !String(body.name).trim()) {
      return Response.json({ error: "Name is required" }, { status: 400 });
    }
    const created = await createCollection({
      userId: currentUser.id,
      name: String(body.name),
      description: body.description ? String(body.description) : "",
    });
    return Response.json(created, { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response("Failed to create collection", { status: 500 });
  }
};
