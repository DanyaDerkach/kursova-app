import type { Metadata } from "next";
import HoursReport from "@/components/hours/HoursReport";

export const metadata: Metadata = { title: "Години — Робочий графік" };

export default function HoursPage() {
  return <HoursReport />;
}
