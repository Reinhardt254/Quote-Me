import { isAdminUser } from "@lib/admin";
import {
  deleteQuote,
  getQuoteById,
  getQuoteOwnerId,
  updateQuote,
} from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const GET = async (_request, { params }) => {
  try {
    const currentUser = await getCurrentUser();
    const { id } = await params;
    const prompt = await getQuoteById(id, currentUser?.id || null);

    if (!prompt) {
      return new Response("prompt not found", { status: 404 });
    }

    if (
      prompt.status === "draft" &&
      prompt.creator?._id !== currentUser?.id &&
      !isAdminUser(currentUser)
    ) {
      return new Response("prompt not found", { status: 404 });
    }

    return Response.json(prompt);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch prompt", { status: 500 });
  }
};

export const PATCH = async (req, { params }) => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await req.json();

  try {
    const { id } = await params;
    const ownerId = await getQuoteOwnerId(id);

    if (!ownerId) {
      return new Response("prompt not found", { status: 404 });
    }

    const admin = isAdminUser(currentUser);
    if (ownerId !== currentUser.id && !admin) {
      return new Response("Forbidden", { status: 403 });
    }

    const payload = {
      id,
      viewerUserId: currentUser.id,
    };

    if (body.prompt !== undefined) payload.prompt = body.prompt;
    if (body.author !== undefined) {
      payload.author = typeof body.author === "string" ? body.author.trim() : null;
    }
    if (body.tag !== undefined) payload.tag = body.tag;
    if (body.image !== undefined) {
      payload.image = typeof body.image === "string" ? body.image : null;
    }
    if (body.templateId !== undefined) {
      payload.templateId =
        typeof body.templateId === "string" ? body.templateId : null;
    }
    if (body.aspectRatio !== undefined) {
      payload.aspectRatio =
        typeof body.aspectRatio === "string" ? body.aspectRatio : "1:1";
    }
    if (body.styleConfig !== undefined) {
      payload.styleConfig =
        body.styleConfig && typeof body.styleConfig === "object"
          ? body.styleConfig
          : null;
    }
    if (body.status !== undefined) {
      payload.status = body.status === "draft" ? "draft" : "published";
    }
    if (admin && body.featured !== undefined) {
      payload.featured = Boolean(body.featured);
    }

    const updated = await updateQuote(payload);

    return Response.json(updated);
  } catch (error) {
    console.error(error);
    return new Response("Failed to update prompt", { status: 500 });
  }
};

export const DELETE = async (_request, { params }) => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const { id } = await params;
    const ownerId = await getQuoteOwnerId(id);

    if (!ownerId) {
      return new Response("prompt not found", { status: 404 });
    }

    if (ownerId !== currentUser.id && !isAdminUser(currentUser)) {
      return new Response("Forbidden", { status: 403 });
    }

    await deleteQuote(id);

    return new Response("Prompt deleted successfully", { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("Failed to delete prompt", { status: 500 });
  }
};
