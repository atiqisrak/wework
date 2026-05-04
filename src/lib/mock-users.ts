export type UserRole = "hr" | "employee";

export interface MockUser {
  employeeId: string;
  pin: string;
  displayName: string;
}

/** Demo credentials only — replace with real auth. */
export const MOCK_USERS: Record<string, MockUser & { roles: UserRole[] }> = {
  HR001: {
    employeeId: "HR001",
    pin: "1234",
    displayName: "Alex Morgan",
    roles: ["hr"],
  },
  EMP001: {
    employeeId: "EMP001",
    pin: "1234",
    displayName: "Jordan Lee",
    roles: ["employee"],
  },
  EMP002: {
    employeeId: "EMP002",
    pin: "5678",
    displayName: "Sam Rivera",
    roles: ["employee"],
  },
};

export function validateCredentials(
  employeeId: string,
  pin: string,
  expectedRole: UserRole
): { ok: true; user: MockUser } | { ok: false; message: string } {
  const id = employeeId.trim().toUpperCase();
  const user = MOCK_USERS[id];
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
  return {
    ok: true,
    user: {
      employeeId: user.employeeId,
      pin: user.pin,
      displayName: user.displayName,
    },
  };
}

export function listEmployeeIdsForHrFilter(): string[] {
  return Object.keys(MOCK_USERS);
}
