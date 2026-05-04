"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ListTodo } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useAttendance } from "@/lib/attendance-context";
import type { DailyAttendanceEntry } from "@/lib/schemas/attendance";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DailyLogDialog } from "@/components/attendance/daily-log-dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AttendanceExportMenu } from "@/components/attendance/attendance-export-menu";
import { cn } from "@/lib/utils";

function monthKey(isoDate: string) {
  return isoDate.slice(0, 7);
}

function formatMonthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function taskSummary(entry: DailyAttendanceEntry) {
  const parts = entry.tasks.slice(0, 2).map((t) => {
    const tagPart =
      t.tags && t.tags.length > 0 ? ` [${t.tags.join(", ")}]` : "";
    return `${t.title}${tagPart}`;
  });
  const extra = entry.tasks.length > 2 ? ` +${entry.tasks.length - 2}` : "";
  return (parts.join(", ") || "—") + extra;
}

function uniqueTags(entry: DailyAttendanceEntry) {
  const s = new Set<string>();
  for (const t of entry.tasks) {
    for (const tag of t.tags ?? []) s.add(tag);
  }
  return [...s].sort();
}

function uniqueCategories(entry: DailyAttendanceEntry) {
  return [...new Set(entry.tasks.map((t) => t.category))];
}

function formatMinutesShort(m: number) {
  if (m <= 0) return "—";
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h === 0) return `${mm}m`;
  return mm === 0 ? `${h}h` : `${h}h ${mm}m`;
}

export default function AttendancePage() {
  const { session } = useAuth();
  const pathname = usePathname();
  const { entries, status, lastError, refresh } = useAttendance();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hrFilter, setHrFilter] = useState<string>("all");
  const [hrIds, setHrIds] = useState<string[]>([]);

  const isHr = session?.role === "hr";
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = monthKey(today);

  const targetEmployeeId =
    isHr && hrFilter !== "all" ? hrFilter : session?.employeeId ?? "";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("log") !== "1") return;
    queueMicrotask(() => {
      setDialogOpen(true);
      window.history.replaceState(null, "", pathname);
    });
  }, [pathname]);

  useEffect(() => {
    if (!session || session.role !== "hr") return;
    void fetch("/api/users", { credentials: "include" })
      .then((r) => r.json())
      .then((d: { employeeIds?: string[] }) => {
        if (Array.isArray(d.employeeIds)) setHrIds(d.employeeIds);
      })
      .catch(() => setHrIds([]));
  }, [session]);

  const filtered = useMemo(() => {
    if (!session) return [];
    let rows = entries;
    if (!isHr) {
      rows = rows.filter(
        (r) => r.employeeId.toUpperCase() === session.employeeId.toUpperCase()
      );
    } else if (hrFilter !== "all") {
      rows = rows.filter(
        (r) => r.employeeId.toUpperCase() === hrFilter.toUpperCase()
      );
    }
    return [...rows].sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, isHr, hrFilter, session]);

  const monthForGroup = monthKey(today);
  const grouped = {
    current: [] as DailyAttendanceEntry[],
    previous: [] as DailyAttendanceEntry[],
  };
  for (const r of filtered) {
    if (monthKey(r.date) === monthForGroup) grouped.current.push(r);
    else grouped.previous.push(r);
  }

  const todayRecord =
    session && targetEmployeeId
      ? entries.find(
          (e) =>
            e.date === today &&
            e.employeeId.toUpperCase() === targetEmployeeId.toUpperCase()
        )
      : undefined;

  const ids = isHr && hrIds.length > 0 ? hrIds : session ? [session.employeeId] : [];

  if (!session) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Attendance</h1>
          <p className="text-sm text-muted-foreground">
            This month and earlier rows.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5"
            )}
          >
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
          <Link
            href="/tasks"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5"
            )}
          >
            <ListTodo className="size-4" />
            Tasks
          </Link>
          {isHr && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                View as
              </span>
              <Select
                value={hrFilter}
                onValueChange={(v) => {
                  if (v) setHrFilter(v);
                }}
              >
                <SelectTrigger className="min-h-10 w-full min-w-0 sm:min-w-[220px]">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All employees</SelectItem>
                  {ids.map((id) => (
                    <SelectItem key={id} value={id}>
                      {id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <AttendanceExportMenu isHr={Boolean(isHr)} hrEmployeeFilter={hrFilter} />
          <Button
            type="button"
            className="min-h-10"
            onClick={() => void refresh()}
          >
            Refresh
          </Button>
          <Button type="button" className="min-h-10" onClick={() => setDialogOpen(true)}>
            {todayRecord ? "Update today" : "Log today"}
          </Button>
        </div>
      </div>

      {lastError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {lastError}
        </p>
      )}
      {status === "loading" && (
        <p className="text-sm text-muted-foreground">Loading attendance…</p>
      )}

      <DailyLogDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        employeeId={targetEmployeeId}
        existing={todayRecord}
      />

      <AttendanceSection
        title="Current month"
        subtitle={formatMonthLabel(currentMonth)}
        rows={grouped.current}
        emptyHint="No entries yet this month."
        showHrMeta={Boolean(isHr)}
      />

      <Separator />

      <AttendanceSection
        title="Previous months"
        subtitle="Older timesheet rows"
        rows={grouped.previous}
        emptyHint="No prior months in this dataset."
        showHrMeta={Boolean(isHr)}
      />
    </div>
  );
}

function AttendanceSection({
  title,
  subtitle,
  rows,
  emptyHint,
  showHrMeta,
}: {
  title: string;
  subtitle: string;
  rows: DailyAttendanceEntry[];
  emptyHint: string;
  showHrMeta: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyHint}</p>
        ) : (
          <div className="max-h-[min(420px,55vh)] overflow-auto rounded-lg border">
            <Table
              className={
                showHrMeta ? "min-w-[1100px]" : "min-w-[720px]"
              }
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>In</TableHead>
                  <TableHead>Out</TableHead>
                  {showHrMeta ? (
                    <>
                      <TableHead className="whitespace-nowrap">
                        Late (HR)
                      </TableHead>
                      <TableHead className="whitespace-nowrap">
                        W/E OT
                      </TableHead>
                      <TableHead className="whitespace-nowrap">
                        Hol OT
                      </TableHead>
                      <TableHead className="whitespace-nowrap">
                        Post-5pm
                      </TableHead>
                    </>
                  ) : null}
                  <TableHead>Done</TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead className="min-w-[120px]">Tags</TableHead>
                  <TableHead className="min-w-[200px]">Tasks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => {
                  const done = r.tasks.filter((t) => t.done).length;
                  const sum = taskSummary(r);
                  const hr = r.hrMeta;
                  return (
                    <TableRow key={`${r.employeeId}-${r.date}`}>
                      <TableCell className="whitespace-nowrap font-medium">
                        {r.date}
                      </TableCell>
                      <TableCell>{r.employeeId}</TableCell>
                      <TableCell>{r.inTime}</TableCell>
                      <TableCell>{r.outTime}</TableCell>
                      {showHrMeta ? (
                        <>
                          <TableCell className="text-xs">
                            {hr?.isLateForHr
                              ? formatMinutesShort(hr.lateMinutes)
                              : "—"}
                          </TableCell>
                          <TableCell className="text-xs">
                            {formatMinutesShort(hr?.weekendOvertimeMinutes ?? 0)}
                          </TableCell>
                          <TableCell className="text-xs">
                            {hr?.holidayOvertimeMinutes
                              ? formatMinutesShort(hr.holidayOvertimeMinutes)
                              : "—"}
                          </TableCell>
                          <TableCell className="text-xs">
                            {formatMinutesShort(hr?.eveningOvertimeMinutes ?? 0)}
                          </TableCell>
                        </>
                      ) : null}
                      <TableCell>
                        {done}/{r.tasks.length}
                      </TableCell>
                      <TableCell className="max-w-[160px]">
                        <div className="flex flex-wrap gap-1">
                          {uniqueCategories(r).map((c) => (
                            <Badge key={c} variant="secondary" className="text-xs">
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="flex flex-wrap gap-1">
                          {uniqueTags(r).length === 0 ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : (
                            uniqueTags(r).map((tag) => (
                              <Badge
                                key={tag}
                                variant="outline"
                                className="text-xs font-normal"
                              >
                                {tag}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[320px] text-muted-foreground text-sm">
                        {sum.length > 30 ? `${sum.slice(0, 30)}…` : sum}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
