"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MoscowBoardGrid } from "@/components/dashboard/moscow-board-grid";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EFFORT_SPLIT_HOURS, IMPACT_SPLIT } from "@/lib/moscow";
import type { WorkspaceTask } from "@/lib/schemas/workspace-task";
import { cn } from "@/lib/utils";

export function DashboardPrioritySection() {
  const [tasks, setTasks] = useState<WorkspaceTask[] | null>(null);

  useEffect(() => {
    void fetch("/api/tasks", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { tasks?: WorkspaceTask[] } | null) => {
        if (d && Array.isArray(d.tasks)) setTasks(d.tasks);
        else setTasks([]);
      })
      .catch(() => setTasks([]));
  }, []);

  if (tasks === null) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task priority (MoSCoW)</CardTitle>
          <CardDescription>Impact vs effort for your visible workspace tasks.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading tasks…</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="text-base">Task priority (MoSCoW)</CardTitle>
          <CardDescription>
            Four-quadrant board: impact vs effort. Split lines at impact &gt;{" "}
            {IMPACT_SPLIT} and effort &gt; {EFFORT_SPLIT_HOURS}h.
          </CardDescription>
        </div>
        <Link
          href="/tasks"
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "inline-flex min-h-10 shrink-0 items-center justify-center sm:mt-0.5"
          )}
        >
          Modify
        </Link>
      </CardHeader>
      <CardContent>
        <MoscowBoardGrid tasks={tasks} />
      </CardContent>
    </Card>
  );
}
