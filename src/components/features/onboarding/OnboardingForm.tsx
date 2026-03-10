"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { startTransition, useDeferredValue, useState } from "react";
import { api } from "@convex/_generated/api";
import { analyticsEvents, trackEvent } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/convex-errors";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";

export function OnboardingForm({
  initialDisplayName,
  initialAlias,
}: {
  initialAlias?: string;
  initialDisplayName?: string;
}) {
  const router = useRouter();
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const [displayName, setDisplayName] = useState(initialDisplayName ?? "");
  const [investigatorAlias, setInvestigatorAlias] = useState(initialAlias ?? "");
  const [fieldError, setFieldError] = useState<{
    alias?: string;
    displayName?: string;
    global?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deferredAlias = useDeferredValue(investigatorAlias);
  const aliasStatus = useQuery(
    api.users.checkAliasAvailability,
    deferredAlias.trim()
      ? { investigatorAlias: deferredAlias }
      : "skip",
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError({});
    setIsSubmitting(true);

    try {
      const normalizedAlias = aliasStatus?.normalizedAlias ?? investigatorAlias.trim();
      await completeOnboarding({
        displayName,
        investigatorAlias: normalizedAlias,
      });
      trackEvent(analyticsEvents.onboardingCompleted, {
        investigatorAlias: normalizedAlias,
      });
      startTransition(() => router.replace("/dashboard"));
    } catch (error) {
      const message = getErrorMessage(error, "Unable to activate your desk right now.");
      setFieldError({
        alias: message.toLowerCase().includes("alias") ? message : undefined,
        displayName: message.toLowerCase().includes("display name") ? message : undefined,
        global:
          message.toLowerCase().includes("alias") ||
          message.toLowerCase().includes("display name")
            ? undefined
            : message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="max-w-2xl">
      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-[0.28em] text-brass">Onboarding</div>
          <h1 className="font-display text-3xl text-ink">Claim your investigator desk</h1>
          <p className="text-sm leading-7 text-mist/75">
            Short setup, then straight into the first case. Your alias appears on
            progress states and director updates.
          </p>
        </div>
        <div className="grid gap-5">
          <TextField
            autoComplete="name"
            error={fieldError.displayName}
            label="Display name"
            maxLength={60}
            name="displayName"
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Maya Flores"
            value={displayName}
          />
          <TextField
            autoComplete="nickname"
            error={fieldError.alias ?? (!aliasStatus?.isAvailable ? aliasStatus?.reason : undefined)}
            hint={
              aliasStatus?.normalizedAlias
                ? `Call sign preview: ${aliasStatus.normalizedAlias}`
                : "Letters and numbers only. Spaces convert to hyphens."
            }
            label="Investigator alias"
            maxLength={24}
            name="investigatorAlias"
            onChange={(event) => setInvestigatorAlias(event.target.value)}
            placeholder="field-sparrow"
            value={investigatorAlias}
          />
        </div>
        {fieldError.global ? (
          <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
            {fieldError.global}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            disabled={
              isSubmitting ||
              !displayName.trim() ||
              !investigatorAlias.trim() ||
              aliasStatus?.isAvailable === false
            }
            type="submit"
          >
            {isSubmitting ? "Opening your desk..." : "Complete onboarding"}
          </Button>
          <div className="text-sm text-mist/70">
            You can revise the alias later, but the first one should feel intentional.
          </div>
        </div>
      </form>
    </Card>
  );
}
