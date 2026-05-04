"use client";

import { useEffect, useState } from "react";

export function useChartThemeColors() {
  const [colors, setColors] = useState({
    chart1: "oklch(0.87 0 0)",
    chart2: "oklch(0.556 0 0)",
    chart3: "oklch(0.439 0 0)",
    chart4: "oklch(0.371 0 0)",
    border: "oklch(0.9 0 0)",
    popover: "oklch(1 0 0)",
    foreground: "oklch(0.2 0 0)",
  });

  useEffect(() => {
    const root = document.documentElement;
    const g = (name: string, fallback: string) => {
      const v = getComputedStyle(root).getPropertyValue(name).trim();
      return v || fallback;
    };
    setColors({
      chart1: g("--color-chart-1", "oklch(0.87 0 0)"),
      chart2: g("--color-chart-2", "oklch(0.556 0 0)"),
      chart3: g("--color-chart-3", "oklch(0.439 0 0)"),
      chart4: g("--color-chart-4", "oklch(0.371 0 0)"),
      border: g("--color-border", "oklch(0.9 0 0)"),
      popover: g("--color-popover", "oklch(1 0 0)"),
      foreground: g("--color-foreground", "oklch(0.2 0 0)"),
    });
  }, []);

  return colors;
}
