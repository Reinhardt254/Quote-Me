import { requireAdmin } from "@lib/admin";
import { updateUserRole } from "@lib/users";

export const dynamic = "force-dynamic";

export const PATCH = async (req, { params }) => {
  const admin = await requireAdmin();
  if (!admin) return new Response("Not found", { status: 404 });

  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await updateUserRole(id, body?.role);
    if (!updated) return new Response("Not found", { status: 404 });
    return Response.json(updated);
  } catch (error) {
    console.error(error);
    return new Response("Failed to update user role", { status: 500 });
  }
};
