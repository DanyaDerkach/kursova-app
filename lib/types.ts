export type Role = "admin" | "employee";

export type ShiftType = "work" | "dayoff" | "vacation";

export interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  role: Role;
  color: string;
}

export interface StoredUser extends Employee {
  passwordHash: string;
}

export interface Shift {
  id: string;
  userId: string;
  date: string;
  type: ShiftType;
  start?: string;
  end?: string;
  hours: number;
  note?: string;
}

export interface EmployeeStats {
  userId: string;
  workDays: number;
  hours: number;
  dayOffs: number;
  vacationDays: number;
}

export const SHIFT_TYPES: Record<ShiftType, { label: string; color: string }> = {
  work: { label: "Робочий день", color: "blue" },
  dayoff: { label: "Вихідний", color: "default" },
  vacation: { label: "Відпустка", color: "green" },
};
