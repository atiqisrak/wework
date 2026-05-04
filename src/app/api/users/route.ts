import { NextResponse } from "next/server";
import { z } from "zod";
import { getRequestSession } from "@/server/request-session";
import {
  createUser,
  listEmployeeIds,
  listUsersPublic,
} from "@/server/user-store";

const createBodySchema = z.object({
  employeeId: z.string().min(1),
  displayName: z.string().min(1),
  pin: z.string().min(1),
  roles: z.array(z.enum(["hr", "employee"])).min(1),
});

export async function GET() {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "hr") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const [employeeIds, users] = await Promise.all([
    listEmployeeIds(),
    listUsersPublic(),
  ]);
  return NextResponse.json({ employeeIds, users });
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
  const parsed = createBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const result = await createUser(parsed.data);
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
