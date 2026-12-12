"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button, Dropdown, Flex, Layout, Menu, Skeleton, Tag, Typography, theme } from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useAuth } from "./AuthContext";
import EmployeeAvatar from "./EmployeeAvatar";
import { useAppDispatch } from "@/lib/store";
import { fetchEmployees } from "@/lib/store/employeesSlice";

const { Header, Sider, Content } = Layout;

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, loading, isAdmin, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();

  useEffect(() => {
    if (user) dispatch(fetchEmployees());
  }, [user, dispatch]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const items = [
    { key: "/", icon: <CalendarOutlined />, label: <Link href="/">Календар</Link> },
    { key: "/hours", icon: <ClockCircleOutlined />, label: <Link href="/hours">Відпрацьовані години</Link> },
    ...(isAdmin ? [{ key: "/employees", icon: <TeamOutlined />, label: <Link href="/employees">Працівники</Link> }] : []),
  ];

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} trigger={null} breakpoint="lg" onBreakpoint={setCollapsed} theme="light">
        <Flex align="center" gap={8} style={{ height: 64, padding: "0 24px", overflow: "hidden" }}>
          <CalendarOutlined style={{ fontSize: 22, color: token.colorPrimary }} />
          {!collapsed && (
            <Typography.Text strong style={{ whiteSpace: "nowrap" }}>
              Робочий графік
            </Typography.Text>
          )}
        </Flex>
        <Menu mode="inline" selectedKeys={[pathname]} items={items} style={{ borderInlineEnd: 0 }} />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Згорнути меню"
          />
          {!user ? (
            <Skeleton.Button active style={{ width: 220 }} />
          ) : (
          <Dropdown
            menu={{
              items: [{ key: "logout", icon: <LogoutOutlined />, label: "Вийти", onClick: handleLogout }],
            }}
          >
            <Flex align="center" gap={8} style={{ cursor: "pointer" }}>
              <EmployeeAvatar employee={user} />
              <Flex vertical style={{ lineHeight: 1.2 }}>
                <Typography.Text strong>{user.name}</Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {user.position}
                </Typography.Text>
              </Flex>
              <Tag color={isAdmin ? "purple" : "blue"} style={{ marginInlineEnd: 0 }}>
                {isAdmin ? "Адміністратор" : "Працівник"}
              </Tag>
            </Flex>
          </Dropdown>
          )}
        </Header>
        <Content style={{ padding: 24 }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
