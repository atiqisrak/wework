import { z } from "zod";

import { taskCategorySchema } from "@/lib/schemas/attendance";

export const workspaceTaskStatusSchema = z.enum([
  "backlog",
  "in_progress",
  "done",
  "cancelled",
]);

export type WorkspaceTaskStatus = z.infer<typeof workspaceTaskStatusSchema>;

export const workspaceTaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  category: taskCategorySchema,
  tags: z.array(z.string()).max(12).default([]),
  status: workspaceTaskStatusSchema,
  /** Estimated time to complete (hours). */
  effortHours: z.number().min(0.25).max(80).default(2),
  /** Impact 1 (low) — 5 (high); used with effort for MoSCoW quadrant. */
  impactScore: z.number().int().min(1).max(5).default(3),
  /** Who owns this item; null = unassigned pool. */
  assigneeEmployeeId: z.string().min(1).nullable().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  /** Optional source pointer for plan lines generated from attendance logs. */
  sourceAttendancePlanKey: z.string().min(1).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type WorkspaceTask = z.output<typeof workspaceTaskSchema>;

export const workspaceTasksFileSchema = z.object({
  tasks: z.array(workspaceTaskSchema),
});

export const createWorkspaceTaskInputSchema = z.object({
  title: z.string().min(1).max(500),
  category: taskCategorySchema,
  tags: z.array(z.string()).max(12).optional(),
  status: workspaceTaskStatusSchema.optional(),
  effortHours: z.number().min(0.25).max(80).optional(),
  impactScore: z.number().int().min(1).max(5).optional(),
  assigneeEmployeeId: z.string().min(1).nullable().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export const updateWorkspaceTaskInputSchema =
  createWorkspaceTaskInputSchema.partial();
