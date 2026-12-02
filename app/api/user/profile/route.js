import { getCurrentUser } from "@lib/session";
import { getUserProfileById, updateUserProfile } from "@lib/users";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const profile = await getUserProfileById(currentUser.id);
    if (!profile) return new Response("Not found", { status: 404 });
    return Response.json(profile);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch profile", { status: 500 });
  }
};

export const PATCH = async (req) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return new Response("Unauthorized", { status: 401 });

  try {
    const body = await req.json();
    const updated = await updateUserProfile(currentUser.id, {
      name: body.name,
      username: body.username,
      bio: body.bio,
      brandKit: body.brandKit,
    });
    return Response.json(updated);
  } catch (error) {
    console.error(error);
    return new Response("Failed to update profile", { status: 500 });
  }
};
