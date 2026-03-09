"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";

export function ResolutionSubmissionForm({
  caseSlug,
}: {
  caseSlug: string;
}) {
  const router = useRouter();
  const solveCase = useMutation(api.cases.solveCase);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{
    message: string;
    tone: "error" | "success";
  } | null>(null);
  const [isPending, setIsPending] = useState(false);

  function handleSubmit(formData: FormData) {
    const nextAnswer = String(formData.get("answer") ?? "").trim();

    if (!nextAnswer) {
      setFeedback({
        message: "Submit a complete accusation before closing the case.",
        tone: "error",
      });
      return;
    }

    setIsPending(true);

    void solveCase({
      answer: nextAnswer,
      caseSlug,
    })
      .then((result) => {
        setFeedback({
          message: result.message,
          tone: result.ok ? "success" : "error",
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
              : "Resolution failed. Retry in a moment.",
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
        className="min-h-32 w-full rounded-lg border border-ashfall-border/80 bg-black/20 px-4 py-3 text-sm text-ashfall-text outline-none transition duration-base placeholder:text-ashfall-text-muted focus:border-ashfall-secondary/55"
        name="answer"
        onChange={(event) => setAnswer(event.target.value)}
        placeholder="Connect the actor to the scheme in one concise accusation."
        value={answer}
      />
      <Button disabled={isPending} size="lg" type="submit">
        {isPending ? "Closing case..." : "Submit final resolution"}
      </Button>
      {feedback ? (
        <p
          className={
            feedback.tone === "success"
              ? "rounded-lg border border-ashfall-success/30 bg-ashfall-success/10 p-4 text-sm text-ashfall-success"
              : "rounded-lg border border-ashfall-error/30 bg-ashfall-error/10 p-4 text-sm text-ashfall-error"
          }
        >
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
