"use client";

import { useState, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { App as AntApp, ConfigProvider } from "antd";
import ukUA from "antd/locale/uk_UA";
import dayjs from "dayjs";
import "dayjs/locale/uk";
import { makeStore } from "@/lib/store";
import { AuthProvider } from "@/components/AuthContext";

dayjs.locale("uk");

export default function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  return (
    <ConfigProvider
        locale={ukUA}
        theme={{
          token: { colorPrimary: "#1677ff", borderRadius: 8 },
        }}
      >
        <AntApp>
          <ReduxProvider store={store}>
            <AuthProvider>{children}</AuthProvider>
          </ReduxProvider>
        </AntApp>
    </ConfigProvider>
  );
}
