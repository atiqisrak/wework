import { NextResponse } from "next/server";
import { z } from "zod";
import { validateLogin } from "@/server/user-store";
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/server/session";

const bodySchema = z.object({
  employeeId: z.string().min(1),
  pin: z.string().min(1),
  role: z.enum(["hr", "employee"]),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Invalid body" }, { status: 400 });
  }
  const { employeeId, pin, role } = parsed.data;
  const result = await validateLogin(employeeId, pin, role);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: result.message }, { status: 401 });
  }
  const token = createSessionToken({
    employeeId: result.user.employeeId,
    role,
    displayName: result.user.displayName,
  });
  const res = NextResponse.json({
    ok: true,
    session: {
      employeeId: result.user.employeeId,
      role,
      displayName: result.user.displayName,
    },
  });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}
