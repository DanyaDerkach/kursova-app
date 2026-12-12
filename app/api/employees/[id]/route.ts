import type { NextRequest } from "next/server";
import { ValidationError } from "yup";
import { hashPassword, toPublicUser, updateDb } from "@/lib/db";
import { jsonError, requireAdmin } from "@/lib/auth";
import { employeeSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  try {
    const data = await employeeSchema.validate(await request.json());

    const result = await updateDb((db) => {
      const user = db.users.find((u) => u.id === id);
      if (!user) return { status: 404 as const };
      if (db.users.some((u) => u.id !== id && u.email.toLowerCase() === data.email)) {
        return { status: 409 as const };
      }
      if (user.id === admin.id && data.role !== "admin") return { status: 422 as const };

      Object.assign(user, {
        name: data.name,
        email: data.email,
        position: data.position,
        role: data.role,
        color: data.color,
      });
      if (data.password) user.passwordHash = hashPassword(data.password);
      return { status: 200 as const, user };
    });

    if (result.status === 404) return jsonError("Працівника не знайдено", 404);
    if (result.status === 409) return jsonError("Працівник з таким email вже існує", 409);
    if (result.status === 422) return jsonError("Не можна зняти права адміністратора з себе", 422);
    return Response.json({ employee: toPublicUser(result.user) });
  } catch (e) {
    if (e instanceof ValidationError) return jsonError(e.message, 400);
    return jsonError("Некоректний запит", 400);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  if (id === admin.id) return jsonError("Не можна видалити власний обліковий запис", 422);

  const removed = await updateDb((db) => {
    const index = db.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    db.users.splice(index, 1);
    db.shifts = db.shifts.filter((s) => s.userId !== id);
    return true;
  });

  if (!removed) return jsonError("Працівника не знайдено", 404);
  return Response.json({ ok: true });
}
