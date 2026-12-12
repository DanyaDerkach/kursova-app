import type { Metadata } from "next";
import EmployeesManager from "@/components/employees/EmployeesManager";

export const metadata: Metadata = { title: "Працівники — Робочий графік" };

export default function EmployeesPage() {
  return <EmployeesManager />;
}
