import type { NextRequest } from "next/server";
import { readDb } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/auth";
import { summarize } from "@/lib/shift-utils";
import type { EmployeeStats } from "@/lib/types";

/**
 * Підсумки за місяць: GET /api/stats?month=2026-12
 * Адміністратор бачить усіх працівників, працівник — лише власні години.
 */
export async function GET(request: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return error;

  const month = request.nextUrl.searchParams.get("month") ?? "";
  if (!/^\d{4}-\d{2}$/.test(month)) return jsonError("Вкажіть month у форматі YYYY-MM", 400);

  const db = await readDb();
  const users = user.role === "admin" ? db.users : db.users.filter((u) => u.id === user.id);
  const monthShifts = db.shifts.filter((s) => s.date.startsWith(month));

  const stats: EmployeeStats[] = users.map((u) => ({
    userId: u.id,
    ...summarize(monthShifts.filter((s) => s.userId === u.id)),
  }));
  return Response.json({ month, stats });
}
