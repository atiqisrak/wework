"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, UserCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-context";
import { getRecentAccounts, type RecentAccount } from "@/lib/client-storage";
import { cn } from "@/lib/utils";

export function SidebarAccount() {
  const { session, logout } = useAuth();
  const router = useRouter();
  const [recent, setRecent] = useState<RecentAccount[]>([]);

  useEffect(() => {
    setRecent(getRecentAccounts());
  }, [session?.employeeId, session?.role]);

  if (!session) return null;

  const hrLogin = "/login/hr";
  const empLogin = "/login/employee";
  const currentLoginPath = session.role === "hr" ? hrLogin : empLogin;
  const otherLoginPath = session.role === "hr" ? empLogin : hrLogin;
  const otherLoginLabel = session.role === "hr" ? "Employee sign-in" : "HR sign-in";

  async function handleSignOut() {
    await logout();
    router.push("/");
  }

  async function switchToAccount(account: RecentAccount) {
    const path = account.role === "hr" ? hrLogin : empLogin;
    const q = new URLSearchParams({ employeeId: account.employeeId });
    await logout();
    router.push(`${path}?${q}`);
  }

  const others = recent.filter(
    (a) =>
      !(
        a.employeeId.toUpperCase() === session.employeeId.toUpperCase() &&
        a.role === session.role
      )
  );

  return (
    <div className="space-y-2 px-1">
      <div className="flex min-w-0 items-start gap-2">
        <UserCircle
          className="size-9 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-tight">
            {session.displayName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {session.employeeId} · {session.role}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {/* <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex min-h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium shadow-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            )}
          >
            Switch account
            <ChevronDown className="size-4 shrink-0 opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60" sideOffset={4}>
            {others.length > 0 ? (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Recent accounts</DropdownMenuLabel>
                  {others.map((a) => (
                    <DropdownMenuItem
                      key={`${a.employeeId}-${a.role}`}
                      onClick={() => void switchToAccount(a)}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {a.displayName}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">
                        {a.employeeId} · {a.role}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            ) : null}
            <DropdownMenuGroup>
              <DropdownMenuLabel>Sign in</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  void logout();
                  router.push(currentLoginPath);
                }}
              >
                Same portal ({session.role}) — new PIN
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  void logout();
                  router.push(otherLoginPath);
                }}
              >
                {otherLoginLabel}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu> */}
        <Button
          type="button"
          variant="secondary"
          className="min-h-10 w-full justify-center gap-2"
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-4" />
          Log out
        </Button>
      </div>
    </div>
  );
}
