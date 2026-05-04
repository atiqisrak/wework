"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/lib/auth-context";
import type { DailyAttendanceEntry } from "@/lib/schemas/attendance";
import { isoDaysAgo, isoToday } from "@/lib/date-range";

type Status = "idle" | "loading" | "revalidating" | "error";

interface AttendanceContextValue {
  entries: DailyAttendanceEntry[];
  status: Status;
  lastError: string | null;
  refresh: () => Promise<void>;
  saveDailyEntry: (entry: DailyAttendanceEntry) => Promise<{ ok: true } | { ok: false; message: string }>;
}

const AttendanceContext = createContext<AttendanceContextValue | null>(null);

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [entries, setEntries] = useState<DailyAttendanceEntry[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [lastError, setLastError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!session) return;
    setStatus((s) => (s === "idle" ? "loading" : "revalidating"));
    setLastError(null);
    try {
      const params = new URLSearchParams({
        from: isoDaysAgo(400),
        to: isoToday(),
      });
      const res = await fetch(`/api/attendance?${params}`, {
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { entries: DailyAttendanceEntry[] };
      setEntries(data.entries ?? []);
      setStatus("idle");
    } catch (e) {
      setLastError(e instanceof Error ? e.message : "Failed to load attendance");
      setStatus("error");
    }
  }, [session]);

  useEffect(() => {
    queueMicrotask(() => {
      void refresh();
    });
  }, [refresh]);

  const saveDailyEntry = useCallback(
    async (entry: DailyAttendanceEntry) => {
      try {
        const res = await fetch("/api/attendance", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          return { ok: false as const, message: err?.error ?? `HTTP ${res.status}` };
        }
        await refresh();
        return { ok: true as const };
      } catch (e) {
        return {
          ok: false as const,
          message: e instanceof Error ? e.message : "Save failed",
        };
      }
    },
    [refresh]
  );

  const value = useMemo(
    () => ({
      entries,
      status,
      lastError,
      refresh,
      saveDailyEntry,
    }),
    [entries, status, lastError, refresh, saveDailyEntry]
  );

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) throw new Error("useAttendance must be used within AttendanceProvider");
  return ctx;
}
