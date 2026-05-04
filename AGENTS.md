<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Charts (Chart.js)

- Import `@/lib/chartjs-register` once before rendering charts (already imported by dashboard chart components).
- Chart UI lives in **client components** only (`"use client"`). Do not import `chart.js` or `react-chartjs-2` from Server Components.
- Use a **fixed-height wrapper** (e.g. `h-[220px]`) and `maintainAspectRatio: false` in chart options.
- Prefer theme colors via `useChartThemeColors()` in `@/lib/use-chart-theme` so charts track light/dark CSS variables (`--color-chart-*`, `--color-border`, etc.).
- Add an **`aria-label`** on the chart container for accessibility; tooltips supplement color.
