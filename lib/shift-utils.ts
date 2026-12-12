import type { Shift, ShiftType } from "./types";

/** Нормалізація: для вихідних та відпусток немає часу та годин */
export function normalizeShift<T extends { type: ShiftType; start?: string; end?: string; hours?: number; note?: string }>(
  input: T,
) {
  if (input.type !== "work") {
    return { type: input.type, hours: 0, start: undefined, end: undefined, note: input.note || undefined };
  }
  return {
    type: input.type,
    start: input.start,
    end: input.end,
    hours: input.hours ?? 0,
    note: input.note || undefined,
  };
}

/** Усі дати (YYYY-MM-DD) між from і to включно */
export function eachDate(from: string, to: string, limit = 366): string[] {
  const result: string[] = [];
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const cursor = new Date(Date.UTC(fy, fm - 1, fd));
  const end = Date.UTC(ty, tm - 1, td);
  while (cursor.getTime() <= end && result.length < limit) {
    result.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return result;
}

export function weekdayOf(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Підсумки по працівнику за набором записів */
export function summarize(shifts: Shift[]) {
  return shifts.reduce(
    (acc, s) => {
      if (s.type === "work") {
        acc.workDays += 1;
        acc.hours += s.hours;
      } else if (s.type === "dayoff") acc.dayOffs += 1;
      else if (s.type === "vacation") acc.vacationDays += 1;
      return acc;
    },
    { workDays: 0, hours: 0, dayOffs: 0, vacationDays: 0 },
  );
}
