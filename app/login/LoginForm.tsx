"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useFormik } from "formik";
import { Alert, Button, Card, Form, Input, Space, Typography } from "antd";
import { CalendarOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { loginSchema } from "@/lib/validation";
import styles from "./login.module.css";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setServerError(null);
      try {
        await login(values.email.trim(), values.password);
        const from = searchParams.get("from");
        router.replace(from && from.startsWith("/") ? from : "/");
        router.refresh();
      } catch (e) {
        setServerError(e instanceof Error ? e.message : "Не вдалося увійти");
      }
    },
  });

  const fieldStatus = (name: "email" | "password") =>
    formik.touched[name] && formik.errors[name] ? "error" : undefined;

  return (
    <Card className={styles.card}>
      <Space orientation="vertical" size={4} style={{ width: "100%", marginBottom: 24, textAlign: "center" }}>
        <CalendarOutlined style={{ fontSize: 40, color: "#1677ff" }} />
        <Typography.Title level={3} style={{ margin: 0 }}>
          Робочий графік
        </Typography.Title>
        <Typography.Text type="secondary">Увійдіть, щоб переглянути графік</Typography.Text>
      </Space>

      {serverError && <Alert type="error" title={serverError} showIcon style={{ marginBottom: 16 }} />}

      <Form layout="vertical" onFinish={() => formik.handleSubmit()} component="form">
        <Form.Item
          label="Email"
          validateStatus={fieldStatus("email")}
          help={formik.touched.email && formik.errors.email}
        >
          <Input
            name="email"
            prefix={<MailOutlined />}
            placeholder="name@company.ua"
            autoComplete="username"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </Form.Item>
        <Form.Item
          label="Пароль"
          validateStatus={fieldStatus("password")}
          help={formik.touched.password && formik.errors.password}
        >
          <Input.Password
            name="password"
            prefix={<LockOutlined />}
            autoComplete="current-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={formik.isSubmitting}>
          Увійти
        </Button>
      </Form>
    </Card>
  );
}
