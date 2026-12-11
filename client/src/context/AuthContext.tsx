"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface User {
  id: number;
  name: string;
  email: string;
}

export type AuthResult =
  | { ok: true }
  | { ok: false; message?: string; errors?: Record<string, string> };

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

async function post(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => active && setUser(data))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const submit = async (url: string, body: unknown): Promise<AuthResult> => {
    try {
      const { res, data } = await post(url, body);
      if (res.ok) {
        setUser(data);
        return { ok: true };
      }
      return { ok: false, message: data.message, errors: data.errors };
    } catch {
      return { ok: false, message: "Could not reach the server. Please try again." };
    }
  };

  const value: AuthState = {
    user,
    loading,
    login: (email, password) => submit("/api/auth/login", { email, password }),
    register: (name, email, password) =>
      submit("/api/auth/register", { name, email, password }),
    logout: async () => {
      await post("/api/auth/logout").catch(() => {});
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}