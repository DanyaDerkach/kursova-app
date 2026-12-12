"use client";

import { useState } from "react";
import { App, Form, Modal, Select } from "antd";
import type { Dayjs } from "dayjs";
import ShiftFields, { toShiftFields, type ShiftFormValues } from "./ShiftFields";
import EmployeeAvatar from "../EmployeeAvatar";
import { useAppDispatch } from "@/lib/store";
import { assignSchedule, updateShift } from "@/lib/store/scheduleSlice";
import type { Employee, Shift } from "@/lib/types";
import { DATE_FORMAT, parseTime } from "@/hooks/useMonthSchedule";

interface Props {
  open: boolean;
  date: Dayjs;
  shift?: Shift | null;
  candidates: Employee[];
  onClose: () => void;
}

export default function ShiftEditModal({ open, date, shift, candidates, onClose }: Props) {
  const [form] = Form.useForm<ShiftFormValues & { userId?: string }>();
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);

  const initialValues: ShiftFormValues = shift
    ? {
        type: shift.type,
        time: shift.start && shift.end ? [parseTime(shift.start), parseTime(shift.end)] : null,
        hours: shift.type === "work" ? shift.hours : 8,
        note: shift.note,
      }
    : { type: "work", time: [parseTime("09:00"), parseTime("18:00")], hours: 8 };

  const handleOk = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      const fields = toShiftFields(values);
      if (shift) {
        await dispatch(updateShift({ id: shift.id, fields })).unwrap();
      } else {
        const iso = date.format(DATE_FORMAT);
        await dispatch(
          assignSchedule({
            ...fields,
            userIds: [values.userId!],
            from: iso,
            to: iso,
            weekdays: [0, 1, 2, 3, 4, 5, 6],
            overwrite: true,
          }),
        ).unwrap();
      }
      message.success("Збережено");
      onClose();
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Не вдалося зберегти");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={`${shift ? "Редагування" : "Новий запис"} — ${date.format("D MMMM YYYY")}`}
      okText="Зберегти"
      onOk={handleOk}
      confirmLoading={saving}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" preserve={false} initialValues={initialValues}>
        {!shift && (
          <Form.Item name="userId" label="Працівник" rules={[{ required: true, message: "Оберіть працівника" }]}>
            <Select
              showSearch={{ optionFilterProp: "label" }}
              placeholder="Оберіть працівника"
              options={candidates.map((e) => ({
                value: e.id,
                label: e.name,
                employee: e,
              }))}
              optionRender={(option) => (
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <EmployeeAvatar employee={option.data.employee} size="small" />
                  {option.data.label}
                </span>
              )}
            />
          </Form.Item>
        )}
        <ShiftFields form={form} />
      </Form>
    </Modal>
  );
}
