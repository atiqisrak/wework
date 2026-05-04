/**
 * Where people data is authoritative vs exported — integration boundaries for
 * Leave, Directory, and Performance (planned areas).
 *
 * Update when APIs or external systems are added.
 */

export type IntegrationArea = "leave" | "directory" | "performance";

export type DataBoundary = {
  area: IntegrationArea;
  systemOfRecord: string;
  leavesVia: string[];
  notes: string;
};

export const integrationBoundaries: readonly DataBoundary[] = [
  {
    area: "leave",
    systemOfRecord: "Planned: app database / HR-configured leave ledger.",
    leavesVia: [
      "Export to payroll provider (batch or API) when integrated.",
      "Manager/employee notification email (out of band, not yet implemented).",
    ],
    notes:
      "Balances and policies remain authoritative in-app until a payroll integration consumes exports.",
  },
  {
    area: "directory",
    systemOfRecord: "Planned: employee profile store keyed by employee ID.",
    leavesVia: [
      "Read-only directory API for internal tools (future).",
      "Optional SCIM / HRIS sync (future) — direction depends on customer.",
    ],
    notes:
      "Search and profile views read from the same store; avoid duplicating HRIS as source of truth without a sync contract.",
  },
  {
    area: "performance",
    systemOfRecord: "Planned: goals and check-ins stored in-app.",
    leavesVia: [
      "Aggregated exports for calibration spreadsheets (optional future).",
      "No automatic push to external TMS until integration scope is defined.",
    ],
    notes:
      "Outcome text may be sensitive; exports should be role-gated and audited when built.",
  },
] as const;
