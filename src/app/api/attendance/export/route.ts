import { NextResponse } from "next/server";
import { exportQuerySchema } from "@/lib/schemas/attendance";
import { isoDaysAgo, isoToday } from "@/lib/date-range";
import { getRequestSession } from "@/server/request-session";
import { queryAttendance } from "@/server/attendance-repository";
import {
  buildCsv,
  buildJson,
  buildXlsx,
  exportFilename,
} from "@/server/attendance-export";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const raw = {
    format: searchParams.get("format") ?? "csv",
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    employeeId: searchParams.get("employeeId") ?? undefined,
    layout: searchParams.get("layout") ?? "summary",
  };
  const parsed = exportQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  const { format, layout } = parsed.data;
  let { from, to, employeeId } = parsed.data;
  if (!from) from = isoDaysAgo(400);
  if (!to) to = isoToday();
  if (session.role !== "hr") {
    employeeId = session.employeeId;
  }
  const rawEntries = await queryAttendance({ from, to, employeeId });
  const entries =
    session.role === "hr"
      ? rawEntries
      : rawEntries.map((e) => {
          const copy = { ...e };
          delete copy.hrMeta;
          return copy;
        });

  if (format === "json") {
    const body = buildJson(entries);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${exportFilename("attendance", "json")}"`,
      },
    });
  }

  if (format === "xlsx") {
    const buf = await buildXlsx(entries, layout);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${exportFilename("attendance", "xlsx")}"`,
      },
    });
  }

  const csv = buildCsv(entries, layout);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportFilename("attendance", "csv")}"`,
    },
  });
}
