/**
 * Curated HRM roadmap — intentional scope, not a feature factory.
 *
 * Implementation sequence (first wins): Directory → Leave → Performance &
 * Onboarding before org chart and non-mock analytics. **Payroll** and
 * benefits-style features stay gated on compliance and counsel review.
 * **Org chart** follows once reporting lines are trustworthy in the system.
 */
export const productRoadmap = [
  {
    area: "Directory",
    rationale: "Daily HR workflows depend on trusted employee records.",
    nextSlice: "Searchable directory backed by the same identity model.",
  },
  {
    area: "Leave",
    rationale: "Core loop between people ops and employees.",
    nextSlice: "Request list with balances (mock data first).",
  },
  {
    area: "Performance",
    rationale: "Aligns work to outcomes without full review cycles on day one.",
    nextSlice: "Single-page quarterly goals stub, then lightweight check-ins.",
  },
  {
    area: "Onboarding",
    rationale: "Cross-functional handoffs fail without a shared checklist.",
    nextSlice: "Template with 3–5 steps and owner assignment.",
  },
  {
    area: "Org chart",
    rationale: "Useful once reporting lines are authoritative in the system.",
    nextSlice: "Defer until HRIS-grade reporting data exists.",
  },
  {
    area: "Payroll",
    rationale: "High compliance risk; not a UI-only add-on.",
    nextSlice:
      "Explicitly out of scope until compliance, integrations, and counsel review exist.",
  },
] as const;
