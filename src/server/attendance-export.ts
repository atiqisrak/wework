import ExcelJS from "exceljs";
import type { DailyAttendanceEntry } from "@/lib/schemas/attendance";

export type ExportLayout = "summary" | "tasks";

function escapeCsvCell(value: string) {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function summaryRows(entries: DailyAttendanceEntry[]) {
  const header = [
    "employeeId",
    "date",
    "inTime",
    "outTime",
    "hrLateMinutes",
    "hrWeekendOvertimeMinutes",
    "hrHolidayOvertimeMinutes",
    "hrEveningOvertimeMinutes",
    "hrHolidayName",
    "tasksDone",
    "tasksTotal",
    "taskTitles",
    "nextDayPlanTitles",
    "notes",
  ];
  const lines = [header.join(",")];
  for (const e of entries) {
    const done = e.tasks.filter((t) => t.done).length;
    const titles = e.tasks.map((t) => `${t.title}${t.done ? " (done)" : ""}`).join("; ");
    const planTitles = (e.nextDayPlans ?? [])
      .map((p) => p.title)
      .filter(Boolean)
      .join("; ");
    const h = e.hrMeta;
    lines.push(
      [
        escapeCsvCell(e.employeeId),
        escapeCsvCell(e.date),
        escapeCsvCell(e.inTime),
        escapeCsvCell(e.outTime),
        h ? String(h.lateMinutes) : "",
        h ? String(h.weekendOvertimeMinutes) : "",
        h ? String(h.holidayOvertimeMinutes) : "",
        h ? String(h.eveningOvertimeMinutes) : "",
        escapeCsvCell(h?.holidayName ?? ""),
        String(done),
        String(e.tasks.length),
        escapeCsvCell(titles),
        escapeCsvCell(planTitles),
        escapeCsvCell(e.notes ?? ""),
      ].join(",")
    );
  }
  return "\uFEFF" + lines.join("\n");
}

function taskRows(entries: DailyAttendanceEntry[]) {
  const header = [
    "employeeId",
    "date",
    "inTime",
    "outTime",
    "taskTitle",
    "taskCategory",
    "taskTags",
    "taskDone",
  ];
  const lines = [header.join(",")];
  for (const e of entries) {
    for (const t of e.tasks) {
      const tagStr = (t.tags ?? []).join("; ");
      lines.push(
        [
          escapeCsvCell(e.employeeId),
          escapeCsvCell(e.date),
          escapeCsvCell(e.inTime),
          escapeCsvCell(e.outTime),
          escapeCsvCell(t.title),
          escapeCsvCell(t.category),
          escapeCsvCell(tagStr),
          t.done ? "true" : "false",
        ].join(",")
      );
    }
  }
  return "\uFEFF" + lines.join("\n");
}

export function buildCsv(
  entries: DailyAttendanceEntry[],
  layout: ExportLayout
): string {
  return layout === "tasks" ? taskRows(entries) : summaryRows(entries);
}

export async function buildXlsx(
  entries: DailyAttendanceEntry[],
  layout: ExportLayout
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  if (layout === "summary") {
    const ws = wb.addWorksheet("Attendance");
    ws.columns = [
      { header: "employeeId", key: "employeeId", width: 12 },
      { header: "date", key: "date", width: 12 },
      { header: "inTime", key: "inTime", width: 8 },
      { header: "outTime", key: "outTime", width: 8 },
      { header: "hrLateMinutes", key: "hrLateMinutes", width: 12 },
      { header: "hrWeekendOT", key: "hrWeekendOT", width: 12 },
      { header: "hrHolidayOT", key: "hrHolidayOT", width: 12 },
      { header: "hrEveningOT", key: "hrEveningOT", width: 12 },
      { header: "hrHolidayName", key: "hrHolidayName", width: 18 },
      { header: "tasksDone", key: "tasksDone", width: 10 },
      { header: "tasksTotal", key: "tasksTotal", width: 10 },
      { header: "taskTitles", key: "taskTitles", width: 48 },
      { header: "nextDayPlanTitles", key: "nextDayPlanTitles", width: 40 },
      { header: "notes", key: "notes", width: 24 },
    ];
    for (const e of entries) {
      const done = e.tasks.filter((t) => t.done).length;
      const titles = e.tasks.map((t) => `${t.title}${t.done ? " (done)" : ""}`).join("; ");
      const planTitles = (e.nextDayPlans ?? [])
        .map((p) => p.title)
        .filter(Boolean)
        .join("; ");
      const h = e.hrMeta;
      ws.addRow({
        employeeId: e.employeeId,
        date: e.date,
        inTime: e.inTime,
        outTime: e.outTime,
        hrLateMinutes: h?.lateMinutes ?? "",
        hrWeekendOT: h?.weekendOvertimeMinutes ?? "",
        hrHolidayOT: h?.holidayOvertimeMinutes ?? "",
        hrEveningOT: h?.eveningOvertimeMinutes ?? "",
        hrHolidayName: h?.holidayName ?? "",
        tasksDone: done,
        tasksTotal: e.tasks.length,
        taskTitles: titles,
        nextDayPlanTitles: planTitles,
        notes: e.notes ?? "",
      });
    }
  } else {
    const ws = wb.addWorksheet("Tasks");
    ws.columns = [
      { header: "employeeId", key: "employeeId", width: 12 },
      { header: "date", key: "date", width: 12 },
      { header: "inTime", key: "inTime", width: 8 },
      { header: "outTime", key: "outTime", width: 8 },
      { header: "taskTitle", key: "taskTitle", width: 36 },
      { header: "taskCategory", key: "taskCategory", width: 18 },
      { header: "taskTags", key: "taskTags", width: 28 },
      { header: "taskDone", key: "taskDone", width: 10 },
    ];
    for (const e of entries) {
      for (const t of e.tasks) {
        ws.addRow({
          employeeId: e.employeeId,
          date: e.date,
          inTime: e.inTime,
          outTime: e.outTime,
          taskTitle: t.title,
          taskCategory: t.category,
          taskTags: (t.tags ?? []).join(", "),
          taskDone: t.done,
        });
      }
    }
  }
  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}

export function buildJson(entries: DailyAttendanceEntry[]): string {
  return JSON.stringify(entries, null, 2);
}

export function exportFilename(prefix: string, format: string) {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${prefix}-${y}${m}.${format}`;
}
