import { z } from "zod";

export const taskCategorySchema = z.enum([
  "Development",
  "QA",
  "DevOps",
  "Bug Fixing",
  "Administration",
  "Product Management",
]);

export type TaskCategory = z.infer<typeof taskCategorySchema>;

export const TASK_CATEGORIES: TaskCategory[] = [
  "Development",
  "QA",
  "DevOps",
  "Bug Fixing",
  "Administration",
  "Product Management",
];

/** Tags selectable per category (shown as toggle chips in the UI). */
export const CATEGORY_TAGS: Record<TaskCategory, readonly string[]> = {
  Development: [
    "Frontend",
    "Backend",
    "API",
    "Refactor",
    "Code review",
    "Tech debt",
  ],
  QA: [
    "Regression",
    "Smoke",
    "Automation",
    "Manual test",
    "Test plan",
    "UAT",
  ],
  DevOps: ["CI/CD", "Deploy", "Monitoring", "Infra", "Pipeline", "Secrets"],
  "Bug Fixing": [
    "Critical",
    "Major",
    "Minor",
    "Customer reported",
    "Internal",
    "Hotfix",
  ],
  Administration: ["HR", "Policy", "Docs", "Access", "Compliance", "Onboarding"],
  "Product Management": [
    "Roadmap",
    "Backlog",
    "Stakeholder",
    "Specs",
    "Discovery",
    "Release",
  ],
};

const LEGACY_CATEGORY_MAP: Record<string, TaskCategory> = {
  Developer: "Development",
  Tester: "QA",
  PM: "Product Management",
  "HR Admin": "Administration",
};

export function mapLegacyCategory(raw?: string | null): TaskCategory {
  if (!raw) return "Development";
  if (taskCategorySchema.safeParse(raw).success) {
    return raw as TaskCategory;
  }
  return LEGACY_CATEGORY_MAP[raw] ?? "Development";
}

export function sanitizeTagsForCategory(
  category: TaskCategory,
  tags: string[]
): string[] {
  const allowed = new Set(CATEGORY_TAGS[category]);
  return [...new Set(tags.filter((t) => allowed.has(t)))].slice(0, 12);
}

export const dailyTaskSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1).max(500),
    category: taskCategorySchema,
    tags: z.array(z.string()).max(12).default([]),
    done: z.boolean(),
  })
  .superRefine((task, ctx) => {
    const allowed = new Set(CATEGORY_TAGS[task.category]);
    for (let i = 0; i < task.tags.length; i++) {
      const tag = task.tags[i];
      if (!allowed.has(tag)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tags", i],
          message: `Tag "${tag}" is not valid for ${task.category}`,
        });
      }
    }
  });

export type DailyTask = z.output<typeof dailyTaskSchema>;

export const nextDayPlanItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1).max(500),
    category: taskCategorySchema,
    tags: z.array(z.string()).max(12).default([]),
  })
  .superRefine((row, ctx) => {
    const allowed = new Set(CATEGORY_TAGS[row.category]);
    for (let i = 0; i < row.tags.length; i++) {
      const tag = row.tags[i];
      if (!allowed.has(tag)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tags", i],
          message: `Tag "${tag}" is not valid for ${row.category}`,
        });
      }
    }
  });

export type NextDayPlanItem = z.output<typeof nextDayPlanItemSchema>;

/** Computed on save; visible to HR only via API filtering. */
export const attendanceHrMetaSchema = z.object({
  lateMinutes: z.number().int().min(0),
  isLateForHr: z.boolean(),
  weekendOvertimeMinutes: z.number().int().min(0),
  holidayOvertimeMinutes: z.number().int().min(0),
  holidayName: z.string().optional(),
  eveningOvertimeMinutes: z.number().int().min(0),
});

export type AttendanceHrMeta = z.output<typeof attendanceHrMetaSchema>;

export const dailyAttendanceEntrySchema = z
  .object({
    id: z.string().min(1).optional(),
    employeeId: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    inTime: z.string().min(1),
    outTime: z.string().min(1),
    tasks: z.array(dailyTaskSchema).min(1).max(50),
    /** Planned work for the following day — surfaced when logging that day. */
    nextDayPlans: z.array(nextDayPlanItemSchema).max(30).optional().default([]),
    hrMeta: attendanceHrMetaSchema.optional(),
    notes: z.string().max(2000).optional(),
    updatedAt: z.string().optional(),
  })
  .transform((v) => ({
    ...v,
    id: v.id ?? `${v.employeeId}:${v.date}`,
    updatedAt: v.updatedAt ?? new Date().toISOString(),
  }));

export type DailyAttendanceEntry = z.output<typeof dailyAttendanceEntrySchema>;

export const attendanceQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  employeeId: z.string().optional(),
});

export const exportQuerySchema = z.object({
  format: z.enum(["csv", "xlsx", "json"]).default("csv"),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  employeeId: z.string().optional(),
  layout: z.enum(["summary", "tasks"]).default("summary"),
});
