import { redirect } from "next/navigation";

export default async function HrLoginRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ employeeId?: string }>;
}) {
  const p = await searchParams;
  const q = new URLSearchParams();
  if (p.employeeId) q.set("employeeId", p.employeeId);
  q.set("role", "hr");
  const suffix = q.toString();
  redirect(suffix ? `/?${suffix}` : "/?role=hr");
}
