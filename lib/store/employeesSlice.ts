import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api-client";
import type { Employee, Role } from "../types";

export interface EmployeeInput {
  name: string;
  email: string;
  position: string;
  role: Role;
  color: string;
  password?: string;
}

interface EmployeesState {
  items: Employee[];
  status: "idle" | "loading" | "succeeded" | "failed";
}

const initialState: EmployeesState = { items: [], status: "idle" };

export const fetchEmployees = createAsyncThunk("employees/fetch", async () => {
  const { employees } = await api<{ employees: Employee[] }>("/api/employees");
  return employees;
});

export const createEmployee = createAsyncThunk("employees/create", async (input: EmployeeInput) => {
  const { employee } = await api<{ employee: Employee }>("/api/employees", { method: "POST", json: input });
  return employee;
});

export const updateEmployee = createAsyncThunk(
  "employees/update",
  async ({ id, input }: { id: string; input: EmployeeInput }) => {
    const { employee } = await api<{ employee: Employee }>(`/api/employees/${id}`, { method: "PATCH", json: input });
    return employee;
  },
);

export const deleteEmployee = createAsyncThunk("employees/delete", async (id: string) => {
  await api(`/api/employees/${id}`, { method: "DELETE" });
  return id;
});

const byName = (a: Employee, b: Employee) => a.name.localeCompare(b.name, "uk");

const employeesSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state) => {
        state.status = "failed";
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort(byName);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.items.findIndex((e) => e.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        state.items.sort(byName);
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.items = state.items.filter((e) => e.id !== action.payload);
      });
  },
});

export default employeesSlice.reducer;
