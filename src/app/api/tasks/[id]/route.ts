import { NextResponse } from "next/server";
import { sanitizeTagsForCategory } from "@/lib/schemas/attendance";
import { updateWorkspaceTaskInputSchema } from "@/lib/schemas/workspace-task";
import { getRequestSession } from "@/server/request-session";
import {
  deleteWorkspaceTask,
  filterTasksForEmployee,
  getWorkspaceTask,
  updateWorkspaceTask,
} from "@/server/workspace-task-store";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const task = await getWorkspaceTask(id);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (session.role !== "hr") {
    const allowed = filterTasksForEmployee([task], session.employeeId);
    if (allowed.length === 0) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }
  return NextResponse.json({ task });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = updateWorkspaceTaskInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const p = parsed.data;
  const current = await getWorkspaceTask(id);
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (session.role !== "hr") {
    const allowed = filterTasksForEmployee([current], session.employeeId);
    if (allowed.length === 0) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const hasRestrictedField =
      parsed.data.title !== undefined ||
      parsed.data.category !== undefined ||
      parsed.data.tags !== undefined ||
      parsed.data.assigneeEmployeeId !== undefined ||
      parsed.data.dueDate !== undefined;
    if (hasRestrictedField) {
      return NextResponse.json(
        { error: "Only HR can edit title/category/assignee/due/tags" },
        { status: 403 }
      );
    }
  }
  const category = p.category ?? current.category;
  const patch = { ...p };
  if (p.tags !== undefined) {
    patch.tags = sanitizeTagsForCategory(category, p.tags);
  }
  const task = await updateWorkspaceTask(id, patch);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ task });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await getRequestSession();
  if (!session || session.role !== "hr") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const ok = await deleteWorkspaceTask(id);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
