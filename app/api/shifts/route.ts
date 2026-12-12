import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { ValidationError } from "yup";
import { readDb, updateDb } from "@/lib/db";
import { jsonError, requireAdmin, requireUser } from "@/lib/auth";
import { assignScheduleSchema } from "@/lib/validation";
import { eachDate, normalizeShift, weekdayOf } from "@/lib/shift-utils";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const { error } = await requireUser();
  if (error) return error;

  const { searchParams } = request.nextUrl;
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const userId = searchParams.get("userId");
  if (!DATE.test(from) || !DATE.test(to)) return jsonError("Вкажіть from і to у форматі YYYY-MM-DD", 400);

  const db = await readDb();
  const shifts = db.shifts
    .filter((s) => s.date >= from && s.date <= to && (!userId || s.userId === userId))
    .sort((a, b) => a.date.localeCompare(b.date));
  return Response.json({ shifts });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const data = await assignScheduleSchema.validate(await request.json());
    if (data.from > data.to) return jsonError("Дата початку пізніша за дату завершення", 400);
    if (data.type === "work" && !(data.hours > 0)) return jsonError("Вкажіть кількість годин для робочого дня", 400);

    const dates = eachDate(data.from, data.to).filter((d) => data.weekdays.includes(weekdayOf(d)));
    const fields = normalizeShift(data);

    const summary = await updateDb((db) => {
      const known = new Set(db.users.map((u) => u.id));
      let created = 0;
      let updated = 0;
      let skipped = 0;

      for (const userId of data.userIds.filter((id) => known.has(id))) {
        for (const date of dates) {
          const existing = db.shifts.find((s) => s.userId === userId && s.date === date);
          if (existing) {
            if (!data.overwrite) {
              skipped++;
              continue;
            }
            Object.assign(existing, fields);
            updated++;
          } else {
            db.shifts.push({ id: randomUUID(), userId, date, ...fields });
            created++;
          }
        }
      }
      return { created, updated, skipped };
    });

    return Response.json(summary, { status: 201 });
  } catch (e) {
    if (e instanceof ValidationError) return jsonError(e.message, 400);
    return jsonError("Некоректний запит", 400);
  }
}
