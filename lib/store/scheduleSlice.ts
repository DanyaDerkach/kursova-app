import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api-client";
import type { Shift, ShiftType } from "../types";
import { deleteEmployee } from "./employeesSlice";

export interface ShiftFields {
  type: ShiftType;
  start?: string;
  end?: string;
  hours: number;
  note?: string;
}

export interface AssignInput extends ShiftFields {
  userIds: string[];
  from: string;
  to: string;
  weekdays: number[];
  overwrite: boolean;
}

interface Range {
  from: string;
  to: string;
}

interface ScheduleState {
  shifts: Shift[];
  range: Range | null;
  status: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: ScheduleState = { shifts: [], range: null, status: "idle" };

export const fetchShifts = createAsyncThunk("schedule/fetch", async (range: Range) => {
  const params = new URLSearchParams({ from: range.from, to: range.to });
  const { shifts } = await api<{ shifts: Shift[] }>(`/api/shifts?${params}`);
  return shifts;
});

export const assignSchedule = createAsyncThunk(
  "schedule/assign",
  async (input: AssignInput, { dispatch, getState }) => {
    const result = await api<{ created: number; updated: number; skipped: number }>("/api/shifts", {
      method: "POST",
      json: input,
    });
    const { range } = (getState() as { schedule: ScheduleState }).schedule;
    if (range) await dispatch(fetchShifts(range));
    return result;
  },
);

export const updateShift = createAsyncThunk(
  "schedule/update",
  async ({ id, fields }: { id: string; fields: ShiftFields }) => {
    const { shift } = await api<{ shift: Shift }>(`/api/shifts/${id}`, { method: "PATCH", json: fields });
    return shift;
  },
);

export const deleteShift = createAsyncThunk("schedule/delete", async (id: string) => {
  await api(`/api/shifts/${id}`, { method: "DELETE" });
  return id;
});

const scheduleSlice = createSlice({
  name: "schedule",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShifts.pending, (state, action) => {
        state.status = "loading";
        state.range = action.meta.arg;
      })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        if (state.range?.from !== action.meta.arg.from || state.range?.to !== action.meta.arg.to) return;
        state.status = "succeeded";
        state.shifts = action.payload;
      })
      .addCase(fetchShifts.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(updateShift.fulfilled, (state, action) => {
        const index = state.shifts.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.shifts[index] = action.payload;
      })
      .addCase(deleteShift.fulfilled, (state, action) => {
        state.shifts = state.shifts.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.shifts = state.shifts.filter((s) => s.userId !== action.payload);
      });
  },
});

export default scheduleSlice.reducer;
