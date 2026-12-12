"use client";

import { useEffect, useMemo } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { fetchShifts } from "@/lib/store/scheduleSlice";
import type { Shift } from "@/lib/types";

export const DATE_FORMAT = "YYYY-MM-DD";

export function useMonthSchedule(month: Dayjs) {
  const dispatch = useAppDispatch();
  const { shifts, status } = useAppSelector((state) => state.schedule);

  const from = month.startOf("month").startOf("week").format(DATE_FORMAT);
  const to = month.startOf("month").startOf("week").add(41, "day").format(DATE_FORMAT);

  useEffect(() => {
    dispatch(fetchShifts({ from, to }));
  }, [dispatch, from, to]);

  const byDate = useMemo(() => {
    const map = new Map<string, Shift[]>();
    for (const shift of shifts) {
      const list = map.get(shift.date) ?? [];
      list.push(shift);
      map.set(shift.date, list);
    }
    return map;
  }, [shifts]);

  const reload = () => dispatch(fetchShifts({ from, to }));

  return { shifts, byDate, loading: status === "loading", reload };
}

export function parseTime(value: string) {
  const [h, m] = value.split(":").map(Number);
  return dayjs().startOf("day").hour(h).minute(m);
}

export function durationHours(start: Dayjs, end: Dayjs) {
  let minutes = end.diff(start, "minute");
  if (minutes <= 0) minutes += 24 * 60;
  return Math.round((minutes / 60) * 2) / 2;
}
