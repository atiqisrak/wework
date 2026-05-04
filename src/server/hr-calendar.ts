import { readJsonFile } from "@/server/json-db";
import { dataPath } from "@/server/paths";

/** Default weekend: Friday (5) and Saturday (6) in JS `Date.getDay()` (0 = Sun). */
export const DEFAULT_WEEKEND_JS_WEEKDAYS = [5, 6] as const;

export type HolidayCalendar = {
  dates: string[];
  labels?: Record<string, string>;
};

let cached: { map: Map<string, string | undefined>; loaded: boolean } = {
  map: new Map(),
  loaded: false,
};

async function loadHolidayMap(): Promise<Map<string, string | undefined>> {
  if (cached.loaded) return cached.map;
  const raw = await readJsonFile<HolidayCalendar>(
    dataPath("hr-holidays.json"),
    { dates: [], labels: {} }
  );
  const map = new Map<string, string | undefined>();
  for (const iso of raw.dates ?? []) {
    map.set(iso, raw.labels?.[iso]);
  }
  cached = { map, loaded: true };
  return map;
}

export async function getHolidayLabel(isoDate: string): Promise<string | undefined> {
  const m = await loadHolidayMap();
  return m.get(isoDate);
}

export async function isGovHoliday(isoDate: string): Promise<boolean> {
  const m = await loadHolidayMap();
  return m.has(isoDate);
}

export function isWeekendJs(
  isoDate: string,
  weekendDays: readonly number[] = DEFAULT_WEEKEND_JS_WEEKDAYS
): boolean {
  const [y, mo, d] = isoDate.split("-").map(Number);
  const wd = new Date(y, mo - 1, d).getDay();
  return weekendDays.includes(wd);
}
