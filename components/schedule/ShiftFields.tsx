"use client";

import { Form, Input, InputNumber, Radio, TimePicker, type FormInstance } from "antd";
import type { Dayjs } from "dayjs";
import { durationHours } from "@/hooks/useMonthSchedule";
import { SHIFT_TYPES, type ShiftType } from "@/lib/types";

export interface ShiftFormValues {
  type: ShiftType;
  time?: [Dayjs, Dayjs] | null;
  hours?: number;
  note?: string;
}

export default function ShiftFields({ form }: { form: FormInstance }) {
  const type = Form.useWatch<ShiftType>("type", form);

  return (
    <>
      <Form.Item name="type" label="Тип дня" rules={[{ required: true }]}>
        <Radio.Group
          optionType="button"
          buttonStyle="solid"
          options={(Object.keys(SHIFT_TYPES) as ShiftType[]).map((key) => ({
            value: key,
            label: SHIFT_TYPES[key].label,
          }))}
        />
      </Form.Item>

      {type === "work" && (
        <>
          <Form.Item name="time" label="Час зміни">
            <TimePicker.RangePicker
              format="HH:mm"
              minuteStep={15}
              style={{ width: "100%" }}
              onChange={(range) => {
                if (range?.[0] && range[1]) form.setFieldValue("hours", durationHours(range[0], range[1]));
              }}
            />
          </Form.Item>
          <Form.Item
            name="hours"
            label="Відпрацьовано годин"
            rules={[{ required: true, message: "Вкажіть кількість годин" }]}
          >
            <InputNumber min={0.5} max={24} step={0.5} style={{ width: "100%" }} suffix="год" />
          </Form.Item>
        </>
      )}

      <Form.Item name="note" label="Примітка">
        <Input.TextArea rows={2} maxLength={200} showCount />
      </Form.Item>
    </>
  );
}

export function toShiftFields(values: ShiftFormValues) {
  return {
    type: values.type,
    start: values.type === "work" ? values.time?.[0]?.format("HH:mm") : undefined,
    end: values.type === "work" ? values.time?.[1]?.format("HH:mm") : undefined,
    hours: values.type === "work" ? (values.hours ?? 0) : 0,
    note: values.note?.trim() || undefined,
  };
}
