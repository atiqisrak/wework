"use client";

import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type {
  DailyAttendanceEntry,
  DailyTask,
  NextDayPlanItem,
  TaskCategory,
} from "@/lib/schemas/attendance";
import {
  CATEGORY_TAGS,
  sanitizeTagsForCategory,
  TASK_CATEGORIES,
} from "@/lib/schemas/attendance";
import { addCalendarDaysIso } from "@/lib/date-range";
import { useAttendance } from "@/lib/attendance-context";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDuration(inTime: string, outTime: string): string | null {
  const [inh, inm] = inTime.split(":").map(Number);
  const [outh, outm] = outTime.split(":").map(Number);
  if ([inh, inm, outh, outm].some((n) => Number.isNaN(n))) return null;
  const start = inh * 60 + inm;
  let end = outh * 60 + outm;
  if (end < start) end += 24 * 60;
  const mins = end - start;
  if (mins <= 0) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}

function newTask(): DailyTask {
  return {
    id: crypto.randomUUID(),
    title: "",
    category: "Development",
    tags: [],
    done: false,
  };
}

function tasksFromExisting(existing?: DailyAttendanceEntry): DailyTask[] {
  if (existing?.tasks?.length) {
    return existing.tasks.map((t) => ({
      ...t,
      id: t.id || crypto.randomUUID(),
      tags: sanitizeTagsForCategory(t.category, t.tags ?? []),
    }));
  }
  return [newTask()];
}

function newPlanRow(): NextDayPlanItem {
  return {
    id: crypto.randomUUID(),
    title: "",
    category: "Development",
    tags: [],
  };
}

function plansFromExisting(existing?: DailyAttendanceEntry): NextDayPlanItem[] {
  if (existing?.nextDayPlans?.length) {
    return existing.nextDayPlans.map((p) => ({
      ...p,
      id: p.id || crypto.randomUUID(),
      tags: sanitizeTagsForCategory(p.category, p.tags ?? []),
    }));
  }
  return [newPlanRow()];
}

function planToDailyTask(p: NextDayPlanItem): DailyTask {
  return {
    id: crypto.randomUUID(),
    title: p.title.trim(),
    category: p.category,
    tags: sanitizeTagsForCategory(p.category, p.tags ?? []),
    done: false,
  };
}

function TagChipRow({
  category,
  tags,
  onChange,
  options,
}: {
  category: TaskCategory;
  tags: string[];
  onChange: (next: string[]) => void;
  options: readonly string[];
}) {
  function toggle(tag: string) {
    const set = new Set(tags);
    if (set.has(tag)) set.delete(tag);
    else set.add(tag);
    onChange(sanitizeTagsForCategory(category, [...set]));
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((tag) => {
        const on = tags.includes(tag);
        return (
          <Button
            key={tag}
            type="button"
            size="sm"
            variant={on ? "default" : "outline"}
            className="h-8 rounded-full px-2.5 text-xs font-normal"
            onClick={() => toggle(tag)}
          >
            {tag}
          </Button>
        );
      })}
    </div>
  );
}

function buildInitialTasks(
  existing: DailyAttendanceEntry | undefined,
  yesterdayPlans: NextDayPlanItem[] | undefined
): DailyTask[] {
  if (existing?.tasks?.length) {
    return tasksFromExisting(existing);
  }
  const fromYesterday = (yesterdayPlans ?? [])
    .filter((p) => p.title.trim().length > 0)
    .map(planToDailyTask);
  if (fromYesterday.length > 0) return fromYesterday;
  return [newTask()];
}

interface DailyLogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string;
  existing?: DailyAttendanceEntry;
}

function DailyLogFormBody({
  employeeId,
  date,
  existing,
  yesterdayEntry,
  onCancel,
  onClose,
}: {
  employeeId: string;
  date: string;
  existing?: DailyAttendanceEntry;
  /** Prior day's log — its nextDayPlans seed today's tasks when there is no entry yet. */
  yesterdayEntry?: DailyAttendanceEntry;
  onCancel: () => void;
  onClose: () => void;
}) {
  const { saveDailyEntry } = useAttendance();
  const [inTime, setInTime] = useState(existing?.inTime ?? "09:00");
  const [outTime, setOutTime] = useState(existing?.outTime ?? "17:00");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [tasks, setTasks] = useState<DailyTask[]>(() =>
    buildInitialTasks(existing, yesterdayEntry?.nextDayPlans)
  );
  const [nextDayPlans, setNextDayPlans] = useState<NextDayPlanItem[]>(() =>
    plansFromExisting(existing)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const priorPlansForToday = (yesterdayEntry?.nextDayPlans ?? []).filter((p) =>
    p.title.trim()
  );

  const durationLabel = useMemo(
    () => formatDuration(inTime, outTime),
    [inTime, outTime]
  );

  function updateTask(id: string, patch: Partial<DailyTask>) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }

  function removeTask(id: string) {
    setTasks((prev) => (prev.length <= 1 ? prev : prev.filter((t) => t.id !== id)));
  }

  function updatePlan(id: string, patch: Partial<NextDayPlanItem>) {
    setNextDayPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  }

  function removePlan(id: string) {
    setNextDayPlans((prev) =>
      prev.length <= 1 ? prev : prev.filter((p) => p.id !== id)
    );
  }

  function appendPriorPlansToTasks() {
    const additions = priorPlansForToday.map(planToDailyTask);
    if (additions.length === 0) return;
    setTasks((prev) => [...prev, ...additions]);
  }

  async function handleSave() {
    setError(null);
    const filled = tasks.filter((t) => t.title.trim().length > 0);
    if (filled.length === 0) {
      setError("Add at least one task with a title.");
      return;
    }
    const plansFilled = nextDayPlans
      .filter((p) => p.title.trim().length > 0)
      .map((p) => ({
        ...p,
        title: p.title.trim(),
        tags: sanitizeTagsForCategory(p.category, p.tags ?? []),
      }));
    const entry: DailyAttendanceEntry = {
      id: `${employeeId}:${date}`,
      employeeId,
      date,
      inTime,
      outTime,
      tasks: filled.map((t) => ({
        ...t,
        title: t.title.trim(),
        tags: sanitizeTagsForCategory(t.category, t.tags ?? []),
      })),
      nextDayPlans: plansFilled,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    setSaving(true);
    const result = await saveDailyEntry(entry);
    setSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    onClose();
  }

  return (
    <>
      <div className="grid gap-4 py-1 pr-1">
        {error && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {existing && priorPlansForToday.length > 0 && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
            <p className="font-medium text-foreground">From yesterday&apos;s plan</p>
            <ul className="mt-1 list-inside list-disc text-muted-foreground">
              {priorPlansForToday.slice(0, 8).map((p) => (
                <li key={p.id}>{p.title}</li>
              ))}
            </ul>
            {priorPlansForToday.length > 8 ? (
              <p className="mt-1 text-xs text-muted-foreground">
                +{priorPlansForToday.length - 8} more
              </p>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-2"
              onClick={appendPriorPlansToTasks}
            >
              Append planned lines to today&apos;s tasks
            </Button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="inTime">Time in</Label>
            <Input
              id="inTime"
              type="time"
              value={inTime}
              onChange={(e) => setInTime(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="outTime">Time out</Label>
            <Input
              id="outTime"
              type="time"
              value={outTime}
              onChange={(e) => setOutTime(e.target.value)}
            />
          </div>
        </div>
        {durationLabel && (
          <p className="text-xs text-muted-foreground">
            Duration (same day):{" "}
            <span className="font-medium text-foreground">{durationLabel}</span>
          </p>
        )}
        <div className="space-y-2">
          <Label htmlFor="notes">Notes (optional)</Label>
          <textarea
            id="notes"
            className="border-input bg-transparent focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 flex min-h-16 w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
            placeholder="Context for the day…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label>Tasks</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTasks((t) => [...t, newTask()])}
            >
              Add task
            </Button>
          </div>
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-2 rounded-lg border border-border/80 p-3 sm:flex-row sm:items-start"
              >
                <div className="flex items-start gap-2 pt-0.5">
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={(checked) =>
                      updateTask(task.id, { done: Boolean(checked) })
                    }
                  />
                </div>
                <div className="grid min-w-0 flex-1 gap-3 sm:col-span-2">
                  <Input
                    placeholder="Task title"
                    value={task.title}
                    onChange={(e) =>
                      updateTask(task.id, { title: e.target.value })
                    }
                  />
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Category
                    </Label>
                    <Select
                      value={task.category}
                      onValueChange={(v) => {
                        if (!v) return;
                        const next = v as TaskCategory;
                        updateTask(task.id, {
                          category: next,
                          tags: sanitizeTagsForCategory(next, task.tags ?? []),
                        });
                      }}
                    >
                      <SelectTrigger className="w-full">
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
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">
                      Tags for this category
                    </Label>
                    <TagChipRow
                      category={task.category}
                      tags={task.tags ?? []}
                      options={CATEGORY_TAGS[task.category]}
                      onChange={(next) =>
                        updateTask(task.id, {
                          tags: next,
                        })
                      }
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-muted-foreground"
                  onClick={() => removeTask(task.id)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 border-t border-border/60 pt-4">
          <div className="flex items-center justify-between gap-2">
            <Label>Plan for tomorrow</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNextDayPlans((p) => [...p, newPlanRow()])}
            >
              Add line
            </Button>
          </div>
          <ul className="space-y-3">
            {nextDayPlans.map((plan) => (
              <li
                key={plan.id}
                className="flex flex-col gap-2 rounded-lg border border-dashed border-border/80 p-3 sm:flex-row sm:items-start"
              >
                <div className="grid min-w-0 flex-1 gap-3 sm:col-span-2">
                  <Input
                    placeholder="Planned work title"
                    value={plan.title}
                    onChange={(e) =>
                      updatePlan(plan.id, { title: e.target.value })
                    }
                  />
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Category
                    </Label>
                    <Select
                      value={plan.category}
                      onValueChange={(v) => {
                        if (!v) return;
                        const next = v as TaskCategory;
                        updatePlan(plan.id, {
                          category: next,
                          tags: sanitizeTagsForCategory(next, plan.tags ?? []),
                        });
                      }}
                    >
                      <SelectTrigger className="w-full">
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
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">
                      Tags for this category
                    </Label>
                    <TagChipRow
                      category={plan.category}
                      tags={plan.tags ?? []}
                      options={CATEGORY_TAGS[plan.category]}
                      onChange={(next) =>
                        updatePlan(plan.id, {
                          tags: next,
                        })
                      }
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-muted-foreground"
                  onClick={() => removePlan(plan.id)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <DialogFooter className="sticky bottom-0 z-10 gap-2 border-t border-border/60 bg-popover px-1 pb-1 pt-3 sm:gap-0">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="button" onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function DailyLogDialog({
  open,
  onOpenChange,
  employeeId,
  existing,
}: DailyLogDialogProps) {
  const date = todayIso();
  const { entries } = useAttendance();
  const yesterdayIso = addCalendarDaysIso(date, -1);
  const yesterdayEntry = useMemo(
    () =>
      entries.find(
        (e) =>
          e.date === yesterdayIso &&
          e.employeeId.toUpperCase() === employeeId.toUpperCase()
      ),
    [entries, employeeId, yesterdayIso]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[min(92vh,860px)] w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        showCloseButton
      >
        <DialogHeader className="shrink-0 space-y-1 border-b border-border/60 px-5 pb-3 pt-5 sm:px-6">
          <DialogTitle>{existing ? "Update today" : "Log today"}</DialogTitle>
          <DialogDescription className="font-mono text-xs">
            {date} · {employeeId}
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
            <DailyLogFormBody
              key={`${employeeId}-${existing?.updatedAt ?? "new"}-${existing?.tasks?.length ?? 0}-${existing?.nextDayPlans?.length ?? 0}`}
              employeeId={employeeId}
              date={date}
              existing={existing}
              yesterdayEntry={yesterdayEntry}
              onCancel={() => onOpenChange(false)}
              onClose={() => onOpenChange(false)}
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
