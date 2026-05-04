"use client";

import { useMemo } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";

import "@/lib/chartjs-register";
import { withAlpha } from "@/lib/chart-colors";
import { useChartThemeColors } from "@/lib/use-chart-theme";
import {
  employeeWeeklyHours,
  hrDailyCheckIns,
  hrDepartmentHours,
  hrHiringPipeline,
  hrOvertimeWeekly,
  hrTaskStatusMix,
} from "@/lib/mock-analytics";

function tooltipOptions(colors: ReturnType<typeof useChartThemeColors>) {
  return {
    backgroundColor: colors.popover,
    titleColor: colors.foreground,
    bodyColor: colors.foreground,
    borderColor: colors.border,
    borderWidth: 1,
    cornerRadius: 8,
    padding: 10,
  };
}

export function EmployeeHoursChart() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: employeeWeeklyHours.map((d) => d.week),
      datasets: [
        {
          label: "Hours",
          data: employeeWeeklyHours.map((d) => d.hours),
          borderColor: colors.chart2,
          backgroundColor: withAlpha(colors.chart2, 0.25),
          fill: true,
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
        },
      ],
    }),
    [colors.chart2]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" as const },
      plugins: {
        legend: { display: false },
        tooltip: tooltipOptions(colors),
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.foreground, maxRotation: 0, font: { size: 11 } },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          grid: { color: withAlpha(colors.border, 0.6), tickLength: 0 },
          ticks: {
            color: colors.foreground,
            font: { size: 11 },
            callback: (v: string | number) => `${v}h`,
          },
          border: { display: false },
        },
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Weekly hours trend chart">
      <Line data={data} options={options} />
    </div>
  );
}

export function HrDepartmentChart() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: hrDepartmentHours.map((d) => d.name),
      datasets: [
        {
          label: "Hours",
          data: hrDepartmentHours.map((d) => d.hours),
          backgroundColor: withAlpha(colors.chart3, 0.85),
          borderRadius: 6,
          borderSkipped: false as const,
        },
      ],
    }),
    [colors.chart3]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: tooltipOptions(colors),
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.foreground, font: { size: 11 } },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          grid: { color: withAlpha(colors.border, 0.6) },
          ticks: { color: colors.foreground, font: { size: 11 } },
          border: { display: false },
        },
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Hours by department chart">
      <Bar data={data} options={options} />
    </div>
  );
}

export function HrCheckInsChart() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: hrDailyCheckIns.map((d) => d.day),
      datasets: [
        {
          label: "Check-ins",
          data: hrDailyCheckIns.map((d) => d.count),
          backgroundColor: withAlpha(colors.chart1, 0.9),
          borderRadius: 6,
          borderSkipped: false as const,
        },
      ],
    }),
    [colors.chart1]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: tooltipOptions(colors),
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.foreground, font: { size: 11 } },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: colors.foreground,
            font: { size: 11 },
          },
          grid: { color: withAlpha(colors.border, 0.6) },
          border: { display: false },
        },
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Daily check-ins chart">
      <Bar data={data} options={options} />
    </div>
  );
}

export function HrTaskStatusDoughnut() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: hrTaskStatusMix.map((d) => d.status.replace("_", " ")),
      datasets: [
        {
          data: hrTaskStatusMix.map((d) => d.count),
          backgroundColor: [
            withAlpha(colors.chart1, 0.9),
            withAlpha(colors.chart2, 0.9),
            withAlpha(colors.chart3, 0.9),
            withAlpha(colors.chart4, 0.85),
          ],
          borderColor: colors.popover,
          borderWidth: 2,
        },
      ],
    }),
    [colors.chart1, colors.chart2, colors.chart3, colors.chart4, colors.popover]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom" as const,
          labels: { color: colors.foreground, font: { size: 11 }, boxWidth: 12 },
        },
        tooltip: tooltipOptions(colors),
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Workspace task status distribution">
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function HrHiringPipelineChart() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: hrHiringPipeline.map((d) => d.stage),
      datasets: [
        {
          label: "Candidates",
          data: hrHiringPipeline.map((d) => d.count),
          backgroundColor: withAlpha(colors.chart2, 0.85),
          borderRadius: 6,
          borderSkipped: false as const,
        },
      ],
    }),
    [colors.chart2]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: tooltipOptions(colors),
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.foreground, font: { size: 11 } },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 10,
            color: colors.foreground,
            font: { size: 11 },
          },
          grid: { color: withAlpha(colors.border, 0.6) },
          border: { display: false },
        },
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Hiring pipeline funnel chart">
      <Bar data={data} options={options} />
    </div>
  );
}

export function HrOvertimeTrendChart() {
  const colors = useChartThemeColors();
  const data = useMemo(
    () => ({
      labels: hrOvertimeWeekly.map((d) => d.week),
      datasets: [
        {
          label: "Team OT (h)",
          data: hrOvertimeWeekly.map((d) => d.hours),
          borderColor: colors.chart4,
          backgroundColor: withAlpha(colors.chart4, 0.2),
          fill: true,
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    }),
    [colors.chart4]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" as const },
      plugins: {
        legend: { display: false },
        tooltip: tooltipOptions(colors),
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: colors.foreground, maxRotation: 0, font: { size: 11 } },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          grid: { color: withAlpha(colors.border, 0.6), tickLength: 0 },
          ticks: {
            color: colors.foreground,
            font: { size: 11 },
            callback: (v: string | number) => `${v}h`,
          },
          border: { display: false },
        },
      },
    }),
    [colors]
  );

  return (
    <div className="h-[220px] w-full" aria-label="Team overtime trend chart">
      <Line data={data} options={options} />
    </div>
  );
}
