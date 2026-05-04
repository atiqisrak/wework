"use client";

import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import {
  deriveMoscowLabel,
  EFFORT_SPLIT_HOURS,
  IMPACT_SPLIT,
  moscowShort,
  moscowTitle,
  type MoscowLabel,
} from "@/lib/moscow";
import type { WorkspaceTask } from "@/lib/schemas/workspace-task";
import { cn } from "@/lib/utils";

type Props = {
  tasks: WorkspaceTask[];
  className?: string;
};

function quadrantMeta(label: MoscowLabel): { title: string; letter: string } {
  return {
    title: moscowTitle(label),
    letter: moscowShort(label),
  };
}

function QuadrantCell({
  label,
  items,
}: {
  label: MoscowLabel;
  items: WorkspaceTask[];
}) {
  const meta = quadrantMeta(label);
  return (
    <div
      className="relative grid min-h-[140px] min-w-0 grid-rows-[auto_1fr] border border-border/80 bg-muted/15 p-2 sm:min-h-[160px] sm:p-3"
      aria-label={`${meta.title} quadrant`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {meta.letter} · {meta.title}
      </span>
      <ul className="min-h-0 space-y-1.5 overflow-y-auto pr-0.5 pt-1 text-start [scrollbar-gutter:stable]">
        {items.length === 0 ? (
          <li className="text-xs text-muted-foreground/80">No tasks</li>
        ) : (
          items.map((t) => (
            <li key={t.id}>
              <Badge
                variant="secondary"
                className="h-auto max-w-full whitespace-normal py-1 text-left text-xs font-normal leading-snug"
                title={`${t.title} · ${t.effortHours ?? 2}h · impact ${t.impactScore ?? 3}`}
              >
                {t.title}
              </Badge>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export function MoscowBoardGrid({ tasks, className }: Props) {
  const active = useMemo(
    () => tasks.filter((t) => t.status !== "done" && t.status !== "cancelled"),
    [tasks]
  );

  const buckets = useMemo(() => {
    const out: Record<MoscowLabel, WorkspaceTask[]> = {
      must: [],
      should: [],
      could: [],
      wont: [],
    };
    for (const t of active) {
      const q = deriveMoscowLabel(t.effortHours ?? 2, t.impactScore ?? 3);
      out[q].push(t);
    }
    return out;
  }, [active]);

  if (active.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No active tasks on the board. Complete tasks or add new ones to see the
        MoSCoW grid.
      </p>
    );
  }

  return (
    <div
      className={cn("relative w-full min-w-0", className)}
      aria-label="MoSCoW priority board"
    >
      <div className="mb-1 flex justify-center">
        <span className="text-[11px] font-medium text-muted-foreground">
          Higher impact ↑
        </span>
      </div>
      <div className="flex min-w-0 gap-1 sm:gap-2">
        <div className="flex w-5 shrink-0 items-center justify-center sm:w-6">
          <span
            className="text-[10px] font-medium leading-tight text-muted-foreground [writing-mode:vertical-rl] rotate-180"
            aria-hidden
          >
            Impact
          </span>
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border ring-1 ring-border/60">
          <QuadrantCell label="must" items={buckets.must} />
          <QuadrantCell label="should" items={buckets.should} />
          <QuadrantCell label="could" items={buckets.could} />
          <QuadrantCell label="wont" items={buckets.wont} />
        </div>
      </div>
      <div className="mt-1 flex flex-col items-center gap-0.5 ps-6 sm:ps-8">
        <span className="text-[11px] font-medium text-muted-foreground">
          Effort / time → (split at {EFFORT_SPLIT_HOURS}h · impact split &gt;{" "}
          {IMPACT_SPLIT})
        </span>
        <span className="text-[10px] text-muted-foreground">
          Low effort (left) · High effort (right)
        </span>
      </div>
    </div>
  );
}
