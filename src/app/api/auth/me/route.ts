import { NextResponse } from "next/server";
import { getRequestSession } from "@/server/request-session";

export async function GET() {
  const session = await getRequestSession();
  if (!session) {
    return NextResponse.json({ session: null });
  }
  return NextResponse.json({
    session: {
      employeeId: session.employeeId,
      role: session.role,
      displayName: session.displayName,
    },
  });
}
