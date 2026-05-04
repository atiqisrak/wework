import { SiteFooter } from "@/components/site-footer";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
      <SiteFooter variant="compact" />
    </div>
  );
}
