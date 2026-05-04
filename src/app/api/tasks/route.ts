import { NextResponse } from "next/server";
import { sanitizeTagsForCategory } from "@/lib/schemas/attendance";
import { createWorkspaceTaskInputSchema } from "@/lib/schemas/workspace-task";
import { getRequestSession } from "@/server/request-session";
import {
  createWorkspaceTask,
  filterTasksForEmployee,
  listWorkspaceTasks,
} from "@/server/workspace-task-store";

export async function GET() {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const all = await listWorkspaceTasks();
  const tasks =
    session.role === "hr"
      ? all
      : filterTasksForEmployee(all, session.employeeId);
  return NextResponse.json({ tasks, source: "api" as const });
}

export async function POST(request: Request) {
  const session = await getRequestSession();
  if (!session || session.role !== "hr") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = createWorkspaceTaskInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const tags = sanitizeTagsForCategory(
    parsed.data.category,
    parsed.data.tags ?? []
  );
  const task = await createWorkspaceTask({
    ...parsed.data,
    tags,
  });
  return NextResponse.json({ task });
}
