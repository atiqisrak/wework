/**
 * Benchmark domains outside the curated roadmap — explicit in / near / out stance
 * for backlog grooming (see HRM platform feature benchmark plan).
 */
export type AdjacencyVision = "in" | "near" | "out";

export type BenchmarkAdjacency = {
  domain: string;
  vision: AdjacencyVision;
  rationale: string;
};

/** Domains explicitly evaluated against enterprise HRM benchmarks. */
export const benchmarkAdjacencies: readonly BenchmarkAdjacency[] = [
  {
    domain: "Learning and compliance training",
    vision: "near",
    rationale:
      "Fits the same employee record and audit story as Performance; likely integrate or lightweight assignments rather than a full LMS.",
  },
  {
    domain: "Recruiting (ATS)",
    vision: "out",
    rationale:
      "Separate pipeline model and contracts; not required for core HR/attendance demo unless “hire to retire” becomes a positioning goal.",
  },
] as const;
