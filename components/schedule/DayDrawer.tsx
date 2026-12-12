"use client";

import { useMemo, useState } from "react";
import { App, Button, Drawer, Empty, Flex, Popconfirm, Tag, Typography, theme } from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import EmployeeAvatar from "../EmployeeAvatar";
import ShiftEditModal from "./ShiftEditModal";
import { useAuth } from "../AuthContext";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { deleteShift } from "@/lib/store/scheduleSlice";
import { SHIFT_TYPES, type Shift } from "@/lib/types";

interface Props {
  date: Dayjs | null;
  shifts: Shift[];
  onClose: () => void;
}

export default function DayDrawer({ date, shifts, onClose }: Props) {
  const { user, isAdmin } = useAuth();
  const employees = useAppSelector((state) => state.employees.items);
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const [editing, setEditing] = useState<Shift | null>(null);
  const [creating, setCreating] = useState(false);

  const employeeById = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const unscheduled = employees.filter((e) => !shifts.some((s) => s.userId === e.id));

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteShift(id)).unwrap();
      message.success("Запис видалено");
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Не вдалося видалити");
    }
  };

  return (
    <Drawer
      open={!!date}
      onClose={onClose}
      title={date?.format("dddd, D MMMM YYYY")}
      size={480}
      extra={
        isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)} disabled={!unscheduled.length}>
            Додати
          </Button>
        )
      }
    >
      {shifts.length === 0 ? (
        <Empty description="На цей день записів немає" />
      ) : (
        <Flex vertical>
          {shifts.map((shift, index) => {
            const employee = employeeById.get(shift.userId);
            if (!employee) return null;
            const type = SHIFT_TYPES[shift.type];
            return (
              <Flex
                key={shift.id}
                gap={12}
                align="flex-start"
                style={{ padding: "12px 0", borderTop: index ? `1px solid ${token.colorSplit}` : undefined }}
              >
                <EmployeeAvatar employee={employee} />
                <Flex vertical gap={4} style={{ flex: 1, minWidth: 0 }}>
                  <Flex gap={8} align="center" wrap>
                    <Typography.Text strong>{employee.name}</Typography.Text>
                    {employee.id === user?.id && <Tag color="gold">Це ви</Tag>}
                  </Flex>
                  <Typography.Text type="secondary">{employee.position}</Typography.Text>
                  <Flex gap={4} wrap>
                    <Tag color={type.color}>{type.label}</Tag>
                    {shift.type === "work" && shift.start && shift.end && (
                      <Tag>
                        {shift.start}–{shift.end}
                      </Tag>
                    )}
                    {shift.type === "work" && <Tag color="processing">{shift.hours} год</Tag>}
                  </Flex>
                  {shift.note && <Typography.Text italic>{shift.note}</Typography.Text>}
                </Flex>
                {isAdmin && (
                  <Flex>
                    <Button type="text" icon={<EditOutlined />} onClick={() => setEditing(shift)} aria-label="Редагувати" />
                    <Popconfirm title="Видалити запис?" okText="Так" cancelText="Ні" onConfirm={() => handleDelete(shift.id)}>
                      <Button type="text" danger icon={<DeleteOutlined />} aria-label="Видалити" />
                    </Popconfirm>
                  </Flex>
                )}
              </Flex>
            );
          })}
        </Flex>
      )}

      {date && (
        <ShiftEditModal
          open={creating || !!editing}
          date={date}
          shift={editing}
          candidates={unscheduled}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
    </Drawer>
  );
}
