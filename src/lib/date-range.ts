/** YYYY-MM-DD for `daysAgo` days before today (UTC date string). */
export function isoDaysAgo(daysAgo: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

/** Add calendar days to a YYYY-MM-DD string (local date parts). */
export function addCalendarDaysIso(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return dt.toISOString().slice(0, 10);
}
