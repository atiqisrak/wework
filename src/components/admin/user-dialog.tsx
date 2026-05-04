"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PublicUser } from "@/lib/public-user";
import type { UserRole } from "@/lib/mock-users";

type Mode = "create" | "edit";

export function UserDialog({
  mode,
  open,
  onOpenChange,
  user,
  onSaved,
}: {
  mode: Mode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: PublicUser | null;
  onSaved: () => void;
}) {
  const [employeeId, setEmployeeId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [pin, setPin] = useState("");
  const [roleHr, setRoleHr] = useState(false);
  const [roleEmployee, setRoleEmployee] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === "create") {
      setEmployeeId("");
      setDisplayName("");
      setPin("");
      setRoleHr(true);
      setRoleEmployee(true);
    } else if (user) {
      setEmployeeId(user.employeeId);
      setDisplayName(user.displayName);
      setPin("");
      setRoleHr(user.roles.includes("hr"));
      setRoleEmployee(user.roles.includes("employee"));
    }
  }, [open, mode, user]);

  function rolesFromCheckboxes(): UserRole[] {
    const r: UserRole[] = [];
    if (roleHr) r.push("hr");
    if (roleEmployee) r.push("employee");
    return r;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const roles = rolesFromCheckboxes();
    if (roles.length === 0) {
      setError("Select at least one role.");
      return;
    }
    setPending(true);
    try {
      if (mode === "create") {
        if (!pin) {
          setError("PIN is required for new users.");
          setPending(false);
          return;
        }
        const res = await fetch("/api/users", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: employeeId.trim(),
            displayName: displayName.trim(),
            pin,
            roles,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Create failed");
          return;
        }
      } else if (user) {
        const body: {
          displayName: string;
          pin?: string;
          roles: UserRole[];
        } = {
          displayName: displayName.trim(),
          roles,
        };
        if (pin) body.pin = pin;
        const res = await fetch(
          `/api/users/${encodeURIComponent(user.employeeId)}`,
          {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        );
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Update failed");
          return;
        }
      }
      onOpenChange(false);
      onSaved();
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Add user" : "Edit user"}
            </DialogTitle>
            <DialogDescription>
              {mode === "create"
                ? "Create a workspace account."
                : "Update profile, roles, or PIN. Leave PIN empty to keep the current PIN."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {error && (
              <p
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="u-employeeId">Employee ID</Label>
              <Input
                id="u-employeeId"
                name="employeeId"
                className="font-mono uppercase"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                disabled={mode === "edit" || pending}
                required={mode === "create"}
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-displayName">Display name</Label>
              <Input
                id="u-displayName"
                name="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={pending}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-pin">
                PIN {mode === "edit" ? "(optional)" : ""}
              </Label>
              <Input
                id="u-pin"
                name="pin"
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                disabled={pending}
                placeholder={mode === "edit" ? "Leave blank to keep" : ""}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label>Roles</Label>
              <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={roleHr}
                    onCheckedChange={(v) => setRoleHr(v === true)}
                    disabled={pending}
                  />
                  HR (admin portal)
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={roleEmployee}
                    onCheckedChange={(v) => setRoleEmployee(v === true)}
                    disabled={pending}
                  />
                  Employee
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : mode === "create" ? "Create" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
