import { NextResponse, type NextRequest } from "next/server";
import { ValidationError } from "yup";
import { readDb, toPublicUser, verifyPassword } from "@/lib/db";
import { jsonError } from "@/lib/auth";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await loginSchema.validate(await request.json());
    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError("Невірний email або пароль", 401);
    }

    const response = NextResponse.json({ user: toPublicUser(user) });
    response.cookies.set(SESSION_COOKIE, createSessionToken(user.id, user.role), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return response;
  } catch (e) {
    if (e instanceof ValidationError) return jsonError(e.message, 400);
    return jsonError("Некоректний запит", 400);
  }
}
