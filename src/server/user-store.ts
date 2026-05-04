import { z } from "zod";
import { readJsonFile, writeJsonAtomic } from "@/server/json-db";
import { dataPath } from "@/server/paths";
import { withFileLock } from "@/server/file-lock";
import { clearAssigneeOnTasks } from "@/server/workspace-task-store";
import type { PublicUser } from "@/lib/public-user";
import type { UserRole } from "@/lib/mock-users";

const userRowSchema = z.object({
  employeeId: z.string(),
  pin: z.string(),
  displayName: z.string(),
  roles: z.array(z.enum(["hr", "employee"])).min(1),
});

const usersFileSchema = z.object({
  users: z.array(userRowSchema),
});

export type StoredUser = z.infer<typeof userRowSchema>;

const USERS_FILE = dataPath("users.json");
const USERS_LOCK = "users.json";

async function persistUsers(users: StoredUser[]): Promise<void> {
  await writeJsonAtomic(USERS_FILE, { users });
}

function normalizeUserId(id: string): string {
  return id.trim().toUpperCase();
}

export async function loadUsers(): Promise<StoredUser[]> {
  const raw = await readJsonFile<unknown>(USERS_FILE, { users: [] });
  const parsed = usersFileSchema.safeParse(raw);
  if (!parsed.success) return [];
  return parsed.data.users;
}

export async function findUser(employeeId: string): Promise<StoredUser | undefined> {
  const id = employeeId.trim().toUpperCase();
  const users = await loadUsers();
  return users.find((u) => u.employeeId.toUpperCase() === id);
}

export async function validateLogin(
  employeeId: string,
  pin: string,
  expectedRole: UserRole
): Promise<{ ok: true; user: StoredUser } | { ok: false; message: string }> {
  const user = await findUser(employeeId);
  if (!user || user.pin !== pin) {
    return { ok: false, message: "Invalid employee ID or PIN." };
  }
  if (!user.roles.includes(expectedRole)) {
    return {
      ok: false,
      message:
        expectedRole === "hr"
          ? "This account is not enabled for HR sign-in."
          : "This account is not enabled for employee sign-in.",
    };
  }
  return { ok: true, user };
}

export async function listUsersPublic(): Promise<PublicUser[]> {
  const users = await loadUsers();
  return users.map(({ employeeId, displayName, roles }) => ({
    employeeId,
    displayName,
    roles,
  }));
}

export async function listEmployeeIds(): Promise<string[]> {
  const users = await loadUsers();
  return users.map((u) => u.employeeId);
}

function hrCount(users: StoredUser[]): number {
  return users.filter((u) => u.roles.includes("hr")).length;
}

export async function createUser(input: {
  employeeId: string;
  displayName: string;
  pin: string;
  roles: UserRole[];
}): Promise<{ ok: true; user: StoredUser } | { ok: false; message: string }> {
  const row = userRowSchema.safeParse({
    employeeId: normalizeUserId(input.employeeId),
    displayName: input.displayName.trim(),
    pin: input.pin,
    roles: input.roles,
  });
  if (!row.success) {
    return { ok: false, message: "Invalid user data." };
  }
  return withFileLock(USERS_LOCK, async () => {
    const users = await loadUsers();
    if (users.some((u) => u.employeeId === row.data.employeeId)) {
      return { ok: false, message: "Employee ID already exists." };
    }
    const next = [...users, row.data];
    await persistUsers(next);
    return { ok: true, user: row.data };
  });
}

export async function updateUser(
  employeeId: string,
  patch: Partial<{ displayName: string; pin: string; roles: UserRole[] }>
): Promise<
  { ok: true; user: StoredUser } | { ok: false; message: string }
> {
  const id = normalizeUserId(employeeId);
  return withFileLock(USERS_LOCK, async () => {
    const users = await loadUsers();
    const idx = users.findIndex((u) => u.employeeId === id);
    if (idx === -1) return { ok: false, message: "User not found." };

    const current = users[idx];
    const nextRoles = patch.roles ?? current.roles;
    const next: StoredUser = {
      employeeId: current.employeeId,
      displayName:
        patch.displayName !== undefined
          ? patch.displayName.trim()
          : current.displayName,
      pin: patch.pin !== undefined ? patch.pin : current.pin,
      roles: nextRoles,
    };

    if (!next.roles.includes("hr") && hrCount(users) === 1 && current.roles.includes("hr")) {
      return {
        ok: false,
        message: "Cannot remove the last HR-enabled account.",
      };
    }

    const parsed = userRowSchema.safeParse(next);
    if (!parsed.success) {
      return { ok: false, message: "Invalid user data." };
    }

    const copy = [...users];
    copy[idx] = parsed.data;
    await persistUsers(copy);
    return { ok: true, user: parsed.data };
  });
}

export async function deleteUser(
  employeeId: string,
  actingEmployeeId: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const id = normalizeUserId(employeeId);
  const actor = normalizeUserId(actingEmployeeId);
  if (id === actor) {
    return { ok: false, message: "You cannot delete your own account from here." };
  }
  return withFileLock(USERS_LOCK, async () => {
    const users = await loadUsers();
    const idx = users.findIndex((u) => u.employeeId === id);
    if (idx === -1) return { ok: false, message: "User not found." };

    const victim = users[idx];
    if (victim.roles.includes("hr") && hrCount(users) === 1) {
      return { ok: false, message: "Cannot delete the last HR-enabled account." };
    }

    const next = users.filter((u) => u.employeeId !== id);
    await persistUsers(next);
    await clearAssigneeOnTasks(id);
    return { ok: true };
  });
}
