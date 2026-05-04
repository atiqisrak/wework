/** Alpha suffix for oklch colors used by Chart.js fills/strokes. */
export function withAlpha(color: string, alpha: number): string {
  if (color.startsWith("oklch(")) {
    return color.replace(/\)$/, ` / ${alpha})`);
  }
  return color;
}
