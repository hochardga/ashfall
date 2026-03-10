"use client";

import { useMutation, useQuery } from "convex/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { EvidenceList } from "@/components/features/evidence/EvidenceList";
import { EvidenceViewer } from "@/components/features/evidence/EvidenceViewer";
import { ObjectivePanel } from "@/components/features/objectives/ObjectivePanel";
import { SubmissionForm } from "@/components/features/objectives/SubmissionForm";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { MarkdownBlock } from "@/components/ui/MarkdownBlock";
import { Skeleton } from "@/components/ui/Skeleton";
import { buildCaseObjectiveHref, readObjectiveSlug } from "@/lib/navigation";

export default function CasePage() {
  const params = useParams<{ caseSlug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const caseSlug = params.caseSlug;
  const requestedObjectiveSlug = readObjectiveSlug(searchParams);
  const caseRecord = useQuery(api.cases.getBySlug, { caseSlug });
  const currentObjective = useQuery(
    api.objectives.getCurrent,
    caseRecord ? { caseId: caseRecord.caseId } : "skip",
  );
  const requestedObjective = useQuery(
    api.objectives.getBySlug,
    caseRecord && requestedObjectiveSlug
      ? { caseId: caseRecord.caseId, objectiveSlug: requestedObjectiveSlug }
      : "skip",
  );
  const startCase = useMutation(api.cases.start);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<Id<"evidenceItems">>();
  const activeObjective =
    requestedObjectiveSlug && requestedObjective?.isUnlocked ? requestedObjective : currentObjective;
  const evidenceItems = useQuery(
    api.evidence.listForCase,
    caseRecord && activeObjective
      ? { caseId: caseRecord.caseId, objectiveId: activeObjective.objectiveId }
      : caseRecord
        ? { caseId: caseRecord.caseId, objectiveId: undefined }
        : "skip",
  );

  useEffect(() => {
    if (caseRecord?.status === "in_progress" && caseRecord.currentObjectiveSlug && !requestedObjectiveSlug) {
      router.replace(buildCaseObjectiveHref(caseSlug, caseRecord.currentObjectiveSlug));
    }
  }, [caseRecord, caseSlug, requestedObjectiveSlug, router]);

  const prioritizedEvidence =
    !evidenceItems || !activeObjective
      ? evidenceItems
      : [...evidenceItems].sort((left, right) => {
          if (
            left.objectiveId === activeObjective.objectiveId &&
            right.objectiveId !== activeObjective.objectiveId
          ) {
            return -1;
          }
          if (
            right.objectiveId === activeObjective.objectiveId &&
            left.objectiveId !== activeObjective.objectiveId
          ) {
            return 1;
          }
          return 0;
        });
  const activeEvidenceId =
    selectedEvidenceId && prioritizedEvidence?.some((item) => item.id === selectedEvidenceId)
      ? selectedEvidenceId
      : prioritizedEvidence?.[0]?.id;
  const selectedEvidence = prioritizedEvidence?.find((item) => item.id === activeEvidenceId);

  async function handleStart() {
    const result = await startCase({ caseSlug });
    router.replace(buildCaseObjectiveHref(caseSlug, result.currentObjectiveSlug));
  }

  if (caseRecord === undefined || currentObjective === undefined) {
    return (
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Skeleton className="h-[420px] w-full rounded-[28px]" />
        <Skeleton className="h-[420px] w-full rounded-[28px]" />
      </section>
    );
  }

  if (!caseRecord) {
    return (
      <EmptyState
        eyebrow="Case file"
        title="Case not found"
        body="The requested investigation is unavailable or unpublished."
      />
    );
  }

  if (caseRecord.status === "not_started") {
    return (
      <section className="space-y-6">
        <Card className="space-y-5">
          <div className="text-xs uppercase tracking-[0.24em] text-brass">Briefing</div>
          <h1 className="font-display text-4xl text-ink">{caseRecord.title}</h1>
          <MarkdownBlock markdown={caseRecord.synopsis} />
        </Card>
        <EmptyState
          eyebrow="Objective"
          title="Investigation not started"
          body="Start the case to unlock the first objective, evidence board, and director update chain."
          action={<Button onClick={handleStart}>Begin investigation</Button>}
        />
      </section>
    );
  }

  if (caseRecord.status === "solved" && !currentObjective) {
    return (
      <EmptyState
        eyebrow="Case solved"
        title="This file is already closed"
        body="Your final submission has been recorded. Open the resolution page to review the closing narrative."
        action={
          <Button onClick={() => router.push(`/resolution/${caseSlug}`)}>
            Open resolution
          </Button>
        }
      />
    );
  }

  if (!activeObjective) {
    return (
      <EmptyState
        eyebrow="Objective panel"
        title="Current objective unavailable"
        body="The active objective could not be loaded. Refresh the dashboard or contact support if the case data changed under an active session."
      />
    );
  }

  return (
    <section className="space-y-6">
      {requestedObjectiveSlug && requestedObjective && !requestedObjective.isUnlocked ? (
        <Card className="border-warning/30 bg-warning/10 text-warning">
          The requested objective is not unlocked for this investigator yet. Showing the
          current live objective instead.
        </Card>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <div className="text-xs uppercase tracking-[0.24em] text-brass">Briefing</div>
            <h1 className="font-display text-4xl text-ink">{caseRecord.title}</h1>
            <MarkdownBlock markdown={caseRecord.synopsis} />
          </Card>
          <ObjectivePanel
            action={
              <SubmissionForm
                caseId={caseRecord.caseId}
                caseSlug={caseSlug}
                objectiveId={activeObjective.objectiveId}
              />
            }
            order={activeObjective.order}
            prompt={activeObjective.prompt}
            status="active"
            title={activeObjective.title}
            totalObjectives={activeObjective.totalObjectives}
          />
        </div>
        <div className="space-y-6">
          {prioritizedEvidence && prioritizedEvidence.length > 0 ? (
            <EvidenceList
              items={prioritizedEvidence}
              onSelect={setSelectedEvidenceId}
              selectedEvidenceId={activeEvidenceId}
            />
          ) : evidenceItems === undefined ? (
            <Skeleton className="h-72 w-full rounded-[28px]" />
          ) : (
            <EmptyState
              eyebrow="Evidence"
              title="No unlocked evidence yet"
              body="This objective has no live evidence surfaces. The page stays stable while the case data catches up."
            />
          )}
          <EvidenceViewer
            key={selectedEvidence?.id ?? "empty-evidence"}
            isLoading={evidenceItems === undefined}
            item={selectedEvidence}
          />
        </div>
      </div>
    </section>
  );
}
