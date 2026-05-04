"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  Map,
  Scale,
  ScrollText,
  Users,
} from "lucide-react";

import { SidebarAccount } from "@/components/layout/sidebar-account";
import { useAuth } from "@/lib/auth-context";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

const mainNav: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/attendance", label: "Attendance", icon: ClipboardList },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/product-roadmap", label: "Product roadmap", icon: Map },
];

const hrNav: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/admin/users", label: "User management", icon: Users },
];

const legalNav: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { href: "/trust", label: "Trust & legal", icon: Scale },
  { href: "/changelog", label: "Changelog", icon: ScrollText },
];

function NavMenuItems({
  items,
}: {
  items: typeof mainNav;
}) {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));
        const Icon = item.icon;
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={active}
              tooltip={item.label}
              render={
                <Link href={item.href}>
                  <Icon className="opacity-80" aria-hidden />
                  <span>{item.label}</span>
                </Link>
              }
            />
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AppSidebar() {
  const { session } = useAuth();
  const isHr = session?.role === "hr";

  return (
    <Sidebar collapsible="offcanvas" variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link href="/dashboard">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="text-xs font-bold">W</span>
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">WeWork</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      by Chromatics AI LLC
                    </span>
                  </div>
                </Link>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavMenuItems items={mainNav} />
          </SidebarGroupContent>
        </SidebarGroup>

        {isHr ? (
          <SidebarGroup>
            <SidebarGroupLabel>HR admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <NavMenuItems items={hrNav} />
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        <SidebarGroup>
          <SidebarGroupLabel>Legal</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavMenuItems items={legalNav} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="gap-0 p-0">
        <div className="px-2 pb-2">
          <SidebarAccount />
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
