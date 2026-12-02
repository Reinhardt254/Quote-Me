import { randomUUID } from "crypto";
import { createQuote } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const POST = async (req) => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await req.json();

  try {
    const newPrompt = await createQuote({
      id: randomUUID(),
      userId: currentUser.id,
      prompt: body.prompt,
      author: typeof body.author === "string" ? body.author.trim() : null,
      tag: body.tag,
      image: typeof body.image === "string" ? body.image : null,
      templateId: typeof body.templateId === "string" ? body.templateId : null,
      aspectRatio:
        typeof body.aspectRatio === "string" ? body.aspectRatio : "1:1",
      styleConfig:
        body.styleConfig && typeof body.styleConfig === "object"
          ? body.styleConfig
          : null,
      status: body.status === "draft" ? "draft" : "published",
    });

    return Response.json(newPrompt, { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response("Failed to create a new prompt", {
      status: 500,
    });
  }
};
