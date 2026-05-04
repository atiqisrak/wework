import { NextResponse } from "next/server";
import { z } from "zod";
import { getRequestSession } from "@/server/request-session";
import { deleteUser, updateUser } from "@/server/user-store";

const updateBodySchema = z.object({
  displayName: z.string().min(1).optional(),
  pin: z.string().min(1).optional(),
  roles: z.array(z.enum(["hr", "employee"])).min(1).optional(),
});

type RouteParams = { params: Promise<{ employeeId: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  const session = await getRequestSession();
  if (!session || session.role !== "hr") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { employeeId } = await params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = updateBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const result = await updateUser(employeeId, parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }
  return NextResponse.json({
    user: {
      employeeId: result.user.employeeId,
      displayName: result.user.displayName,
      roles: result.user.roles,
    },
  });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await getRequestSession();
  if (!session || session.role !== "hr") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { employeeId } = await params;
  const result = await deleteUser(employeeId, session.employeeId);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
