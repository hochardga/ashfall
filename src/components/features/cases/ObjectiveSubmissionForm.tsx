"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";

export function ObjectiveSubmissionForm({
  caseSlug,
}: {
  caseSlug: string;
}) {
  const router = useRouter();
  const submitObjective = useMutation(api.cases.submitObjective);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{
    directorUpdate?: string;
    message: string;
    tone: "error" | "info" | "success";
  } | null>(null);
  const [isPending, setIsPending] = useState(false);

  function handleSubmit(formData: FormData) {
    const nextAnswer = String(formData.get("answer") ?? "").trim();

    if (!nextAnswer) {
      setFeedback({
        message: "Enter a working theory before submitting.",
        tone: "error",
      });
      return;
    }

    setIsPending(true);

    void submitObjective({
      answer: nextAnswer,
      caseSlug,
    })
      .then((result) => {
        setFeedback({
          directorUpdate: result.ok ? result.directorUpdate ?? undefined : undefined,
          message: result.message,
          tone: result.ok
            ? "success"
            : result.code === "PAYMENT_REQUIRED"
              ? "info"
              : "error",
        });

        if (result.ok) {
          setAnswer("");
          window.setTimeout(() => {
            startTransition(() => {
              router.refresh();
            });
          }, 300);
        }
      })
      .catch((error) => {
        setFeedback({
          message:
            error instanceof Error
              ? error.message
              : "Submission failed. Retry in a moment.",
          tone: "error",
        });
      })
      .finally(() => {
        setIsPending(false);
      });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <textarea
        className="min-h-28 w-full rounded-lg border border-ashfall-border/80 bg-black/20 px-4 py-3 text-sm text-ashfall-text outline-none transition duration-base placeholder:text-ashfall-text-muted focus:border-ashfall-secondary/55"
        name="answer"
        onChange={(event) => setAnswer(event.target.value)}
        placeholder="State the strongest answer supported by the currently unlocked evidence."
        value={answer}
      />
      <Button disabled={isPending} size="lg" type="submit">
        {isPending ? "Submitting..." : "Submit objective"}
      </Button>
      {feedback ? (
        <div
          className={
            feedback.tone === "success"
              ? "rounded-lg border border-ashfall-success/30 bg-ashfall-success/10 p-4 text-sm text-ashfall-success"
              : feedback.tone === "info"
                ? "rounded-lg border border-ashfall-info/30 bg-ashfall-info/10 p-4 text-sm text-ashfall-info"
                : "rounded-lg border border-ashfall-error/30 bg-ashfall-error/10 p-4 text-sm text-ashfall-error"
          }
        >
          <p>{feedback.message}</p>
          {feedback.directorUpdate ? (
            <p className="mt-2 text-ashfall-text-muted">{feedback.directorUpdate}</p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
