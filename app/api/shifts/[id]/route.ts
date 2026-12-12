import type { NextRequest } from "next/server";
import { ValidationError } from "yup";
import { updateDb } from "@/lib/db";
import { jsonError, requireAdmin } from "@/lib/auth";
import { updateShiftSchema } from "@/lib/validation";
import { normalizeShift } from "@/lib/shift-utils";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  try {
    const data = await updateShiftSchema.validate(await request.json());
    const shift = await updateDb((db) => {
      const found = db.shifts.find((s) => s.id === id);
      if (found) Object.assign(found, normalizeShift(data));
      return found;
    });
    if (!shift) return jsonError("Запис не знайдено", 404);
    return Response.json({ shift });
  } catch (e) {
    if (e instanceof ValidationError) return jsonError(e.message, 400);
    return jsonError("Некоректний запит", 400);
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const removed = await updateDb((db) => {
    const before = db.shifts.length;
    db.shifts = db.shifts.filter((s) => s.id !== id);
    return db.shifts.length !== before;
  });
  if (!removed) return jsonError("Запис не знайдено", 404);
  return Response.json({ ok: true });
}
