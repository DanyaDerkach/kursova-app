"use client";

import { useState } from "react";
import { App, Button, Checkbox, DatePicker, Form, Modal, Select, Space, Switch } from "antd";
import type { Dayjs } from "dayjs";
import ShiftFields, { toShiftFields, type ShiftFormValues } from "./ShiftFields";
import EmployeeAvatar from "../EmployeeAvatar";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { assignSchedule } from "@/lib/store/scheduleSlice";
import { DATE_FORMAT, parseTime } from "@/hooks/useMonthSchedule";

const WEEKDAYS = [
  { value: 1, label: "Пн" },
  { value: 2, label: "Вт" },
  { value: 3, label: "Ср" },
  { value: 4, label: "Чт" },
  { value: 5, label: "Пт" },
  { value: 6, label: "Сб" },
  { value: 0, label: "Нд" },
];

interface Values extends ShiftFormValues {
  userIds: string[];
  period: [Dayjs, Dayjs];
  weekdays: number[];
  overwrite: boolean;
}

interface Props {
  open: boolean;
  month: Dayjs;
  onClose: () => void;
}

export default function AssignScheduleModal({ open, month, onClose }: Props) {
  const [form] = Form.useForm<Values>();
  const dispatch = useAppDispatch();
  const employees = useAppSelector((state) => state.employees.items);
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);

  const initialValues: Partial<Values> = {
    type: "work",
    period: [month.startOf("month"), month.endOf("month")],
    weekdays: [1, 2, 3, 4, 5],
    time: [parseTime("09:00"), parseTime("18:00")],
    hours: 8,
    overwrite: true,
    userIds: [],
  };

  const handleValuesChange = (changed: Partial<Values>) => {
    if (changed.type === "vacation") form.setFieldValue("weekdays", [0, 1, 2, 3, 4, 5, 6]);
    if (changed.type === "work") form.setFieldValue("weekdays", [1, 2, 3, 4, 5]);
    if (changed.type === "dayoff") form.setFieldValue("weekdays", [0, 6]);
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      const result = await dispatch(
        assignSchedule({
          ...toShiftFields(values),
          userIds: values.userIds,
          from: values.period[0].format(DATE_FORMAT),
          to: values.period[1].format(DATE_FORMAT),
          weekdays: values.weekdays,
          overwrite: values.overwrite,
        }),
      ).unwrap();
      message.success(
        `Графік збережено: створено ${result.created}, оновлено ${result.updated}` +
          (result.skipped ? `, пропущено ${result.skipped}` : ""),
      );
      onClose();
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Не вдалося зберегти графік");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Призначити графік"
      okText="Призначити"
      onOk={handleOk}
      confirmLoading={saving}
      onCancel={onClose}
      width={600}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleValuesChange}
        preserve={false}
        initialValues={initialValues}
      >
        <Form.Item label="Працівники" required>
          <Space.Compact style={{ width: "100%" }}>
            <Form.Item name="userIds" noStyle rules={[{ required: true, message: "Оберіть працівників" }]}>
              <Select
                mode="multiple"
                placeholder="Оберіть одного або кількох працівників"
                showSearch={{ optionFilterProp: "label" }}
                maxTagCount="responsive"
                options={employees.map((e) => ({ value: e.id, label: e.name, employee: e }))}
                optionRender={(option) => (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <EmployeeAvatar employee={option.data.employee} size="small" />
                    {option.data.label}
                  </span>
                )}
              />
            </Form.Item>
            <Button onClick={() => form.setFieldValue("userIds", employees.map((e) => e.id))}>Усі</Button>
          </Space.Compact>
        </Form.Item>

        <Form.Item name="period" label="Період" rules={[{ required: true, message: "Оберіть період" }]}>
          <DatePicker.RangePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
        </Form.Item>

        <Form.Item
          name="weekdays"
          label="Дні тижня"
          rules={[{ required: true, type: "array", min: 1, message: "Оберіть хоча б один день" }]}
        >
          <Checkbox.Group options={WEEKDAYS} />
        </Form.Item>

        <ShiftFields form={form} />

        <Form.Item name="overwrite" label="Перезаписувати наявні записи" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
