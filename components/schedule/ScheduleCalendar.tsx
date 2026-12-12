"use client";

import { useMemo, useState } from "react";
import { Button, Calendar, Card, Checkbox, Col, Flex, Row, Segmented, Select, Space, Spin, Statistic, Tooltip, Typography } from "antd";
import { LeftOutlined, PlusOutlined, RightOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import EmployeeAvatar from "../EmployeeAvatar";
import DayDrawer from "./DayDrawer";
import AssignScheduleModal from "./AssignScheduleModal";
import { useAuth } from "../AuthContext";
import { useAppSelector } from "@/lib/store";
import { DATE_FORMAT, useMonthSchedule } from "@/hooks/useMonthSchedule";
import { SHIFT_TYPES, type ShiftType } from "@/lib/types";
import { summarize } from "@/lib/shift-utils";
import styles from "./schedule.module.css";

const MAX_CHIPS = 4;
const ALL_TYPES = Object.keys(SHIFT_TYPES) as ShiftType[];
const DOT_COLORS: Record<ShiftType, string> = { work: "#1677ff", dayoff: "#bfbfbf", vacation: "#52c41a" };

export default function ScheduleCalendar() {
  const { user, isAdmin } = useAuth();
  const employees = useAppSelector((state) => state.employees.items);
  const [month, setMonth] = useState(() => dayjs());
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [types, setTypes] = useState<ShiftType[]>(["work", "vacation"]);
  const [openDate, setOpenDate] = useState<Dayjs | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);

  const { shifts, byDate, loading } = useMonthSchedule(month);
  const employeeById = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);

  const isVisible = (userId: string, type: ShiftType) => {
    if (scope === "mine" && userId !== user?.id) return false;
    if (scope === "all" && selectedIds.length && !selectedIds.includes(userId)) return false;
    return types.includes(type);
  };

  const myMonthStats = useMemo(() => {
    const key = month.format("YYYY-MM");
    return summarize(shifts.filter((s) => s.userId === user?.id && s.date.startsWith(key)));
  }, [shifts, month, user?.id]);

  const cellRender = (date: Dayjs) => {
    const dayShifts = (byDate.get(date.format(DATE_FORMAT)) ?? []).filter((s) => isVisible(s.userId, s.type));
    if (!dayShifts.length) return null;
    dayShifts.sort((a, b) => Number(b.userId === user?.id) - Number(a.userId === user?.id));

    return (
      <div className={styles.cell}>
        {dayShifts.slice(0, MAX_CHIPS).map((shift) => {
          const employee = employeeById.get(shift.userId);
          if (!employee) return null;
          const tooltip = `${employee.name} — ${SHIFT_TYPES[shift.type].label}${
            shift.type === "work" ? ` (${shift.start ?? ""}${shift.end ? `–${shift.end}` : ""}, ${shift.hours} год)` : ""
          }`;
          return (
            <Tooltip key={shift.id} title={tooltip}>
              <div className={`${styles.chip} ${styles[shift.type]} ${shift.userId === user?.id ? styles.mine : ""}`}>
                <EmployeeAvatar employee={employee} size={18} style={{ fontSize: 9 }} />
                <span className={styles.chipName}>{employee.name.split(" ")[0]}</span>
                {shift.type === "work" && <span className={styles.chipMeta}>{shift.hours}г</span>}
              </div>
            </Tooltip>
          );
        })}
        {dayShifts.length > MAX_CHIPS && <span className={styles.more}>+{dayShifts.length - MAX_CHIPS} ще</span>}
      </div>
    );
  };

  return (
    <Flex vertical gap={16}>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="Мої години за місяць" value={myMonthStats.hours} suffix="год" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="Робочих днів" value={myMonthStats.workDays} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="Вихідних" value={myMonthStats.dayOffs} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="Днів відпустки" value={myMonthStats.vacationDays} />
          </Card>
        </Col>
      </Row>

      <Card>
        <Spin spinning={loading}>
          <Calendar
            className={styles.calendar}
            value={month}
            onPanelChange={(value) => setMonth(value)}
            onSelect={(date, { source }) => {
              setMonth(date);
              if (source === "date") setOpenDate(date);
            }}
            cellRender={(date, info) => (info.type === "date" ? cellRender(date) : null)}
            headerRender={() => (
              <Flex vertical gap={12} style={{ marginBottom: 12 }}>
                <Flex justify="space-between" align="center" wrap gap={12}>
                  <Space>
                    <Button icon={<LeftOutlined />} onClick={() => setMonth(month.subtract(1, "month"))} aria-label="Попередній місяць" />
                    <Button onClick={() => setMonth(dayjs())}>Сьогодні</Button>
                    <Button icon={<RightOutlined />} onClick={() => setMonth(month.add(1, "month"))} aria-label="Наступний місяць" />
                    <Typography.Title level={4} style={{ margin: 0, textTransform: "capitalize" }}>
                      {month.format("MMMM YYYY")}
                    </Typography.Title>
                  </Space>
                  {isAdmin && (
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setAssignOpen(true)}>
                      Призначити графік
                    </Button>
                  )}
                </Flex>
                <Flex justify="space-between" align="center" wrap gap={12}>
                  <Space wrap>
                    <Segmented
                      value={scope}
                      onChange={(v) => setScope(v as "all" | "mine")}
                      options={[
                        { value: "all", label: "Усі працівники" },
                        { value: "mine", label: "Мій графік" },
                      ]}
                    />
                    {scope === "all" && (
                      <Select
                        mode="multiple"
                        allowClear
                        placeholder="Фільтр за працівниками"
                        style={{ minWidth: 260 }}
                        maxTagCount="responsive"
                        value={selectedIds}
                        onChange={setSelectedIds}
                        showSearch={{ optionFilterProp: "label" }}
                        options={employees.map((e) => ({ value: e.id, label: e.name }))}
                      />
                    )}
                  </Space>
                  <Checkbox.Group
                    value={types}
                    onChange={(v) => setTypes(v as ShiftType[])}
                    options={ALL_TYPES.map((t) => ({
                      value: t,
                      label: (
                        <span>
                          <span className={styles.legendDot} style={{ background: DOT_COLORS[t] }} />
                          {SHIFT_TYPES[t].label}
                        </span>
                      ),
                    }))}
                  />
                </Flex>
              </Flex>
            )}
          />
        </Spin>
      </Card>

      <DayDrawer
        date={openDate}
        shifts={openDate ? (byDate.get(openDate.format(DATE_FORMAT)) ?? []) : []}
        onClose={() => setOpenDate(null)}
      />
      {isAdmin && <AssignScheduleModal open={assignOpen} month={month} onClose={() => setAssignOpen(false)} />}
    </Flex>
  );
}
