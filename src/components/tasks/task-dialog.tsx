"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_CATEGORIES } from "@/lib/schemas/attendance";
import type { WorkspaceTask } from "@/lib/schemas/workspace-task";

const STATUSES = [
  "backlog",
  "in_progress",
  "done",
  "cancelled",
] as const;

type Mode = "create" | "edit";

export function TaskDialog({
  mode,
  open,
  onOpenChange,
  task,
  employeeIds,
  canManageAllFields,
  hrEmployeeId,
  onSaved,
}: {
  mode: Mode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: WorkspaceTask | null;
  employeeIds: string[];
  canManageAllFields: boolean;
  /** HR session id — used to detect assigning work to someone else. */
  hrEmployeeId?: string;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [status, setStatus] = useState<string>("backlog");
  const [assignee, setAssignee] = useState<string>("__none__");
  const [dueDate, setDueDate] = useState("");
  const [effortHours, setEffortHours] = useState("2");
  const [impactScore, setImpactScore] = useState("3");
  const [tagsRaw, setTagsRaw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const assignsToOtherEmployee =
    Boolean(canManageAllFields && hrEmployeeId) &&
    assignee !== "__none__" &&
    assignee.toUpperCase() !== (hrEmployeeId ?? "").toUpperCase();
  const showEffortImpactFields = !assignsToOtherEmployee;

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === "create") {
      setTitle("");
      setCategory(TASK_CATEGORIES[0]);
      setStatus("backlog");
      setAssignee("__none__");
      setDueDate("");
      setEffortHours("2");
      setImpactScore("3");
      setTagsRaw("");
    } else if (task) {
      setTitle(task.title);
      setCategory(task.category);
      setStatus(task.status);
      setAssignee(task.assigneeEmployeeId ?? "__none__");
      setDueDate(task.dueDate ?? "");
      setEffortHours(String(task.effortHours ?? 2));
      setImpactScore(String(task.impactScore ?? 3));
      setTagsRaw((task.tags ?? []).join(", "));
    }
  }, [open, mode, task]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const assigneeEmployeeId =
        assignee === "__none__" ? null : assignee;
      const due = dueDate.trim() || null;
      const effort = Number(effortHours);
      const impact = Number(impactScore);
      if (showEffortImpactFields) {
        if (Number.isNaN(effort) || effort < 0.25 || effort > 80) {
          setError("Effort must be between 0.25 and 80 hours.");
          return;
        }
        if (Number.isNaN(impact) || !Number.isInteger(impact) || impact < 1 || impact > 5) {
          setError("Impact must be a whole number from 1 to 5.");
          return;
        }
      }

      if (mode === "create") {
        if (!canManageAllFields) {
          setError("Only HR can create workspace tasks.");
          return;
        }
        const createBody: Record<string, unknown> = {
          title: title.trim(),
          category,
          status,
          tags,
          assigneeEmployeeId,
          dueDate: due,
        };
        if (showEffortImpactFields) {
          createBody.effortHours = effort;
          createBody.impactScore = impact;
        }
        const res = await fetch("/api/tasks", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createBody),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "Create failed");
          return;
        }
      } else if (task) {
        const body = canManageAllFields
          ? assignsToOtherEmployee
            ? {
                title: title.trim(),
                category,
                status,
                tags,
                assigneeEmployeeId,
                dueDate: due,
              }
            : {
                title: title.trim(),
                category,
                status,
                tags,
                effortHours: effort,
                impactScore: impact,
                assigneeEmployeeId,
                dueDate: due,
              }
          : {
              status,
              effortHours: effort,
              impactScore: impact,
            };
        const res = await fetch(`/api/tasks/${encodeURIComponent(task.id)}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "Update failed");
          return;
        }
      }
      onOpenChange(false);
      onSaved();
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create"
                ? "New workspace task"
                : canManageAllFields
                  ? "Edit task"
                  : "Update task priority"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {mode === "create" ? "Create task" : "Edit task fields"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-4">
            {error && (
              <p
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}
            {canManageAllFields ? (
              <div className="space-y-2">
                <Label htmlFor="t-title">Title</Label>
                <Input
                  id="t-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={pending}
                  required
                />
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              {canManageAllFields ? (
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={category}
                    onValueChange={(v) => {
                      if (v) setCategory(v);
                    }}
                  >
                    <SelectTrigger disabled={pending}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TASK_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => {
                    if (v) setStatus(v);
                  }}
                >
                  <SelectTrigger disabled={pending}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {canManageAllFields ? (
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Select
                  value={assignee}
                  onValueChange={(v) => {
                    setAssignee(v ?? "__none__");
                  }}
                >
                  <SelectTrigger disabled={pending}>
                    <SelectValue placeholder="Unassigned" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Unassigned</SelectItem>
                    {employeeIds.map((id) => (
                      <SelectItem key={id} value={id}>
                        {id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {assignsToOtherEmployee ? (
                  <p className="text-xs text-muted-foreground">
                    Effort and impact are set by the assignee when the task is theirs
                    to prioritize.
                  </p>
                ) : null}
              </div>
            ) : null}
            {showEffortImpactFields ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="t-effort">Effort (hours)</Label>
                  <Input
                    id="t-effort"
                    type="number"
                    min={0.25}
                    max={80}
                    step={0.25}
                    value={effortHours}
                    onChange={(e) => setEffortHours(e.target.value)}
                    disabled={pending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-impact">Impact (1–5)</Label>
                  <Input
                    id="t-impact"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={impactScore}
                    onChange={(e) => setImpactScore(e.target.value)}
                    disabled={pending}
                  />
                </div>
              </div>
            ) : null}
            {canManageAllFields ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="t-due">Due date</Label>
                  <Input
                    id="t-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    disabled={pending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="t-tags">Tags (comma-separated)</Label>
                  <Input
                    id="t-tags"
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    disabled={pending}
                    placeholder="e.g. Frontend, Code review"
                  />
                </div>
              </>
            ) : null}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : mode === "create" ? "Create" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
