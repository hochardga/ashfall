import Link from "next/link";
import type { Id } from "../../../../convex/_generated/dataModel";
import { useState } from "react";
import { buildResolutionHref } from "@/lib/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { RichText } from "@/components/ui/rich-text";
import { DirectorUpdateModal } from "@/components/features/objectives/DirectorUpdateModal";
import {
  SubmissionForm,
  type SubmissionResult,
} from "@/components/features/objectives/SubmissionForm";
import { cn } from "@/lib/utils";

type ObjectiveDetail = {
  objectiveId: Id<"objectives">;
  slug: string;
  title: string;
  prompt: string;
  order: number;
  totalObjectives: number;
  unlockedObjectiveCount: number;
  isCurrent: boolean;
  isCompleted: boolean;
};

type ObjectiveSummary = {
  objectiveId: Id<"objectives">;
  slug: string;
  title: string;
  order: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isUnlocked: boolean;
};

export function ObjectivePanel({
  caseId,
  caseSlug,
  caseStatus,
  isStartingCase,
  objective,
  objectives,
  stateIssue,
  onProgressed,
  onSelectObjective,
  onStartCase,
}: {
  caseId: Id<"cases">;
  caseSlug: string;
  caseStatus: "not_started" | "in_progress" | "solved";
  isStartingCase: boolean;
  objective: ObjectiveDetail;
  objectives: ObjectiveSummary[];
  stateIssue: string | null;
  onProgressed: (nextObjectiveSlug?: string, caseSolved?: boolean) => void;
  onSelectObjective: (objectiveSlug: string) => void;
  onStartCase: () => void;
}) {
  const [pendingResult, setPendingResult] = useState<SubmissionResult | null>(
    null,
  );

  function renderAction() {
    if (stateIssue) {
      return (
        <div className="rounded-2xl border border-ashfall-error/40 bg-ashfall-error/10 px-4 py-4 text-sm leading-7 text-ashfall-text">
          {stateIssue}
        </div>
      );
    }

    if (caseStatus === "not_started") {
      return (
        <div className="space-y-4">
          <p className="text-sm leading-7 text-ashfall-text-muted">
            Start the case to lock the first objective into place and open the
            initial evidence set.
          </p>
          <Button disabled={isStartingCase} onClick={onStartCase} size="lg">
            {isStartingCase ? "Opening case..." : "Start investigation"}
          </Button>
        </div>
      );
    }

    if (caseStatus === "solved") {
      return (
        <div className="space-y-4">
          <p className="text-sm leading-7 text-ashfall-text-muted">
            Every objective on this file is closed. Move into the debrief route
            to review the outcome summary.
          </p>
          <Link
            className="inline-flex h-12 items-center justify-center rounded-lg bg-ashfall-primary px-5 text-sm font-medium uppercase tracking-[0.2em] text-ashfall-text transition duration-base hover:bg-ashfall-primary-hover"
            href={buildResolutionHref(caseSlug)}
          >
            Open debrief
          </Link>
        </div>
      );
    }

    if (!objective.isCurrent) {
      return (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm leading-7 text-ashfall-text-muted">
          This objective is already closed. Review its evidence, then jump back
          to the current lead when you are ready to submit the next conclusion.
        </div>
      );
    }

    return (
      <SubmissionForm
        caseId={caseId}
        caseSlug={caseSlug}
        objectiveId={objective.objectiveId}
        objectiveSlug={objective.slug}
        objectiveTitle={objective.title}
        onResolved={setPendingResult}
      />
    );
  }

  return (
    <>
      <div className="space-y-6">
        <Card eyebrow="Current objective" title={objective.title}>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={objective.isCompleted ? "success" : "info"}>
              Objective {objective.order} of {objective.totalObjectives}
            </StatusBadge>
            <StatusBadge tone="neutral">
              {objective.unlockedObjectiveCount} unlocked
            </StatusBadge>
          </div>
          <RichText className="mt-5" content={objective.prompt} />
          <div className="mt-6">{renderAction()}</div>
        </Card>
        <Card eyebrow="Objective ladder" title="Progression map">
          <div className="space-y-3">
            {objectives.map((item) => (
              <button
                className={cn(
                  "flex w-full items-start justify-between rounded-2xl border px-4 py-4 text-left transition",
                  item.isCurrent
                    ? "border-ashfall-secondary/35 bg-ashfall-secondary/10"
                    : item.isUnlocked
                      ? "border-white/10 bg-white/5 hover:border-ashfall-border hover:bg-white/10"
                      : "cursor-not-allowed border-white/5 bg-black/15 opacity-65",
                )}
                disabled={!item.isUnlocked}
                key={item.objectiveId}
                onClick={() => onSelectObjective(item.slug)}
                type="button"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-ashfall-secondary/80">
                    Objective {item.order}
                  </p>
                  <p className="mt-2 text-lg text-ashfall-text">{item.title}</p>
                </div>
                <StatusBadge
                  tone={
                    item.isCompleted
                      ? "success"
                      : item.isCurrent
                        ? "info"
                        : item.isUnlocked
                          ? "warning"
                          : "neutral"
                  }
                >
                  {item.isCompleted
                    ? "Closed"
                    : item.isCurrent
                      ? "Active"
                      : item.isUnlocked
                        ? "Review"
                        : "Locked"}
                </StatusBadge>
              </button>
            ))}
          </div>
        </Card>
      </div>
      <DirectorUpdateModal
        caseSolved={pendingResult?.caseSolved ?? false}
        isOpen={pendingResult !== null}
        markdown={pendingResult?.directorUpdateMarkdown}
        onContinue={() => {
          if (!pendingResult) {
            return;
          }

          const nextResult = pendingResult;
          setPendingResult(null);
          onProgressed(nextResult.nextObjectiveSlug, nextResult.caseSolved);
        }}
      />
    </>
  );
}
