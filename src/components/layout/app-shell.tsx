"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { SiteFooter } from "@/components/site-footer";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider
      defaultOpen
      className={cn(
        "!min-h-0 flex min-h-0 w-full flex-1 flex-col [--sidebar-width:16rem] [--sidebar-width-icon:3rem]"
      )}
    >
      <AppSidebar />
      <SidebarInset className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-auto overflow-y-hidden">
        <TopBar />
        <div className="min-h-0 min-w-0 flex-1 overflow-auto p-4 md:p-6">
          <div className="mx-auto min-w-0 max-w-6xl">{children}</div>
        </div>
        <SiteFooter variant="compact" />
      </SidebarInset>
    </SidebarProvider>
  );
}
