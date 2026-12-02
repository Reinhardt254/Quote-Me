import { randomUUID } from "crypto";
import { createQuote, getQuoteById } from "@lib/quotes";
import { getCurrentUser } from "@lib/session";

export const dynamic = "force-dynamic";

export const POST = async (_req, { params }) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const { id } = await params;
    const source = await getQuoteById(id, currentUser.id);
    if (!source) {
      return new Response("Quote not found", { status: 404 });
    }

    const cloned = await createQuote({
      id: randomUUID(),
      userId: currentUser.id,
      prompt: source.prompt,
      author: source.author || null,
      tag: source.tag,
      image: source.image || null,
      templateId: source.templateId || null,
      aspectRatio: source.aspectRatio || "1:1",
      styleConfig: source.styleConfig || null,
      status: "draft",
    });

    return Response.json(cloned, { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response("Failed to duplicate quote", { status: 500 });
  }
};
