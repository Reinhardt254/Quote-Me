import {
  deleteCollection,
  getCollectionWithQuotes,
  updateCollection,
} from "@lib/collections";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async (_req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const { id } = await params;
    const item = await getCollectionWithQuotes(id, currentUser.id);
    if (!item) return new Response("Not found", { status: 404 });
    return Response.json(item);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch collection", { status: 500 });
  }
};

export const PATCH = async (req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await updateCollection({
      id,
      userId: currentUser.id,
      name: body.name,
      description: body.description,
    });
    if (!updated) return new Response("Not found", { status: 404 });
    return Response.json(updated);
  } catch (error) {
    console.error(error);
    return new Response("Failed to update collection", { status: 500 });
  }
};

export const DELETE = async (_req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const { id } = await params;
    const ok = await deleteCollection({ id, userId: currentUser.id });
    if (!ok) return new Response("Not found", { status: 404 });
    return new Response("Deleted", { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("Failed to delete collection", { status: 500 });
  }
};
