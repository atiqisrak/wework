/** Mock chart series for dashboards — swap for API aggregates later. */

export const employeeWeeklyHours = [
  { week: "W1", hours: 38 },
  { week: "W2", hours: 40 },
  { week: "W3", hours: 36 },
  { week: "W4", hours: 39 },
  { week: "W5", hours: 41 },
  { week: "W6", hours: 37 },
  { week: "W7", hours: 40 },
  { week: "W8", hours: 38 },
];

export const hrDepartmentHours = [
  { name: "Engineering", hours: 1680 },
  { name: "QA", hours: 620 },
  { name: "Product", hours: 410 },
  { name: "People", hours: 290 },
];

export const hrDailyCheckIns = [
  { day: "Mon", count: 42 },
  { day: "Tue", count: 44 },
  { day: "Wed", count: 41 },
  { day: "Thu", count: 43 },
  { day: "Fri", count: 40 },
];

export const employeeKpis = {
  hoursThisWeek: 38,
  daysPresentMonth: 18,
  streakDays: 5,
};

export const hrKpis = {
  headcount: 48,
  pendingReviews: 6,
  openAttendanceFlags: 3,
};

/** Mock workspace task status distribution (HR dashboard). */
export const hrTaskStatusMix = [
  { status: "backlog", count: 26 },
  { status: "in_progress", count: 12 },
  { status: "done", count: 61 },
  { status: "cancelled", count: 4 },
];

/** Mock hiring funnel (HR dashboard). */
export const hrHiringPipeline = [
  { stage: "Applied", count: 54 },
  { stage: "Screen", count: 31 },
  { stage: "Interview", count: 18 },
  { stage: "Offer", count: 6 },
  { stage: "Hired", count: 4 },
];

/** Mock overtime hours trend (HR dashboard). */
export const hrOvertimeWeekly = [
  { week: "W1", hours: 38 },
  { week: "W2", hours: 44 },
  { week: "W3", hours: 41 },
  { week: "W4", hours: 36 },
  { week: "W5", hours: 47 },
  { week: "W6", hours: 39 },
  { week: "W7", hours: 42 },
  { week: "W8", hours: 40 },
];
