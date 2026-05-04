import type { DailyAttendanceEntry } from "@/lib/schemas/attendance";
import {
  DEFAULT_WEEKEND_JS_WEEKDAYS,
  getHolidayLabel,
  isGovHoliday,
  isWeekendJs,
} from "@/server/hr-calendar";

/** Normal office start (9:00). */
export const OFFICE_START_MINUTES = 9 * 60;
/** Attendance after this is flagged late for HR (9:15). */
export const LATE_THRESHOLD_MINUTES = 9 * 60 + 15;
/** Normal office end (17:00). */
export const OFFICE_END_MINUTES = 17 * 60;

export type AttendanceHrMeta = {
  /** Minutes late vs 9:15 on working days only; 0 if on time or not applicable. */
  lateMinutes: number;
  /** True when arrival was after 9:15 on a working day. */
  isLateForHr: boolean;
  /** Minutes worked on configured weekend days (full in–out span). */
  weekendOvertimeMinutes: number;
  /** Minutes worked on an HR-configured public holiday. */
  holidayOvertimeMinutes: number;
  /** Optional holiday name from calendar. */
  holidayName?: string;
  /** Working-day minutes logged after 17:00. */
  eveningOvertimeMinutes: number;
};

function parseTimeToMinutes(t: string): number | null {
  const parts = t.split(":");
  if (parts.length < 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function spanMinutes(inTime: string, outTime: string): number | null {
  const a = parseTimeToMinutes(inTime);
  const b = parseTimeToMinutes(outTime);
  if (a === null || b === null) return null;
  let end = b;
  if (end < a) end += 24 * 60;
  const span = end - a;
  return span > 0 ? span : null;
}

function eveningPortionMinutes(inTime: string, outTime: string): number {
  const inM = parseTimeToMinutes(inTime);
  if (inM === null) return 0;
  let outM = parseTimeToMinutes(outTime);
  if (outM === null) return 0;
  if (outM < inM) outM += 24 * 60;
  if (outM <= OFFICE_END_MINUTES) return 0;
  const start = Math.max(inM, OFFICE_END_MINUTES);
  return Math.max(0, outM - start);
}

export async function computeAttendanceHrMeta(
  entry: DailyAttendanceEntry,
  options?: { weekendJsDays?: readonly number[] }
): Promise<AttendanceHrMeta> {
  const weekendDays = options?.weekendJsDays ?? DEFAULT_WEEKEND_JS_WEEKDAYS;
  const iso = entry.date;
  const weekend = isWeekendJs(iso, weekendDays);
  const holiday = await isGovHoliday(iso);
  const holidayLabel = holiday ? await getHolidayLabel(iso) : undefined;

  const span = spanMinutes(entry.inTime, entry.outTime) ?? 0;
  const inM = parseTimeToMinutes(entry.inTime);
  const evening = eveningPortionMinutes(entry.inTime, entry.outTime);

  let weekendOvertimeMinutes = 0;
  let holidayOvertimeMinutes = 0;
  let lateMinutes = 0;
  let isLateForHr = false;

  if (holiday) {
    holidayOvertimeMinutes = span;
  } else if (weekend) {
    weekendOvertimeMinutes = span;
  } else if (inM !== null && inM > LATE_THRESHOLD_MINUTES) {
    lateMinutes = inM - LATE_THRESHOLD_MINUTES;
    isLateForHr = true;
  }

  return {
    lateMinutes,
    isLateForHr,
    weekendOvertimeMinutes,
    holidayOvertimeMinutes,
    holidayName: holidayLabel,
    eveningOvertimeMinutes: holiday || weekend ? 0 : evening,
  };
}
