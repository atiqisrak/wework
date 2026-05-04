import type { UserRole } from "@/lib/mock-users";

/** Safe user row for API and IndexedDB cache (no secrets). */
export type PublicUser = {
  employeeId: string;
  displayName: string;
  roles: UserRole[];
};
