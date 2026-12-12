import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { ValidationError } from "yup";
import { hashPassword, readDb, toPublicUser, updateDb } from "@/lib/db";
import { jsonError, requireAdmin, requireUser } from "@/lib/auth";
import { employeeSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireUser();
  if (error) return error;
  const db = await readDb();
  const employees = db.users.map(toPublicUser).sort((a, b) => a.name.localeCompare(b.name, "uk"));
  return Response.json({ employees });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const data = await employeeSchema.validate(await request.json());
    if (!data.password) return jsonError("Вкажіть пароль для нового працівника", 400);
    const password = data.password;

    const created = await updateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === data.email)) return null;
      const user = {
        id: randomUUID(),
        name: data.name,
        email: data.email,
        position: data.position,
        role: data.role,
        color: data.color,
        passwordHash: hashPassword(password),
      };
      db.users.push(user);
      return user;
    });

    if (!created) return jsonError("Працівник з таким email вже існує", 409);
    return Response.json({ employee: toPublicUser(created) }, { status: 201 });
  } catch (e) {
    if (e instanceof ValidationError) return jsonError(e.message, 400);
    return jsonError("Некоректний запит", 400);
  }
}
