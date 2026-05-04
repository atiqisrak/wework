import { redirect } from "next/navigation";

export default async function EmployeeLoginRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ employeeId?: string }>;
}) {
  const p = await searchParams;
  const q = new URLSearchParams();
  if (p.employeeId) q.set("employeeId", p.employeeId);
  q.set("role", "employee");
  const suffix = q.toString();
  redirect(suffix ? `/?${suffix}` : "/?role=employee");
}
