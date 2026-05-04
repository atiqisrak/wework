import { AppAuthGate } from "@/components/layout/app-auth-gate";
import { AppShell } from "@/components/layout/app-shell";
import { AttendanceProvider } from "@/lib/attendance-context";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AppAuthGate>
        <AttendanceProvider>
          <AppShell>{children}</AppShell>
        </AttendanceProvider>
      </AppAuthGate>
    </div>
  );
}
