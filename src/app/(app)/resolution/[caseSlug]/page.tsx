import { fetchQuery } from "convex/nextjs";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { api } from "../../../../../convex/_generated/api";
import { ResolutionSubmissionForm } from "@/components/features/cases/ResolutionSubmissionForm";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCaseDefinition, getCaseStatus } from "@/lib/case-content";
import { getViewerEntitlement, hasFullCaseAccess } from "@/lib/entitlement";

export default async function ResolutionPage({
  params,
}: {
  params: Promise<{ caseSlug: string }>;
}) {
  const { caseSlug } = await params;
  const caseDefinition = getCaseDefinition(caseSlug);

  if (!caseDefinition) {
    notFound();
  }

  const pathname = `/resolution/${caseSlug}`;
  const { entitlement, token } = await getViewerEntitlement(pathname);
  const progress = await fetchQuery(api.cases.getProgress, { caseSlug }, { token });

  if (!progress || progress.completedObjectiveCount < caseDefinition.objectives.length) {
    redirect(`/case/${caseSlug}`);
  }

  if (
    caseDefinition.isPremium &&
    !hasFullCaseAccess(caseDefinition, entitlement.hasActiveSubscription)
  ) {
    redirect(`/case/${caseSlug}`);
  }

  const progressSnapshot = {
    completedObjectiveCount: progress.completedObjectiveCount,
    solvedAt: progress.solvedAt ?? null,
    status: progress.status,
  };
  const status = getCaseStatus(caseDefinition, progressSnapshot);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
      <Card
        eyebrow="Resolution"
        footer={
          <p className="text-sm text-ashfall-text-muted">
            Resolution remains blocked until every objective is complete. Once solved, the debrief stays persisted on your case progress record.
          </p>
        }
        title={caseDefinition.resolution.debriefTitle}
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone={status === "solved" ? "success" : "info"}>
            {status === "solved" ? "Solved" : "Ready for submission"}
          </StatusBadge>
          <StatusBadge tone="info">All objectives complete</StatusBadge>
        </div>
        <p className="mt-5 max-w-2xl text-ashfall-text-muted">
          {caseDefinition.resolution.debriefMarkdown}
        </p>
        {status === "solved" ? (
          <div className="mt-6">
            <Link
              className="text-sm uppercase tracking-[0.2em] text-ashfall-secondary underline decoration-ashfall-secondary/50 underline-offset-4"
              href="/dashboard"
            >
              Return to dashboard
            </Link>
          </div>
        ) : null}
      </Card>
      <Card eyebrow="Final accusation" title="Close the case">
        <p className="text-sm text-ashfall-text-muted">
          {caseDefinition.resolution.prompt}
        </p>
        {status === "solved" ? (
          <p className="mt-5 rounded-lg border border-ashfall-success/30 bg-ashfall-success/10 p-4 text-sm text-ashfall-success">
            This case is already solved. Revisit the debrief or return to the dashboard for the next file.
          </p>
        ) : (
          <div className="mt-5">
            <ResolutionSubmissionForm caseSlug={caseSlug} />
          </div>
        )}
      </Card>
    </div>
  );
}
