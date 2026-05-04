"use client";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";
import { isoDaysAgo, isoToday } from "@/lib/date-range";

type Layout = "summary" | "tasks";

async function downloadExport(params: {
  format: "csv" | "xlsx" | "json";
  layout: Layout;
  employeeId?: string;
}) {
  const q = new URLSearchParams({
    format: params.format,
    layout: params.layout,
    from: isoDaysAgo(400),
    to: isoToday(),
  });
  if (params.employeeId) q.set("employeeId", params.employeeId);
  const res = await fetch(`/api/attendance/export?${q}`, {
    credentials: "include",
  });
  if (!res.ok) return;
  const blob = await res.blob();
  const ext = params.format === "json" ? "json" : params.format === "xlsx" ? "xlsx" : "csv";
  const cd = res.headers.get("Content-Disposition");
  const match = cd?.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? `attendance.${ext}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface AttendanceExportMenuProps {
  isHr: boolean;
  hrEmployeeFilter: string;
}

export function AttendanceExportMenu({
  isHr,
  hrEmployeeFilter,
}: AttendanceExportMenuProps) {
  const employeeId =
    isHr && hrEmployeeFilter !== "all" ? hrEmployeeFilter : undefined;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "inline-flex min-h-10 gap-2"
        )}
      >
        <Download className="size-4" />
        Export
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Spreadsheet (summary)</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() =>
              void downloadExport({ format: "csv", layout: "summary", employeeId })
            }
          >
            CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              void downloadExport({ format: "xlsx", layout: "summary", employeeId })
            }
          >
            XLSX
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              void downloadExport({ format: "json", layout: "summary", employeeId })
            }
          >
            JSON
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>One row per task</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() =>
              void downloadExport({ format: "csv", layout: "tasks", employeeId })
            }
          >
            CSV (tasks)
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              void downloadExport({ format: "xlsx", layout: "tasks", employeeId })
            }
          >
            XLSX (tasks)
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
