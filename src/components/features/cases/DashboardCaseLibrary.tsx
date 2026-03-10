"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { trackCaseStarted } from "@/lib/analytics";
import { buildCaseHref, buildResolutionHref } from "@/lib/navigation";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CaseCard } from "@/components/features/cases/CaseCard";

function DashboardSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            className="h-[29rem] animate-pulse rounded-[1.75rem] border border-ashfall-border/80 bg-ashfall-surface/70"
            key={index}
          />
        ))}
      </div>
      <div className="space-y-6">
        <div className="h-52 animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
        <div className="h-64 animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
      </div>
    </div>
  );
}

export function DashboardCaseLibrary() {
  const router = useRouter();
  const cases = useQuery(api.cases.listForUser);
  const startCase = useMutation(api.cases.start);
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);

  async function handleAction(caseRecord: NonNullable<typeof cases>[number]) {
    if (caseRecord.status === "in_progress") {
      router.push(
        buildCaseHref(caseRecord.slug, {
          objectiveSlug: caseRecord.currentObjectiveSlug ?? undefined,
        }),
      );
      return;
    }

    if (caseRecord.status === "solved") {
      router.push(buildResolutionHref(caseRecord.slug));
      return;
    }

    setPendingSlug(caseRecord.slug);

    try {
      const result = await startCase({ caseSlug: caseRecord.slug });

      trackCaseStarted({
        caseSlug: caseRecord.slug,
        difficulty: caseRecord.difficulty,
      });
      router.push(
        buildCaseHref(caseRecord.slug, {
          objectiveSlug: result.currentObjectiveSlug,
        }),
      );
    } finally {
      setPendingSlug(null);
    }
  }

  if (cases === undefined) {
    return <DashboardSkeleton />;
  }

  const activeCase = cases.find((caseRecord) => caseRecord.status === "in_progress");
  const solvedCases = cases.filter((caseRecord) => caseRecord.status === "solved")
    .length;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      <div>
        {cases.length === 0 ? (
          <EmptyState
            description="No published cases are available yet. Seed the launch files to populate the dashboard."
            eyebrow="Case library"
            title="No active files"
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {cases.map((caseRecord) => (
              <CaseCard
                actionLabel={
                  caseRecord.status === "not_started"
                    ? "Start case"
                    : caseRecord.status === "in_progress"
                      ? "Resume objective"
                      : "Open debrief"
                }
                completedObjectives={caseRecord.completedObjectives}
                coverImageUrl={caseRecord.coverImageUrl}
                currentObjectiveTitle={caseRecord.currentObjectiveTitle}
                difficulty={caseRecord.difficulty}
                isPending={pendingSlug === caseRecord.slug}
                key={caseRecord.caseId}
                onAction={() => void handleAction(caseRecord)}
                synopsis={caseRecord.synopsis}
                status={caseRecord.status}
                title={caseRecord.title}
                totalObjectives={caseRecord.totalObjectives}
              />
            ))}
          </div>
        )}
      </div>
      <div className="space-y-6">
        <Card eyebrow="Magic moment" title="First-session target">
          <p className="text-sm leading-7 text-ashfall-text-muted">
            Get a new investigator from this dashboard to their first director
            update in one session. The route should be case select, briefing,
            two evidence surfaces, objective submit, then narrative unlock.
          </p>
        </Card>
        <Card eyebrow="Return state" title="Progress snapshot">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary/80">
                Active file
              </p>
              <p className="mt-3 text-xl text-ashfall-text">
                {activeCase?.title ?? "None"}
              </p>
              <p className="mt-2 text-sm text-ashfall-text-muted">
                {activeCase?.currentObjectiveTitle
                  ? `Resume at ${activeCase.currentObjectiveTitle}.`
                  : "Starting a fresh case will place the first objective here."}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary/80">
                Closed files
              </p>
              <p className="mt-3 text-xl text-ashfall-text">{solvedCases}</p>
              <p className="mt-2 text-sm text-ashfall-text-muted">
                Solved cases stay marked on the dashboard so returning users can
                see momentum at a glance.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
