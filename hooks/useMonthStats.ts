"use client";

import { useEffect, useState } from "react";
import type { Dayjs } from "dayjs";
import { api } from "@/lib/api-client";
import type { EmployeeStats, Shift } from "@/lib/types";
import { DATE_FORMAT } from "./useMonthSchedule";

interface Result {
  requestKey: string;
  stats: EmployeeStats[];
  shifts: Shift[];
  error: string | null;
}

export function useMonthStats(month: Dayjs, userId?: string) {
  const [result, setResult] = useState<Result | null>(null);

  const key = month.format("YYYY-MM");
  const from = month.startOf("month").format(DATE_FORMAT);
  const to = month.endOf("month").format(DATE_FORMAT);
  const requestKey = `${key}:${userId ?? "all"}`;

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ from, to, ...(userId ? { userId } : {}) });

    Promise.all([
      api<{ stats: EmployeeStats[] }>(`/api/stats?month=${key}`),
      api<{ shifts: Shift[] }>(`/api/shifts?${params}`),
    ])
      .then(([statsRes, shiftsRes]) => ({ stats: statsRes.stats, shifts: shiftsRes.shifts, error: null }))
      .catch((e: Error) => ({ stats: [], shifts: [], error: e.message }))
      .then((data) => {
        if (!cancelled) setResult({ requestKey, ...data });
      });

    return () => {
      cancelled = true;
    };
  }, [key, from, to, userId, requestKey]);

  const current = result?.requestKey === requestKey ? result : null;
  return {
    stats: current?.stats ?? [],
    shifts: current?.shifts ?? [],
    error: current?.error ?? null,
    loading: !current,
  };
}
