"use client";

import { useMemo, useState } from "react";
import { Alert, Card, Col, DatePicker, Flex, Row, Statistic, Table, Tag, Typography } from "antd";
import { ClockCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import EmployeeAvatar from "../EmployeeAvatar";
import { useAuth } from "../AuthContext";
import { useAppSelector } from "@/lib/store";
import { useMonthStats } from "@/hooks/useMonthStats";
import { SHIFT_TYPES, type Employee, type EmployeeStats, type Shift } from "@/lib/types";

type Row = EmployeeStats & { employee: Employee };

export default function HoursReport() {
  const { user, isAdmin } = useAuth();
  const employees = useAppSelector((state) => state.employees.items);
  const [month, setMonth] = useState(() => dayjs());
  const { stats, shifts, loading, error } = useMonthStats(month, isAdmin ? undefined : user?.id);

  const rows: Row[] = useMemo(() => {
    const byId = new Map(employees.map((e) => [e.id, e]));
    return stats.flatMap((s) => {
      const employee = byId.get(s.userId);
      return employee ? [{ ...s, employee }] : [];
    });
  }, [stats, employees]);

  const mine = stats.find((s) => s.userId === user?.id);
  const totals = rows.reduce((acc, r) => ({ hours: acc.hours + r.hours, workDays: acc.workDays + r.workDays }), {
    hours: 0,
    workDays: 0,
  });

  const shiftsByUser = useMemo(() => {
    const map = new Map<string, Shift[]>();
    for (const s of shifts) map.set(s.userId, [...(map.get(s.userId) ?? []), s]);
    return map;
  }, [shifts]);

  const shiftsTable = (list: Shift[]) => (
    <Table<Shift>
      rowKey="id"
      size="small"
      pagination={false}
      dataSource={list.filter((s) => s.type !== "dayoff")}
      columns={[
        { title: "Дата", dataIndex: "date", render: (d: string) => dayjs(d).format("dd, DD.MM") },
        { title: "Тип", dataIndex: "type", render: (t: Shift["type"]) => <Tag color={SHIFT_TYPES[t].color}>{SHIFT_TYPES[t].label}</Tag> },
        { title: "Час", key: "time", render: (_, s) => (s.start && s.end ? `${s.start}–${s.end}` : "—") },
        { title: "Години", dataIndex: "hours", align: "right", render: (h: number, s) => (s.type === "work" ? h : "—") },
        { title: "Примітка", dataIndex: "note" },
      ]}
    />
  );

  return (
    <Flex vertical gap={16}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          <ClockCircleOutlined /> Відпрацьовані години
        </Typography.Title>
        <DatePicker picker="month" value={month} onChange={(v) => v && setMonth(v)} allowClear={false} format="MMMM YYYY" />
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card size="small" loading={loading}>
            <Statistic title="Мої години" value={mine?.hours ?? 0} suffix="год" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" loading={loading}>
            <Statistic title="Мої робочі дні" value={mine?.workDays ?? 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" loading={loading}>
            <Statistic
              title="Середньо за зміну"
              value={mine?.workDays ? mine.hours / mine.workDays : 0}
              precision={1}
              suffix="год"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" loading={loading}>
            <Statistic title="Днів відпустки" value={mine?.vacationDays ?? 0} />
          </Card>
        </Col>
      </Row>

      {isAdmin ? (
        <Card title={`Усі працівники — ${month.format("MMMM YYYY")}`}>
          <Table<Row>
            rowKey="userId"
            loading={loading}
            dataSource={rows}
            pagination={false}
            scroll={{ x: true }}
            expandable={{
              expandedRowRender: (r) => shiftsTable(shiftsByUser.get(r.userId) ?? []),
              rowExpandable: (r) => (shiftsByUser.get(r.userId) ?? []).some((s) => s.type !== "dayoff"),
            }}
            columns={[
              {
                title: "Працівник",
                key: "employee",
                sorter: (a, b) => a.employee.name.localeCompare(b.employee.name, "uk"),
                render: (_, r) => (
                  <Flex align="center" gap={8}>
                    <EmployeeAvatar employee={r.employee} size="small" />
                    {r.employee.name}
                  </Flex>
                ),
              },
              { title: "Робочих днів", dataIndex: "workDays", align: "right", sorter: (a, b) => a.workDays - b.workDays },
              { title: "Годин", dataIndex: "hours", align: "right", sorter: (a, b) => a.hours - b.hours, defaultSortOrder: "descend" },
              { title: "Вихідних", dataIndex: "dayOffs", align: "right" },
              { title: "Відпустка, днів", dataIndex: "vacationDays", align: "right" },
            ]}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  <Typography.Text strong>Разом</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <Typography.Text strong>{totals.workDays}</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right">
                  <Typography.Text strong>{totals.hours}</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4} colSpan={2} />
              </Table.Summary.Row>
            )}
          />
        </Card>
      ) : (
        <Card title={`Мої зміни — ${month.format("MMMM YYYY")}`} loading={loading}>
          {shiftsTable(shifts)}
        </Card>
      )}
    </Flex>
  );
}
