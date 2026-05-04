import { Landing } from "@/components/home/landing";
import type { UserRole } from "@/lib/mock-users";

function parseRole(v: string | string[] | undefined): UserRole {
  if (v === "hr") return "hr";
  return "employee";
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ employeeId?: string; role?: string }>;
}) {
  const p = await searchParams;
  const initialRole = parseRole(p.role);
  const initialEmployeeId = typeof p.employeeId === "string" ? p.employeeId : "";

  return (
    <Landing
      key={`${initialRole}-${initialEmployeeId}`}
      initialRole={initialRole}
      initialEmployeeId={initialEmployeeId}
    />
  );
}
