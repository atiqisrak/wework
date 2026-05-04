/** Effort (hours) vs impact (1–5) → MoSCoW quadrant label for UI. */

export const IMPACT_SPLIT = 3;
export const EFFORT_SPLIT_HOURS = 4;

export type MoscowLabel = "must" | "should" | "could" | "wont";

export function deriveMoscowLabel(
  effortHours: number,
  impactScore: number
): MoscowLabel {
  const highImpact = impactScore > IMPACT_SPLIT;
  const lowEffort = effortHours <= EFFORT_SPLIT_HOURS;
  if (highImpact && lowEffort) return "must";
  if (highImpact && !lowEffort) return "should";
  if (!highImpact && lowEffort) return "could";
  return "wont";
}

export function moscowShort(label: MoscowLabel): string {
  switch (label) {
    case "must":
      return "M";
    case "should":
      return "S";
    case "could":
      return "C";
    case "wont":
      return "W";
  }
}

export function moscowTitle(label: MoscowLabel): string {
  switch (label) {
    case "must":
      return "Must have";
    case "should":
      return "Should have";
    case "could":
      return "Could have";
    case "wont":
      return "Won't have (now)";
  }
}
