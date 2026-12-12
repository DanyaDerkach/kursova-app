import "server-only";
import { cookies } from "next/headers";
import { readDb } from "./db";
import { SESSION_COOKIE, verifySessionToken } from "./session";
import type { StoredUser } from "./types";

export async function getSessionUser(): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const db = await readDb();
  return db.users.find((u) => u.id === session.uid) ?? null;
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

type Guard = { user: StoredUser; error?: never } | { user?: never; error: Response };

export async function requireUser(): Promise<Guard> {
  const user = await getSessionUser();
  if (!user) return { error: jsonError("Потрібна авторизація", 401) };
  return { user };
}

export async function requireAdmin(): Promise<Guard> {
  const guard = await requireUser();
  if (guard.error) return guard;
  if (guard.user.role !== "admin") return { error: jsonError("Недостатньо прав", 403) };
  return guard;
}
