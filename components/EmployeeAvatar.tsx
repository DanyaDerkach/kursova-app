import { Avatar, type AvatarProps } from "antd";
import type { Employee } from "@/lib/types";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function EmployeeAvatar({
  employee,
  ...props
}: { employee: Pick<Employee, "name" | "color"> } & AvatarProps) {
  return (
    <Avatar {...props} style={{ backgroundColor: employee.color, flexShrink: 0, ...props.style }}>
      {initials(employee.name)}
    </Avatar>
  );
}
