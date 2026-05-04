"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { MoscowBoardGrid } from "@/components/dashboard/moscow-board-grid";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import type { WorkspaceTask } from "@/lib/schemas/workspace-task";
import {
  deriveMoscowLabel,
  moscowShort,
  moscowTitle,
} from "@/lib/moscow";

export default function TasksPage() {
  const { session, hydrated } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<WorkspaceTask[] | null>(null);
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [editTask, setEditTask] = useState<WorkspaceTask | null>(null);

  const isHr = session?.role === "hr";

  const loadTasks = useCallback(async () => {
    setError(null);
    const r = await fetch("/api/tasks", { credentials: "include" });
    if (r.status === 401) {
      router.replace("/");
      return;
    }
    if (!r.ok) {
      setError("Could not load tasks.");
      return;
    }
    const data = (await r.json()) as { tasks?: WorkspaceTask[] };
    if (Array.isArray(data.tasks)) {
      setTasks(data.tasks);
    }
  }, [router]);

  const loadEmployeeIds = useCallback(async () => {
    if (!isHr) return;
    const r = await fetch("/api/users", { credentials: "include" });
    if (!r.ok) return;
    const data = (await r.json()) as { employeeIds?: string[] };
    if (Array.isArray(data.employeeIds)) {
      setEmployeeIds(data.employeeIds);
    }
  }, [isHr]);

  useEffect(() => {
    if (!hydrated || !session) return;
    void loadTasks();
    void loadEmployeeIds();
  }, [hydrated, session, loadTasks, loadEmployeeIds]);

  function openCreate() {
    setDialogMode("create");
    setEditTask(null);
    setDialogOpen(true);
  }

  function openEdit(t: WorkspaceTask) {
    setDialogMode("edit");
    setEditTask(t);
    setDialogOpen(true);
  }

  async function handleDelete(t: WorkspaceTask) {
    if (!window.confirm(`Delete task “${t.title}”?`)) return;
    setError(null);
    const r = await fetch(`/api/tasks/${encodeURIComponent(t.id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) {
      setError(data.error ?? "Delete failed");
      return;
    }
    void loadTasks();
  }

  if (!hydrated || !session) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground">
            Workspace backlog — not the same rows as daily attendance tasks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
          >
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
          <Link
            href="/attendance"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
          >
            <ClipboardList className="size-4" />
            Attendance
          </Link>
          {isHr ? (
            <Button
              type="button"
              className="min-h-10 gap-2"
              onClick={openCreate}
            >
              <Plus className="size-4" />
              New task
            </Button>
          ) : null}
        </div>
      </div>

      {!isHr ? (
        <Card className="border-dashed">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ListTodo className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Your view</CardTitle>
            </div>
            <CardDescription>
              You see tasks that are unassigned or assigned to you. HR admins can
              manage all tasks.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden />
              <CardTitle className="text-base">MoSCoW board</CardTitle>
            </div>
            <CardDescription>
              Same four-quadrant view as the dashboard. Use the pencil on a row to adjust
              status, effort, and impact for tasks you can see.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {tasks === null ? (
            <p className="text-sm text-muted-foreground">Loading board…</p>
          ) : (
            <MoscowBoardGrid tasks={tasks} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task list</CardTitle>
          <CardDescription>
            {isHr
              ? "HR can edit all fields for tasks they create or assign. Assignees set their own effort and impact when a task is assigned to them."
              : "Open a task to update status, effort, and impact (MoSCoW position)."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tasks === null ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No workspace tasks yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table className="min-w-[880px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Effort</TableHead>
                    <TableHead>Impact</TableHead>
                    <TableHead>MoSCoW</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="max-w-[240px] font-medium">
                        {t.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal">
                          {t.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">
                        {t.status.replace("_", " ")}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {t.assigneeEmployeeId ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {t.effortHours ?? 2}h
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {t.impactScore ?? 3}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="font-normal"
                          title={moscowTitle(
                            deriveMoscowLabel(
                              t.effortHours ?? 2,
                              t.impactScore ?? 3
                            )
                          )}
                        >
                          {moscowShort(
                            deriveMoscowLabel(
                              t.effortHours ?? 2,
                              t.impactScore ?? 3
                            )
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {t.dueDate ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-9 min-h-10 min-w-10"
                            aria-label="Edit task"
                            onClick={() => openEdit(t)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          {isHr ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-9 min-h-10 min-w-10 text-destructive hover:bg-destructive/10"
                              aria-label="Delete task"
                              onClick={() => void handleDelete(t)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {isHr ? (
        <TaskDialog
          mode={dialogMode}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          task={editTask}
          employeeIds={employeeIds}
          canManageAllFields={isHr}
          hrEmployeeId={session.employeeId}
          onSaved={() => void loadTasks()}
        />
      ) : (
        <TaskDialog
          mode={dialogMode}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          task={editTask}
          employeeIds={employeeIds}
          canManageAllFields={false}
          hrEmployeeId={session.employeeId}
          onSaved={() => void loadTasks()}
        />
      )}
    </div>
  );
}
