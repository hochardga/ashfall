import { fetchQuery } from "convex/nextjs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "../../../../../convex/_generated/api";
import { PaywallModal } from "@/components/features/billing/PaywallModal";
import { ObjectiveSubmissionForm } from "@/components/features/cases/ObjectiveSubmissionForm";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { env } from "@/lib/env";
import {
  getCaseDefinition,
  getCaseStatus,
  getCurrentObjective,
  getVisibleEvidence,
  getVisibleObjectives,
} from "@/lib/case-content";
import { getViewerEntitlement, hasFullCaseAccess, shouldShowPaywall } from "@/lib/entitlement";

export default async function CasePage({
  params,
}: {
  params: Promise<{ caseSlug: string }>;
}) {
  const { caseSlug } = await params;
  const caseDefinition = getCaseDefinition(caseSlug);

  if (!caseDefinition) {
    notFound();
  }

  const pathname = `/case/${caseSlug}`;
  const { entitlement, token } = await getViewerEntitlement(pathname);
  const progress = await fetchQuery(api.cases.getProgress, { caseSlug }, { token });
  const progressSnapshot = progress
    ? {
        completedObjectiveCount: progress.completedObjectiveCount,
        solvedAt: progress.solvedAt ?? null,
        status: progress.status,
      }
    : null;
  const hasFullAccess = hasFullCaseAccess(
    caseDefinition,
    entitlement.hasActiveSubscription,
  );
  const currentObjective = getCurrentObjective(
    caseDefinition,
    progressSnapshot,
    entitlement.hasActiveSubscription,
  );
  const objectives = getVisibleObjectives(
    caseDefinition,
    progressSnapshot,
    entitlement.hasActiveSubscription,
  );
  const evidence = getVisibleEvidence(
    caseDefinition,
    progressSnapshot,
    entitlement.hasActiveSubscription,
  );
  const paywallVisible = shouldShowPaywall(
    caseDefinition,
    progressSnapshot,
    entitlement.hasActiveSubscription,
  );
  const status = getCaseStatus(caseDefinition, progressSnapshot);
  const billingReturnUrl = new URL("/account/billing", env.NEXT_PUBLIC_APP_URL);

  billingReturnUrl.searchParams.set("returnTo", pathname);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      <Card
        eyebrow="Case briefing"
        footer={
          <p className="text-sm text-ashfall-text-muted">
            {caseDefinition.isPremium
              ? hasFullAccess
                ? "Premium entitlement verified on the server. Full evidence stream is unlocked."
                : "You are in preview mode. The premium archive stays server-side until membership is active."
              : "This launch case is fully available without a subscription."}
          </p>
        }
        title={caseDefinition.title}
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge
            tone={
              status === "solved"
                ? "success"
                : status === "ready_for_resolution"
                  ? "info"
                  : "warning"
            }
          >
            {status.replace(/_/g, " ")}
          </StatusBadge>
          <StatusBadge tone={caseDefinition.isPremium ? "warning" : "success"}>
            {caseDefinition.isPremium ? "Premium file" : "Included file"}
          </StatusBadge>
        </div>
        <p className="mt-5 max-w-2xl text-ashfall-text-muted">
          {caseDefinition.briefingMarkdown}
        </p>
        {paywallVisible ? (
          <div className="mt-6">
            <PaywallModal
              caseTitle={caseDefinition.title}
              copy={caseDefinition.premiumLockCopy}
              returnUrl={billingReturnUrl.toString()}
            />
          </div>
        ) : null}
      </Card>
      <Card eyebrow="Current objective" title={currentObjective?.title ?? "Awaiting debrief"}>
        {currentObjective ? (
          <>
            <p className="text-sm text-ashfall-text-muted">
              {currentObjective.prompt}
            </p>
            <div className="mt-5">
              <ObjectiveSubmissionForm caseSlug={caseSlug} />
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-ashfall-text-muted">
              {paywallVisible
                ? "The preview packet is complete. Activate membership to unlock the next objective."
                : "All objectives are complete. Move to the resolution room to close the case."}
            </p>
            {!paywallVisible ? (
              <Link
                className="inline-flex rounded-lg bg-ashfall-primary px-4 py-2 text-sm uppercase tracking-[0.18em] text-ashfall-text transition duration-base hover:bg-ashfall-primary-hover"
                href={`/resolution/${caseSlug}`}
              >
                Open resolution
              </Link>
            ) : null}
          </div>
        )}
      </Card>
      <Card
        className="xl:col-span-2"
        eyebrow="Objective chain"
        title="Unlocked progression"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {objectives.map((objective) => (
            <div
              className="rounded-lg border border-ashfall-border/70 bg-black/15 p-4"
              key={objective.slug}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm uppercase tracking-[0.22em] text-ashfall-secondary">
                  Objective {objective.order}
                </p>
                <StatusBadge
                  tone={
                    objective.state === "completed"
                      ? "success"
                      : objective.state === "current"
                        ? "info"
                        : "warning"
                  }
                >
                  {objective.state}
                </StatusBadge>
              </div>
              <h3 className="mt-4 text-xl text-ashfall-text">{objective.title}</h3>
              <p className="mt-3 text-sm text-ashfall-text-muted">{objective.prompt}</p>
            </div>
          ))}
        </div>
      </Card>
      <Card className="xl:col-span-2" eyebrow="Evidence stream" title="Unlocked evidence">
        <div className="grid gap-4 lg:grid-cols-2">
          {evidence.map((item) => (
            <article
              className="rounded-lg border border-ashfall-border/70 bg-ashfall-surface-alt/65 p-4"
              key={item.slug}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-ashfall-secondary">
                    {item.evidenceType}
                  </p>
                  <h3 className="mt-2 text-xl text-ashfall-text">{item.title}</h3>
                </div>
                <StatusBadge
                  tone={item.objectiveState === "completed" ? "success" : "info"}
                >
                  {item.objectiveTitle}
                </StatusBadge>
              </div>
              <p className="mt-4 text-sm text-ashfall-text-muted">{item.summary}</p>
              <div className="mt-4 whitespace-pre-wrap text-sm text-ashfall-text-muted">
                {item.bodyMarkdown}
              </div>
            </article>
          ))}
        </div>
      </Card>
    </div>
  );
}
