import { NextResponse } from "next/server";
import {
  attendanceQuerySchema,
  dailyAttendanceEntrySchema,
} from "@/lib/schemas/attendance";
import { isoDaysAgo, isoToday } from "@/lib/date-range";
import { getRequestSession } from "@/server/request-session";
import { queryAttendance, upsertAttendanceEntry } from "@/server/attendance-repository";
import { syncAttendancePlansToWorkspaceTasks } from "@/server/workspace-task-store";

export async function GET(request: Request) {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const raw = {
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    employeeId: searchParams.get("employeeId") ?? undefined,
  };
  const parsed = attendanceQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  let { from, to, employeeId } = parsed.data;
  if (!from) from = isoDaysAgo(400);
  if (!to) to = isoToday();
  if (session.role !== "hr") {
    employeeId = session.employeeId;
  }
  const entries = await queryAttendance({ from, to, employeeId });
  if (session.role === "hr") {
    return NextResponse.json({ entries });
  }
  const redacted = entries.map((e) => {
    const copy = { ...e };
    delete copy.hrMeta;
    return copy;
  });
  return NextResponse.json({ entries: redacted });
}

export async function PUT(request: Request) {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = dailyAttendanceEntrySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const body = parsed.data;
  if (session.role !== "hr" && body.employeeId !== session.employeeId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const entry = await upsertAttendanceEntry(body);
    await syncAttendancePlansToWorkspaceTasks({
      employeeId: body.employeeId,
      attendanceDate: body.date,
      plans: body.nextDayPlans ?? [],
    });
    return NextResponse.json({ entry });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Save failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
