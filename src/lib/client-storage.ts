/**
 * Browser-only helpers. **Authoritative data always comes from the server** (JSON files
 * via API). localStorage (recent sign-ins) and IndexedDB (optional HR directory snapshot)
 * are **not** sources of truth—use them for UX only, revalidate from the API after
 * mutations, and never treat cache as reliable.
 */

import type { UserRole } from "@/lib/mock-users";
import type { PublicUser } from "@/lib/public-user";

const RECENT_KEY = "wework:recentAccounts";
const MAX_RECENT = 6;

const IDB_NAME = "wework-client-v1";
const IDB_STORE = "kv";
const HR_USERS_KEY = "hrUsersSnapshot";

export type RecentAccount = {
  employeeId: string;
  displayName: string;
  role: UserRole;
  lastUsedAt: number;
};

function safeParseRecent(raw: string | null): RecentAccount[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(
      (row): row is RecentAccount =>
        typeof row === "object" &&
        row !== null &&
        typeof (row as RecentAccount).employeeId === "string" &&
        typeof (row as RecentAccount).displayName === "string" &&
        ((row as RecentAccount).role === "hr" ||
          (row as RecentAccount).role === "employee") &&
        typeof (row as RecentAccount).lastUsedAt === "number"
    );
  } catch {
    return [];
  }
}

export function getRecentAccounts(): RecentAccount[] {
  if (typeof window === "undefined") return [];
  return safeParseRecent(localStorage.getItem(RECENT_KEY)).sort(
    (a, b) => b.lastUsedAt - a.lastUsedAt
  );
}

export function recordRecentAccount(input: {
  employeeId: string;
  displayName: string;
  role: UserRole;
}): void {
  if (typeof window === "undefined") return;
  const now = Date.now();
  const prev = safeParseRecent(localStorage.getItem(RECENT_KEY));
  const next: RecentAccount[] = [
    {
      employeeId: input.employeeId.trim().toUpperCase(),
      displayName: input.displayName,
      role: input.role,
      lastUsedAt: now,
    },
    ...prev.filter(
      (a) =>
        !(
          a.employeeId.toUpperCase() === input.employeeId.trim().toUpperCase() &&
          a.role === input.role
        )
    ),
  ].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
  });
}

export type HrUsersSnapshot = {
  fetchedAt: number;
  users: PublicUser[];
};

export async function cacheHrUsersSnapshot(snapshot: HrUsersSnapshot): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(IDB_STORE).put(snapshot, HR_USERS_KEY);
  });
  db.close();
}

export async function readHrUsersSnapshot(): Promise<HrUsersSnapshot | undefined> {
  if (typeof indexedDB === "undefined") return undefined;
  const db = await openIdb();
  const result = await new Promise<HrUsersSnapshot | undefined>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(HR_USERS_KEY);
    req.onsuccess = () => resolve(req.result as HrUsersSnapshot | undefined);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return result;
}

/** Drop the HR directory snapshot so the next UI load refetches from `/api/users`. */
export async function clearHrUsersCache(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(IDB_STORE).delete(HR_USERS_KEY);
  });
  db.close();
}
