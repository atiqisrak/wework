"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { UserDialog } from "@/components/admin/user-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import {
  cacheHrUsersSnapshot,
  clearHrUsersCache,
} from "@/lib/client-storage";
import type { PublicUser } from "@/lib/public-user";
import { cn } from "@/lib/utils";

export default function AdminUsersPage() {
  const { session, hydrated } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<PublicUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [editUser, setEditUser] = useState<PublicUser | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    const r = await fetch("/api/users", { credentials: "include" });
    if (r.status === 403 || r.status === 401) {
      router.replace("/dashboard");
      return;
    }
    if (!r.ok) {
      setError("Could not load users.");
      return;
    }
    const data = (await r.json()) as { users?: PublicUser[] };
    if (Array.isArray(data.users)) {
      setUsers(data.users);
      await clearHrUsersCache();
      void cacheHrUsersSnapshot({
        fetchedAt: Date.now(),
        users: data.users,
      });
    }
  }, [router]);

  useEffect(() => {
    if (!hydrated || !session) return;
    if (session.role !== "hr") {
      router.replace("/dashboard");
      return;
    }
    void loadUsers();
  }, [hydrated, session, router, loadUsers]);

  function openCreate() {
    setDialogMode("create");
    setEditUser(null);
    setDialogOpen(true);
  }

  function openEdit(u: PublicUser) {
    setDialogMode("edit");
    setEditUser(u);
    setDialogOpen(true);
  }

  async function handleDelete(u: PublicUser) {
    if (
      !window.confirm(
        `Delete user ${u.employeeId} (${u.displayName})? This cannot be undone.`
      )
    ) {
      return;
    }
    setError(null);
    const r = await fetch(
      `/api/users/${encodeURIComponent(u.employeeId)}`,
      { method: "DELETE", credentials: "include" }
    );
    const data = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) {
      setError(data.error ?? "Delete failed");
      return;
    }
    void loadUsers();
  }

  if (!hydrated || !session) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (session.role !== "hr") {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User management</h1>
          <p className="text-sm text-muted-foreground">
            Accounts and roles for this workspace.
          </p>
        </div>
        <Button
          type="button"
          className="min-h-10 gap-2 self-start sm:self-auto"
          onClick={openCreate}
        >
          <Plus className="size-4" />
          Add user
        </Button>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Directory</CardTitle>
          <CardDescription>
            At least one account must keep the HR role. You cannot delete your
            own user here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users === null ? (
            <p className="text-sm text-muted-foreground">Loading directory…</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No users configured.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.employeeId}>
                      <TableCell className="font-mono text-sm">
                        {u.employeeId}
                      </TableCell>
                      <TableCell>{u.displayName}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <Badge key={r} variant="secondary" className="capitalize">
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-9 min-h-10 min-w-10"
                            aria-label={`Edit ${u.employeeId}`}
                            onClick={() => openEdit(u)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-9 min-h-10 min-w-10 text-destructive hover:bg-destructive/10"
                            aria-label={`Delete ${u.employeeId}`}
                            onClick={() => void handleDelete(u)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <UserDialog
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editUser}
        onSaved={() => void loadUsers()}
      />

      <p className="text-xs text-muted-foreground">
        <Link
          href="/trust"
          className={cn(
            "font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
          )}
        >
          Trust & legal
        </Link>
      </p>
    </div>
  );
}
