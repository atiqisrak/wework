import { randomUUID } from "crypto";
import {
  dailyAttendanceEntrySchema,
  mapLegacyCategory,
  sanitizeTagsForCategory,
  type DailyAttendanceEntry,
  type DailyTask,
} from "@/lib/schemas/attendance";
import { readJsonFile, writeJsonAtomic } from "@/server/json-db";
import { withFileLock } from "@/server/file-lock";
import { dataPath } from "@/server/paths";
import { computeAttendanceHrMeta } from "@/server/hr-attendance-meta";
import { fireWebhooks } from "@/server/webhook-dispatcher";

const FILE = dataPath("attendance.json");

type LegacyRow = {
  date: string;
  employeeId: string;
  inTime: string;
  outTime: string;
  tasksSummary?: string;
  /** @deprecated use task shape with new category names */
  category?: string;
  tasks?: Array<{
    id?: string;
    title?: string;
    category?: string;
    tags?: string[];
    done?: boolean;
  }>;
  nextDayPlans?: unknown;
  notes?: string;
  id?: string;
  updatedAt?: string;
};

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function buildSeedEntries(): DailyAttendanceEntry[] {
  const today = new Date();
  const rows: LegacyRow[] = [
    {
      date: iso(addDays(today, -1)),
      employeeId: "EMP001",
      inTime: "09:05",
      outTime: "17:45",
      tasksSummary: "Feature implementation, code review.",
      category: "Development",
    },
    {
      date: iso(addDays(today, -3)),
      employeeId: "EMP001",
      inTime: "08:55",
      outTime: "17:10",
      tasksSummary: "Regression testing support.",
      category: "Development",
    },
    {
      date: iso(addDays(today, -8)),
      employeeId: "EMP001",
      inTime: "09:15",
      outTime: "18:00",
      tasksSummary: "Planning sync, backlog grooming.",
      category: "Development",
    },
    {
      date: iso(addDays(today, -2)),
      employeeId: "EMP002",
      inTime: "09:00",
      outTime: "17:30",
      tasksSummary: "Test case authoring, bug verification.",
      category: "QA",
    },
    {
      date: iso(addDays(today, -5)),
      employeeId: "EMP002",
      inTime: "08:45",
      outTime: "17:15",
      tasksSummary: "Automation suite maintenance.",
      category: "QA",
    },
    {
      date: iso(addDays(today, -1)),
      employeeId: "HR001",
      inTime: "08:30",
      outTime: "17:00",
      tasksSummary: "Policy review, 1:1 prep.",
      category: "Administration",
    },
  ];
  return rows.map((r) => normalizeToEntry(r)).filter(Boolean) as DailyAttendanceEntry[];
}

function normalizeToEntry(raw: unknown): DailyAttendanceEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as LegacyRow;
  if (!r.date || !r.employeeId || !r.inTime || !r.outTime) return null;
  const id = r.id ?? `${r.employeeId}:${r.date}`;
  let tasks: DailyTask[] = [];
  if (Array.isArray(r.tasks) && r.tasks.length > 0) {
    tasks = r.tasks.map((t) => {
      const cat = mapLegacyCategory(t.category ?? r.category);
      const rawTags = Array.isArray(t.tags) ? t.tags : [];
      return {
        id: t.id || randomUUID(),
        title: t.title || "Task",
        category: cat,
        tags: sanitizeTagsForCategory(cat, rawTags),
        done: Boolean(t.done),
      };
    });
  } else if (r.tasksSummary?.trim()) {
    const cat = mapLegacyCategory(r.category);
    tasks = [
      {
        id: randomUUID(),
        title: r.tasksSummary.trim(),
        category: cat,
        tags: [],
        done: true,
      },
    ];
  } else {
    const cat = mapLegacyCategory(r.category);
    tasks = [
      {
        id: randomUUID(),
        title: "—",
        category: cat,
        tags: [],
        done: false,
      },
    ];
  }
  const entry = {
    id,
    employeeId: r.employeeId,
    date: r.date,
    inTime: r.inTime,
    outTime: r.outTime,
    tasks,
    notes: r.notes,
    updatedAt: r.updatedAt ?? new Date().toISOString(),
  };
  const parsed = dailyAttendanceEntrySchema.safeParse(entry);
  return parsed.success ? parsed.data : null;
}

async function readAllRaw(): Promise<unknown[]> {
  const data = await readJsonFile<{ entries?: unknown[] } | unknown[]>(FILE, []);
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && Array.isArray((data as { entries?: unknown[] }).entries)) {
    return (data as { entries: unknown[] }).entries;
  }
  return [];
}

async function loadEntries(): Promise<DailyAttendanceEntry[]> {
  const raw = await readAllRaw();
  let entries = raw.map(normalizeToEntry).filter(Boolean) as DailyAttendanceEntry[];
  if (entries.length === 0) entries = buildSeedEntries();
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export async function listAttendanceEntries(): Promise<DailyAttendanceEntry[]> {
  return loadEntries();
}

export async function queryAttendance(params: {
  from?: string;
  to?: string;
  employeeId?: string;
}): Promise<DailyAttendanceEntry[]> {
  let rows = await listAttendanceEntries();
  if (params.from) rows = rows.filter((r) => r.date >= params.from!);
  if (params.to) rows = rows.filter((r) => r.date <= params.to!);
  if (params.employeeId) {
    const id = params.employeeId.toUpperCase();
    rows = rows.filter((r) => r.employeeId.toUpperCase() === id);
  }
  return rows;
}

export async function upsertAttendanceEntry(
  input: DailyAttendanceEntry
): Promise<DailyAttendanceEntry> {
  return withFileLock("attendance.json", async () => {
    const entries = await loadEntries();
    const id = `${input.employeeId}:${input.date}`;
    const stripped: DailyAttendanceEntry = {
      ...input,
      hrMeta: undefined,
      nextDayPlans: [],
      id,
      updatedAt: new Date().toISOString(),
    };
    const parsedBase = dailyAttendanceEntrySchema.safeParse(stripped);
    if (!parsedBase.success) {
      throw new Error(parsedBase.error.message);
    }
    const hrMeta = await computeAttendanceHrMeta(parsedBase.data);
    const next: DailyAttendanceEntry = {
      ...parsedBase.data,
      hrMeta,
    };
    const parsed = dailyAttendanceEntrySchema.safeParse(next);
    if (!parsed.success) {
      throw new Error(parsed.error.message);
    }
    const idx = entries.findIndex((e) => e.id === id);
    if (idx >= 0) entries[idx] = parsed.data;
    else entries.push(parsed.data);
    await writeJsonAtomic(FILE, { entries });
    void fireWebhooks("attendance.daily_upsert", parsed.data).catch(() => undefined);
    return parsed.data;
  });
}

export function getEntryId(employeeId: string, date: string) {
  return `${employeeId}:${date}`;
}
