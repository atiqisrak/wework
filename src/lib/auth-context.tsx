"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { recordRecentAccount } from "@/lib/client-storage";
import type { UserRole } from "@/lib/mock-users";

export interface Session {
  role: UserRole;
  employeeId: string;
  displayName: string;
}

interface AuthContextValue {
  session: Session | null;
  login: (input: {
    employeeId: string;
    pin: string;
    role: UserRole;
  }) => Promise<{ ok: true } | { ok: false; message: string }>;
  logout: () => Promise<void>;
  hydrated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { session: Session | null }) => {
        startTransition(() => {
          setSession(data.session ?? null);
          setHydrated(true);
        });
      })
      .catch(() => {
        startTransition(() => {
          setSession(null);
          setHydrated(true);
        });
      });
  }, []);

  const login = useCallback(
    async (input: {
      employeeId: string;
      pin: string;
      role: UserRole;
    }): Promise<{ ok: true } | { ok: false; message: string }> => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          message: data?.message ?? "Sign in failed",
        };
      }
      const sess = data.session as Session;
      setSession(sess);
      recordRecentAccount({
        employeeId: sess.employeeId,
        displayName: sess.displayName,
        role: sess.role,
      });
      return { ok: true };
    },
    []
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, login, logout, hydrated }),
    [session, login, logout, hydrated]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
