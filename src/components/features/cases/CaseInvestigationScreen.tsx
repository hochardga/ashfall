"use client";

import { useMutation, useQuery } from "convex/react";
import type { Id } from "../../../../convex/_generated/dataModel";
import { api } from "../../../../convex/_generated/api";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { trackCaseStarted } from "@/lib/analytics";
import { buildCaseHref, buildResolutionHref } from "@/lib/navigation";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { RichText } from "@/components/ui/rich-text";
import { EvidenceList } from "@/components/features/evidence/EvidenceList";
import { EvidenceViewer } from "@/components/features/evidence/EvidenceViewer";
import { ObjectivePanel } from "@/components/features/objectives/ObjectivePanel";

type ObjectiveSummary = {
  objectiveId: Id<"objectives">;
  slug: string;
  title: string;
  order: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isUnlocked: boolean;
};

function statusTone(status: "not_started" | "in_progress" | "solved") {
  if (status === "solved") {
    return "success" as const;
  }

  if (status === "in_progress") {
    return "info" as const;
  }

  return "warning" as const;
}

function InvestigationSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-6">
        <div className="h-72 animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
        <div className="h-[32rem] animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
      </div>
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
        <div className="h-[34rem] animate-pulse rounded-lg border border-ashfall-border/80 bg-ashfall-surface/70" />
      </div>
    </div>
  );
}

export function CaseInvestigationScreen({
  caseSlug,
  initialObjectiveSlug,
}: {
  caseSlug: string;
  initialObjectiveSlug?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedObjectiveSlug =
    searchParams.get("objective") ?? initialObjectiveSlug ?? undefined;
  const [selectedEvidenceSlug, setSelectedEvidenceSlug] = useState<string | null>(
    null,
  );
  const [isStartingCase, setIsStartingCase] = useState(false);

  const caseData = useQuery(api.cases.getBySlug, { caseSlug });
  const objectiveData = useQuery(
    api.objectives.getCurrent,
    caseData
      ? {
          caseId: caseData.caseId,
          objectiveSlug: selectedObjectiveSlug,
        }
      : "skip",
  );
  const evidenceItems = useQuery(
    api.evidence.listForCase,
    caseData && objectiveData
      ? {
          caseId: caseData.caseId,
          objectiveId: objectiveData.objectiveId,
        }
      : "skip",
  );
  const startCase = useMutation(api.cases.start);

  useEffect(() => {
    if (!evidenceItems || evidenceItems.length === 0) {
      setSelectedEvidenceSlug(null);
      return;
    }

    if (
      selectedEvidenceSlug &&
      evidenceItems.some((item) => item.slug === selectedEvidenceSlug)
    ) {
      return;
    }

    const highlightedItem = evidenceItems.find((item) => item.isHighlighted);
    setSelectedEvidenceSlug((highlightedItem ?? evidenceItems[0]).slug);
  }, [evidenceItems, selectedEvidenceSlug]);

  async function handleStartCase() {
    if (!caseData || caseData.status !== "not_started") {
      return;
    }

    setIsStartingCase(true);

    try {
      const result = await startCase({ caseSlug });
      trackCaseStarted({
        caseSlug,
        difficulty: caseData.difficulty,
      });
      router.replace(
        buildCaseHref(caseSlug, {
          objectiveSlug: result.currentObjectiveSlug,
        }),
      );
    } finally {
      setIsStartingCase(false);
    }
  }

  function handleSelectObjective(objectiveSlug: string) {
    router.replace(buildCaseHref(caseSlug, { objectiveSlug }), { scroll: false });
  }

  function handleProgression(nextObjectiveSlug?: string, caseSolved?: boolean) {
    if (caseSolved) {
      router.push(buildResolutionHref(caseSlug));
      return;
    }

    if (nextObjectiveSlug) {
      router.replace(
        buildCaseHref(caseSlug, { objectiveSlug: nextObjectiveSlug }),
        { scroll: false },
      );
    }
  }

  if (
    caseData === undefined ||
    objectiveData === undefined ||
    evidenceItems === undefined
  ) {
    return <InvestigationSkeleton />;
  }

  if (!caseData || !objectiveData) {
    return (
      <EmptyState
        description="The requested case file is unavailable or unpublished."
        eyebrow="Case file"
        title="Unable to open this investigation"
      />
    );
  }

  const selectedEvidence =
    (() => {
      const evidence =
        evidenceItems.find((item) => item.slug === selectedEvidenceSlug) ?? null;

      if (!evidence) {
        return null;
      }

      return {
        ...evidence,
        fileUrl: evidence.fileUrl ?? undefined,
      };
    })();

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-6">
        <Card
          eyebrow="Case briefing"
          title={caseData.title}
          footer={
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone={statusTone(caseData.status)}>
                {caseData.status.replace("_", " ")}
              </StatusBadge>
              <StatusBadge tone="neutral">{caseData.difficulty}</StatusBadge>
            </div>
          }
        >
          {caseData.stateIssue ? (
            <div className="mb-5 rounded-2xl border border-ashfall-error/40 bg-ashfall-error/10 px-4 py-3 text-sm text-ashfall-text">
              {caseData.stateIssue}
            </div>
          ) : null}
          <RichText className="max-w-3xl" content={caseData.synopsis} />
        </Card>
        <ObjectivePanel
          caseId={caseData.caseId}
          caseSlug={caseSlug}
          caseStatus={caseData.status}
          isStartingCase={isStartingCase}
          objective={objectiveData}
          objectives={caseData.objectives as ObjectiveSummary[]}
          stateIssue={caseData.stateIssue}
          onProgressed={handleProgression}
          onSelectObjective={handleSelectObjective}
          onStartCase={() => void handleStartCase()}
        />
      </div>
      <div className="space-y-6">
        <EvidenceList
          evidenceItems={evidenceItems}
          onSelectEvidence={setSelectedEvidenceSlug}
          selectedEvidenceSlug={selectedEvidenceSlug}
        />
        <EvidenceViewer evidence={selectedEvidence} />
      </div>
    </div>
  );
}
