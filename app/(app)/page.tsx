import type { Metadata } from "next";
import ScheduleCalendar from "@/components/schedule/ScheduleCalendar";

export const metadata: Metadata = { title: "Календар — Робочий графік" };

export default function HomePage() {
  return <ScheduleCalendar />;
}
