"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { useAttendance } from "@/lib/attendance-context";
import { addCalendarDaysIso, isoToday } from "@/lib/date-range";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  EmployeeHoursChart,
  HrCheckInsChart,
  HrDepartmentChart,
  HrHiringPipelineChart,
  HrOvertimeTrendChart,
  HrTaskStatusDoughnut,
} from "@/components/dashboard/dashboard-charts";
import { DashboardPrioritySection } from "@/components/dashboard/dashboard-priority-section";
import {
  employeeKpis,
  hrKpis,
} from "@/lib/mock-analytics";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ListTodo,
  Map,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function StatCard({
  title,
  value,
  hint,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function TodayPlanFromYesterdayCard({ employeeId }: { employeeId: string }) {
  const { entries } = useAttendance();
  const today = isoToday();
  const yIso = addCalendarDaysIso(today, -1);
  const plans = useMemo(() => {
    const row = entries.find(
      (e) =>
        e.date === yIso &&
        e.employeeId.toUpperCase() === employeeId.toUpperCase()
    );
    return (row?.nextDayPlans ?? []).filter((p) => p.title.trim());
  }, [entries, employeeId, yIso]);

  if (plans.length === 0) return null;

  return (
    <Card className="border-primary/35 bg-primary/5">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <CardTitle className="text-base">Today&apos;s focus</CardTitle>
            <CardDescription>
              You planned these yesterday — carry them in your log or adjust as needed.
            </CardDescription>
          </div>
        </div>
        <Link
          href="/attendance?log=1"
          className={cn(buttonVariants({ size: "sm" }), "shrink-0 gap-2")}
        >
          <ClipboardList className="size-4" />
          Open today&apos;s log
        </Link>
      </CardHeader>
      <CardContent>
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          {plans.slice(0, 12).map((p) => (
            <li key={p.id}>
              <span className="font-medium text-foreground">{p.title}</span>
              <span className="text-xs"> · {p.category}</span>
            </li>
          ))}
        </ul>
        {plans.length > 12 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            +{plans.length - 12} more in your daily log
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { session } = useAuth();
  if (!session) return null;

  const isHr = session.role === "hr";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {session.displayName} ({session.employeeId})
        </p>
      </div>

      <TodayPlanFromYesterdayCard employeeId={session.employeeId} />

      <Card className="border-dashed">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Attendance</CardTitle>
            <CardDescription>
              Review timesheets and log today&apos;s work.
            </CardDescription>
          </div>
          <Link
            href="/attendance"
            className={cn(buttonVariants({ size: "sm" }), "gap-2 shrink-0")}
          >
            <ClipboardList className="size-4" />
            Open attendance
          </Link>
        </CardHeader>
      </Card>

      <DashboardPrioritySection />

      {isHr ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Team headcount"
              value={hrKpis.headcount}
              hint="Active profiles in this workspace (mock)."
              icon={Users}
            />
            <StatCard
              title="Pending reviews"
              value={hrKpis.pendingReviews}
              hint="Check-ins awaiting HR follow-up."
              icon={CheckCircle2}
            />
            <StatCard
              title="Attendance flags"
              value={hrKpis.openAttendanceFlags}
              hint="Irregular patterns to validate."
              icon={Calendar}
            />
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hours by department</CardTitle>
                <CardDescription>Rolled up for the current period (mock).</CardDescription>
              </CardHeader>
              <CardContent>
                <HrDepartmentChart />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Daily check-ins</CardTitle>
                <CardDescription>Team presence trend (mock).</CardDescription>
              </CardHeader>
              <CardContent>
                <HrCheckInsChart />
              </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Task status mix</CardTitle>
                <CardDescription>Workspace-style backlog snapshot (mock).</CardDescription>
              </CardHeader>
              <CardContent>
                <HrTaskStatusDoughnut />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hiring pipeline</CardTitle>
                <CardDescription>Stages by candidate volume (mock).</CardDescription>
              </CardHeader>
              <CardContent>
                <HrHiringPipelineChart />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Overtime trend</CardTitle>
                <CardDescription>Reported OT hours by week (mock).</CardDescription>
              </CardHeader>
              <CardContent>
                <HrOvertimeTrendChart />
              </CardContent>
            </Card>
          </div>
          <Card className="border-dashed">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Product roadmap and strategy</CardTitle>
                <CardDescription>
                  Roadmap, benchmark stance, and integration boundaries live on a dedicated page.
                </CardDescription>
              </div>
              <Link
                href="/product-roadmap"
                className={cn(buttonVariants({ size: "sm" }), "inline-flex shrink-0 gap-2")}
              >
                <Map className="size-4" aria-hidden />
                Open product roadmap
              </Link>
            </CardHeader>
          </Card>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Hours this week"
              value={`${employeeKpis.hoursThisWeek}h`}
              hint="Based on logged attendance (mock)."
              icon={Clock}
            />
            <StatCard
              title="Days present (month)"
              value={employeeKpis.daysPresentMonth}
              hint="Weekdays with a timesheet row."
              icon={Calendar}
            />
            <StatCard
              title="Streak"
              value={`${employeeKpis.streakDays} days`}
              hint="Consecutive days with activity."
              icon={CheckCircle2}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your hours trend</CardTitle>
              <CardDescription>Last eight weeks (mock series).</CardDescription>
            </CardHeader>
            <CardContent>
              <EmployeeHoursChart />
            </CardContent>
          </Card>
        </>
      )}

      <Separator className="opacity-60" />
      <div className="flex flex-wrap gap-2">
        <Link
          href="/attendance"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <ClipboardList className="size-4" />
          Attendance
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
        <Link
          href="/product-roadmap"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <Map className="size-4" />
          Product roadmap
        </Link>
        {isHr ? (
          <Link
            href="/admin/users"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5"
            )}
          >
            <UserCog className="size-4" />
            User management
          </Link>
        ) : null}
      </div>
    </div>
  );
}
