import { requireAdmin } from "@lib/admin";
import { listUsersForAdmin } from "@lib/users";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const admin = await requireAdmin();
  if (!admin) return new Response("Not found", { status: 404 });

  try {
    const users = await listUsersForAdmin();
    return Response.json(users);
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch users", { status: 500 });
  }
};
