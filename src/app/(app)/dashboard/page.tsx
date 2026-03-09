import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";
import { CaseCard } from "@/components/features/cases/CaseCard";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  getCaseAction,
  getCaseStatus,
  getCurrentObjective,
  launchCases,
} from "@/lib/case-content";
import { getViewerEntitlement, shouldShowPaywall } from "@/lib/entitlement";

export default async function DashboardPage() {
  const { entitlement, token } = await getViewerEntitlement("/dashboard");
  const progressRecords = await fetchQuery(api.cases.listProgress, {}, { token });
  const progressBySlug = new Map(progressRecords.map((record) => [record.caseSlug, record]));
  const playableCaseCount = launchCases.filter(
    (caseDefinition) =>
      !caseDefinition.isPremium || entitlement.hasActiveSubscription,
  ).length;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      <div className="space-y-6">
        {launchCases.map((caseDefinition) => {
          const progress = progressBySlug.get(caseDefinition.slug);
          const progressSnapshot = progress
            ? {
                completedObjectiveCount: progress.completedObjectiveCount,
                solvedAt: progress.solvedAt ?? null,
                status: progress.status,
              }
            : null;
          const status = getCaseStatus(caseDefinition, progressSnapshot);
          const currentObjective = getCurrentObjective(
            caseDefinition,
            progressSnapshot,
            entitlement.hasActiveSubscription,
          );
          const paywallVisible = shouldShowPaywall(
            caseDefinition,
            progressSnapshot,
            entitlement.hasActiveSubscription,
          );
          const action = paywallVisible
            ? { href: `/case/${caseDefinition.slug}`, label: "Unlock case" }
            : getCaseAction(caseDefinition, progressSnapshot);
          const accessCopy = caseDefinition.isPremium
            ? entitlement.hasActiveSubscription
              ? "Premium archive unlocked. Full investigation and debrief are available now."
              : paywallVisible
                ? "Preview cleared. Membership is required to unlock the remaining objectives and final debrief."
                : "One teaser objective is playable now. Membership unlocks the rest of the case."
            : "Included in your base access. Progress persists as you move through the objective chain.";

          return (
            <CaseCard
              accessCopy={accessCopy}
              actionHref={action.href}
              actionLabel={action.label}
              caseTypeCopy={
                caseDefinition.isPremium
                  ? "Premium investigation"
                  : "Launch investigation"
              }
              currentObjectiveTitle={currentObjective?.title ?? null}
              isLocked={paywallVisible}
              key={caseDefinition.slug}
              status={status}
              synopsis={caseDefinition.synopsis}
              title={caseDefinition.title}
            />
          );
        })}
      </div>
      <div className="space-y-6">
        <Card eyebrow="Entitlement" title="Access board">
          <div className="flex flex-wrap gap-3">
            <StatusBadge tone={entitlement.hasActiveSubscription ? "success" : "warning"}>
              {entitlement.hasActiveSubscription ? "Premium active" : "Free access"}
            </StatusBadge>
            <StatusBadge tone="info">
              {playableCaseCount} / {launchCases.length} cases fully playable
            </StatusBadge>
          </div>
          <p className="mt-5 text-sm text-ashfall-text-muted">
            Free investigators can work through the full Nightglass case and the teaser objective for Blackwood. Premium entitlement unlocks the full launch archive.
          </p>
        </Card>
        <Card eyebrow="Next move" title="Resolution lane">
          <p className="text-sm text-ashfall-text-muted">
            Cases flip into the resolution route as soon as every objective is complete. Solved cases stay flagged in the dashboard so returning investigators can review the debrief without losing progression.
          </p>
        </Card>
      </div>
    </div>
  );
}
