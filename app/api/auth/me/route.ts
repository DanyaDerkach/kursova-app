import { requireUser } from "@/lib/auth";
import { toPublicUser } from "@/lib/db";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return Response.json({ user: toPublicUser(user) });
}
