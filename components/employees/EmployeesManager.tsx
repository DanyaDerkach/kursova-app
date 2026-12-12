"use client";

import { useState } from "react";
import { App, Button, Card, ColorPicker, Flex, Form, Input, Modal, Popconfirm, Radio, Space, Table, Tag, Typography } from "antd";
import { DeleteOutlined, EditOutlined, UserAddOutlined } from "@ant-design/icons";
import EmployeeAvatar from "../EmployeeAvatar";
import { useAuth } from "../AuthContext";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { createEmployee, deleteEmployee, updateEmployee, type EmployeeInput } from "@/lib/store/employeesSlice";
import type { Employee } from "@/lib/types";

const PALETTE = ["#1677ff", "#eb2f96", "#fa8c16", "#13c2c2", "#722ed1", "#52c41a", "#f5222d", "#2f54eb", "#faad14"];

type FormValues = Omit<EmployeeInput, "color"> & { color: string | { toHexString(): string } };

export default function EmployeesManager() {
  const { user } = useAuth();
  const { items, status } = useAppSelector((state) => state.employees);
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<Employee | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [initialValues, setInitialValues] = useState<Partial<FormValues>>({});

  const openCreate = () => {
    setEditing(null);
    setInitialValues({ role: "employee", color: PALETTE[items.length % PALETTE.length] });
    setOpen(true);
  };

  const openEdit = (employee: Employee) => {
    setEditing(employee);
    setInitialValues({ ...employee, password: undefined });
    setOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    const input: EmployeeInput = {
      ...values,
      color: typeof values.color === "string" ? values.color : values.color.toHexString(),
      password: values.password || undefined,
    };
    setSaving(true);
    try {
      if (editing) {
        await dispatch(updateEmployee({ id: editing.id, input })).unwrap();
        message.success("Дані працівника оновлено");
      } else {
        await dispatch(createEmployee(input)).unwrap();
        message.success("Працівника додано");
      }
      setOpen(false);
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Не вдалося зберегти");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteEmployee(id)).unwrap();
      message.success("Працівника видалено");
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Не вдалося видалити");
    }
  };

  return (
    <Card
      title="Працівники"
      extra={
        <Button type="primary" icon={<UserAddOutlined />} onClick={openCreate}>
          Додати працівника
        </Button>
      }
    >
      <Table<Employee>
        rowKey="id"
        loading={status === "loading"}
        dataSource={items}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        scroll={{ x: true }}
        columns={[
          {
            title: "Працівник",
            dataIndex: "name",
            sorter: (a, b) => a.name.localeCompare(b.name, "uk"),
            render: (_, e) => (
              <Flex align="center" gap={8}>
                <EmployeeAvatar employee={e} />
                <Flex vertical>
                  <Typography.Text strong>{e.name}</Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {e.email}
                  </Typography.Text>
                </Flex>
              </Flex>
            ),
          },
          { title: "Посада", dataIndex: "position" },
          {
            title: "Роль",
            dataIndex: "role",
            filters: [
              { text: "Адміністратор", value: "admin" },
              { text: "Працівник", value: "employee" },
            ],
            onFilter: (value, e) => e.role === value,
            render: (role) =>
              role === "admin" ? <Tag color="purple">Адміністратор</Tag> : <Tag color="blue">Працівник</Tag>,
          },
          {
            title: "",
            key: "actions",
            align: "right",
            render: (_, e) => (
              <Space>
                <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(e)} aria-label="Редагувати" />
                <Popconfirm
                  title="Видалити працівника?"
                  description="Його графік також буде видалено."
                  okText="Видалити"
                  okButtonProps={{ danger: true }}
                  cancelText="Скасувати"
                  onConfirm={() => handleDelete(e.id)}
                  disabled={e.id === user?.id}
                >
                  <Button type="text" danger icon={<DeleteOutlined />} disabled={e.id === user?.id} aria-label="Видалити" />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={open}
        title={editing ? "Редагування працівника" : "Новий працівник"}
        okText="Зберегти"
        onOk={handleSave}
        confirmLoading={saving}
        onCancel={() => setOpen(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" preserve={false} initialValues={initialValues}>
          <Form.Item name="name" label="Ім'я та прізвище" rules={[{ required: true, min: 2, message: "Вкажіть ім'я" }]}>
            <Input/>
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Некоректний email" }]}>
            <Input/>
          </Form.Item>
          <Form.Item name="position" label="Посада">
            <Input/>
          </Form.Item>
          <Form.Item
            name="password"
            label={editing ? "Новий пароль (необов'язково)" : "Пароль"}
            rules={[{ required: !editing, message: "Вкажіть пароль" }, { min: 6, message: "Мінімум 6 символів" }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Flex gap={24}>
            <Form.Item name="role" label="Роль">
              <Radio.Group
                optionType="button"
                disabled={editing?.id === user?.id}
                options={[
                  { value: "employee", label: "Працівник" },
                  { value: "admin", label: "Адміністратор" },
                ]}
              />
            </Form.Item>
            <Form.Item name="color" label="Колір іконки">
              <ColorPicker disabledAlpha presets={[{ label: "Палітра", colors: PALETTE }]} />
            </Form.Item>
          </Flex>
        </Form>
      </Modal>
    </Card>
  );
}
