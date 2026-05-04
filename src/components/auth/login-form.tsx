"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/mock-users";

interface LoginFormProps {
  role: UserRole;
  /** Short label only (e.g. “Employee” / “HR”). */
  title: string;
  description?: string;
  /** Prefill from deep link (never a secret). */
  initialEmployeeId?: string;
  variant?: "default" | "embedded";
}

export function LoginForm({
  role,
  title,
  description,
  initialEmployeeId = "",
  variant = "default",
}: LoginFormProps) {
  const { login } = useAuth();
  const router = useRouter();
  const [employeeId, setEmployeeId] = useState(() => initialEmployeeId);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setEmployeeId(initialEmployeeId);
  }, [initialEmployeeId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = await login({
      employeeId: employeeId.trim(),
      pin,
      role,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/dashboard");
  }

  const isEmbedded = variant === "embedded";

  if (isEmbedded) {
    return (
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="employeeId" className="text-xs text-muted-foreground">
            {title} ID
          </Label>
          <Input
            id="employeeId"
            name="employeeId"
            autoComplete="username"
            placeholder="ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="h-11 rounded-xl border-border/60 bg-background/60 uppercase tracking-wide"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pin" className="text-xs text-muted-foreground">
            PIN
          </Label>
          <Input
            id="pin"
            name="pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            placeholder="••••"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="h-11 rounded-xl border-border/60 bg-background/60"
          />
        </div>
        <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending}>
          {pending ? "Signing in…" : "Continue"}
        </Button>
      </form>
    );
  }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl tracking-tight">{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <p
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="employeeId-default">Employee ID</Label>
            <Input
              id="employeeId-default"
              name="employeeId"
              autoComplete="username"
              placeholder="ID"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="uppercase"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pin-default">PIN</Label>
            <Input
              id="pin-default"
              name="pin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
