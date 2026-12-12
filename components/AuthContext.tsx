"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import type { Employee } from "@/lib/types";

interface AuthContextValue {
  user: Employee | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<Employee>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(
    () =>
      api<{ user: Employee }>("/api/auth/me")
        .then(({ user }) => user)
        .catch(() => null),
    [],
  );

  const refresh = useCallback(async () => {
    setUser(await loadUser());
  }, [loadUser]);

  useEffect(() => {
    let cancelled = false;
    loadUser().then((user) => {
      if (cancelled) return;
      setUser(user);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [loadUser]);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await api<{ user: Employee }>("/api/auth/login", {
      method: "POST",
      json: { email, password },
    });
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === "admin", login, logout, refresh }),
    [user, loading, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth має використовуватись всередині AuthProvider");
  return ctx;
}
