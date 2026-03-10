"use client";

import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import { analyticsEvents, trackEvent } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/convex-errors";
import { buildCaseObjectiveHref } from "@/lib/navigation";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import { DirectorUpdateModal } from "./DirectorUpdateModal";

export function SubmissionForm({
  caseId,
  caseSlug,
  objectiveId,
}: {
  caseId: Id<"cases">;
  caseSlug: string;
  objectiveId: Id<"objectives">;
}) {
  const submitObjective = useMutation(api.objectives.submit);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unlockState, setUnlockState] = useState<{
    caseSolved: boolean;
    ctaHref: string;
    ctaLabel: string;
    markdown: string;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFeedback(null);

    try {
      trackEvent(analyticsEvents.objectiveSubmitted, {
        caseId,
        objectiveId,
      });
      const result = await submitObjective({
        answer,
        caseId,
        objectiveId,
      });

      if (!result.isCorrect) {
        setFeedback(result.feedback);
        return;
      }

      trackEvent(analyticsEvents.objectiveUnlocked, {
        caseId,
        objectiveId,
        nextObjectiveId: result.nextObjectiveId,
      });

      if (result.caseSolved) {
        trackEvent(analyticsEvents.caseSolved, {
          caseId,
          objectiveId,
        });
      }

      setAnswer("");
      setUnlockState({
        caseSolved: result.caseSolved,
        ctaHref: result.caseSolved
          ? `/resolution/${caseSlug}`
          : buildCaseObjectiveHref(caseSlug, result.nextObjectiveSlug),
        ctaLabel: result.caseSolved ? "Open the final resolution" : "Continue to next objective",
        markdown:
          result.directorUpdateMarkdown ??
          "The desk advanced, but the narrative update did not arrive. Refresh the case board.",
      });
    } catch (submissionError) {
      setError(
        getErrorMessage(
          submissionError,
          "The conclusion could not be processed. Try again in a moment.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <TextAreaField
          error={error ?? undefined}
          hint="Wrong answers keep your context intact. Focus on the strongest overlap between evidence fragments."
          label="Submit your conclusion"
          onChange={(event) => setAnswer(event.target.value)}
          placeholder="State the most defensible conclusion in a short sentence."
          value={answer}
        />
        {feedback ? (
          <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
            {feedback}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={isSubmitting || !answer.trim()} type="submit">
            {isSubmitting ? "Submitting..." : "Submit objective"}
          </Button>
          <div className="text-sm text-mist/70">
            The first valid submission advances the file and unlocks the next reveal.
          </div>
        </div>
      </form>
      <DirectorUpdateModal
        caseSolved={unlockState?.caseSolved ?? false}
        ctaHref={unlockState?.ctaHref ?? "#"}
        ctaLabel={unlockState?.ctaLabel ?? "Continue"}
        isOpen={unlockState !== null}
        markdown={unlockState?.markdown ?? ""}
        onClose={() => setUnlockState(null)}
      />
    </>
  );
}
