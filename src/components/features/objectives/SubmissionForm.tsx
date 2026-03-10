"use client";

import { useMutation } from "convex/react";
import type { Id } from "../../../../convex/_generated/dataModel";
import { api } from "../../../../convex/_generated/api";
import { FormEvent, useState } from "react";
import {
  trackCaseSolved,
  trackObjectiveSubmitted,
  trackObjectiveUnlocked,
} from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { DirectorUpdateModal } from "@/components/features/objectives/DirectorUpdateModal";

export type SubmissionProgression = {
  nextObjectiveSlug?: string;
  caseSolved: boolean;
};

type SubmissionResult = SubmissionProgression & {
  directorUpdateMarkdown?: string;
};

export function SubmissionForm({
  caseId,
  caseSlug,
  objectiveId,
  objectiveSlug,
  objectiveTitle,
  onProgressed,
}: {
  caseId: Id<"cases">;
  caseSlug: string;
  objectiveId: Id<"objectives">;
  objectiveSlug: string;
  objectiveTitle: string;
  onProgressed: (progression: SubmissionProgression) => void;
}) {
  const submitObjective = useMutation(api.submissions.submitObjective);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    trackObjectiveSubmitted({
      caseSlug,
      objectiveSlug,
      objectiveTitle,
    });

    try {
      const submission = await submitObjective({
        caseId,
        objectiveId,
        answer,
      });

      if (!submission.isCorrect) {
        setFeedback(submission.feedback ?? "The conclusion did not hold.");
        return;
      }

      trackObjectiveUnlocked({
        caseSlug,
        objectiveSlug,
      });

      if (submission.caseSolved) {
        trackCaseSolved({
          caseSlug,
        });
      }

      setAnswer("");
      setResult({
        caseSolved: submission.caseSolved,
        nextObjectiveSlug: submission.nextObjectiveSlug,
        directorUpdateMarkdown: submission.directorUpdateMarkdown,
      });
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Unable to submit your conclusion right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm text-ashfall-text">
          Submit your conclusion
          <textarea
            className="mt-2 min-h-32 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-4 text-base text-white outline-none transition focus:border-ashfall-secondary"
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="State the detail that closes this objective."
            required
            value={answer}
          />
        </label>
        {feedback ? (
          <p className="rounded-2xl border border-ashfall-warning/35 bg-ashfall-warning/10 px-4 py-3 text-sm text-ashfall-text">
            {feedback}
          </p>
        ) : null}
        <Button disabled={isSubmitting} size="lg" type="submit">
          {isSubmitting ? "Submitting..." : "Send to director"}
        </Button>
      </form>
      <DirectorUpdateModal
        caseSolved={result?.caseSolved ?? false}
        isOpen={result !== null}
        markdown={result?.directorUpdateMarkdown}
        onContinue={() => {
          if (!result) {
            return;
          }

          onProgressed({
            caseSolved: result.caseSolved,
            nextObjectiveSlug: result.nextObjectiveSlug,
          });
          setResult(null);
        }}
      />
    </>
  );
}
