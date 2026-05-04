import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { benchmarkAdjacencies } from "@/lib/product-adjacencies";
import { integrationBoundaries } from "@/lib/integration-boundaries";
import { productRoadmap } from "@/lib/product-roadmap";
import { cn } from "@/lib/utils";

export default function ProductRoadmapPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Product roadmap</h1>
          <p className="text-sm text-muted-foreground">
            Directional bets, benchmarks, and integration boundaries for this workspace.
          </p>
        </div>
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "inline-flex gap-2")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to dashboard
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Product roadmap</CardTitle>
          <CardDescription>
            A small set of next bets — not an exhaustive feature list.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-3">
            {productRoadmap.map((item) => (
              <li
                key={item.area}
                className="rounded-lg border border-border/80 bg-muted/30 px-3 py-2"
              >
                <p className="text-sm font-medium">{item.area}</p>
                <p className="text-xs text-muted-foreground">{item.rationale}</p>
                <p className="mt-1 text-xs text-foreground/90">{item.nextSlice}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Benchmark adjacency stance</CardTitle>
          <CardDescription>
            Domains evaluated against enterprise HRM suites (in / near / out).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {benchmarkAdjacencies.map((a) => (
            <div
              key={a.domain}
              className="rounded-lg border border-border/80 bg-muted/30 px-3 py-2"
            >
              <p className="text-sm font-medium">{a.domain}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {a.vision}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{a.rationale}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Integration boundaries (planned)</CardTitle>
          <CardDescription>
            Where data stays authoritative vs leaves the app — see{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">
              src/lib/integration-boundaries.ts
            </code>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {integrationBoundaries.map((b) => (
            <div key={b.area} className="rounded-lg border border-border/80 px-3 py-2">
              <p className="text-sm font-medium capitalize">{b.area}</p>
              <p className="text-xs text-muted-foreground">{b.systemOfRecord}</p>
              <p className="mt-1 text-xs text-foreground/90">
                Leaves via: {b.leavesVia.join(" · ")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{b.notes}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
