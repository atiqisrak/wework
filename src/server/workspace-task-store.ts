import { randomUUID } from "crypto";

import {
  workspaceTaskSchema,
  workspaceTasksFileSchema,
  type WorkspaceTask,
  type WorkspaceTaskStatus,
} from "@/lib/schemas/workspace-task";
import { addCalendarDaysIso } from "@/lib/date-range";
import type { NextDayPlanItem } from "@/lib/schemas/attendance";
import { sanitizeTagsForCategory } from "@/lib/schemas/attendance";
import { readJsonFile, writeJsonAtomic } from "@/server/json-db";
import { dataPath } from "@/server/paths";
import { withFileLock } from "@/server/file-lock";

const FILE_KEY = "workspace-tasks.json";
const FILE = dataPath(FILE_KEY);

export async function loadWorkspaceTasks(): Promise<WorkspaceTask[]> {
  const raw = await readJsonFile<unknown>(FILE, { tasks: [] });
  const parsed = workspaceTasksFileSchema.safeParse(raw);
  if (!parsed.success) return [];
  return parsed.data.tasks;
}

async function saveTasks(tasks: WorkspaceTask[]): Promise<void> {
  await writeJsonAtomic(FILE, { tasks });
}

export async function listWorkspaceTasks(): Promise<WorkspaceTask[]> {
  return loadWorkspaceTasks();
}

export function filterTasksForEmployee(
  tasks: WorkspaceTask[],
  employeeId: string
): WorkspaceTask[] {
  const id = employeeId.trim().toUpperCase();
  return tasks.filter(
    (t) =>
      !t.assigneeEmployeeId ||
      t.assigneeEmployeeId.toUpperCase() === id
  );
}

export async function getWorkspaceTask(
  id: string
): Promise<WorkspaceTask | undefined> {
  const tasks = await loadWorkspaceTasks();
  return tasks.find((t) => t.id === id);
}

export async function createWorkspaceTask(input: {
  title: string;
  category: WorkspaceTask["category"];
  tags?: string[];
  status?: WorkspaceTaskStatus;
  effortHours?: number;
  impactScore?: number;
  assigneeEmployeeId?: string | null;
  dueDate?: string | null;
}): Promise<WorkspaceTask> {
  return withFileLock(FILE_KEY, async () => {
    const tasks = await loadWorkspaceTasks();
    const now = new Date().toISOString();
    const row = workspaceTaskSchema.parse({
      id: randomUUID(),
      title: input.title,
      category: input.category,
      tags: input.tags ?? [],
      status: input.status ?? "backlog",
      effortHours: input.effortHours ?? 2,
      impactScore: input.impactScore ?? 3,
      assigneeEmployeeId: input.assigneeEmployeeId ?? null,
      dueDate: input.dueDate ?? null,
      createdAt: now,
      updatedAt: now,
    });
    tasks.push(row);
    await saveTasks(tasks);
    return row;
  });
}

export async function updateWorkspaceTask(
  id: string,
  patch: Partial<{
    title: string;
    category: WorkspaceTask["category"];
    tags: string[];
    status: WorkspaceTaskStatus;
    effortHours: number;
    impactScore: number;
    assigneeEmployeeId: string | null;
    dueDate: string | null;
  }>
): Promise<WorkspaceTask | null> {
  return withFileLock(FILE_KEY, async () => {
    const tasks = await loadWorkspaceTasks();
    const i = tasks.findIndex((t) => t.id === id);
    if (i === -1) return null;
    const base = tasks[i];
    const now = new Date().toISOString();
    const next = workspaceTaskSchema.parse({
      ...base,
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.effortHours !== undefined ? { effortHours: patch.effortHours } : {}),
      ...(patch.impactScore !== undefined ? { impactScore: patch.impactScore } : {}),
      ...(patch.assigneeEmployeeId !== undefined
        ? { assigneeEmployeeId: patch.assigneeEmployeeId }
        : {}),
      ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
      updatedAt: now,
    });
    tasks[i] = next;
    await saveTasks(tasks);
    return next;
  });
}

export async function deleteWorkspaceTask(id: string): Promise<boolean> {
  return withFileLock(FILE_KEY, async () => {
    const tasks = await loadWorkspaceTasks();
    const next = tasks.filter((t) => t.id !== id);
    if (next.length === tasks.length) return false;
    await saveTasks(next);
    return true;
  });
}

/** When an employee record is removed, unassign their workspace tasks. */
export async function clearAssigneeOnTasks(employeeId: string): Promise<void> {
  const id = employeeId.trim().toUpperCase();
  await withFileLock(FILE_KEY, async () => {
    const tasks = await loadWorkspaceTasks();
    let changed = false;
    for (let i = 0; i < tasks.length; i++) {
      const a = tasks[i].assigneeEmployeeId;
      if (a && a.toUpperCase() === id) {
        tasks[i] = workspaceTaskSchema.parse({
          ...tasks[i],
          assigneeEmployeeId: null,
          updatedAt: new Date().toISOString(),
        });
        changed = true;
      }
    }
    if (changed) await saveTasks(tasks);
  });
}

export async function syncAttendancePlansToWorkspaceTasks(input: {
  employeeId: string;
  attendanceDate: string;
  plans: NextDayPlanItem[];
}): Promise<void> {
  const employeeId = input.employeeId.trim().toUpperCase();
  const sourcePrefix = `${employeeId}:${input.attendanceDate}:`;
  const dueDate = addCalendarDaysIso(input.attendanceDate, 1);
  await withFileLock(FILE_KEY, async () => {
    const tasks = await loadWorkspaceTasks();
    const kept = tasks.filter(
      (task) => !task.sourceAttendancePlanKey?.startsWith(sourcePrefix)
    );
    const now = new Date().toISOString();
    const generated = input.plans
      .filter((plan) => plan.title.trim().length > 0)
      .map((plan) =>
        workspaceTaskSchema.parse({
          id: randomUUID(),
          title: plan.title.trim(),
          category: plan.category,
          tags: sanitizeTagsForCategory(plan.category, plan.tags ?? []),
          status: "backlog",
          effortHours: 2,
          impactScore: 3,
          assigneeEmployeeId: employeeId,
          dueDate,
          sourceAttendancePlanKey: `${sourcePrefix}${plan.id}`,
          createdAt: now,
          updatedAt: now,
        })
      );
    await saveTasks([...kept, ...generated]);
  });
}
