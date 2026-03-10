"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { trackOnboardingCompleted } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

function getOnboardingErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("Alias is already taken.")) {
    return "Alias is already taken.";
  }

  if (message.includes("Display name is required.")) {
    return "Display name is required.";
  }

  if (message.includes("Alias must be at least 3 characters.")) {
    return "Alias must be at least 3 characters.";
  }

  if (message.includes("UNAUTHORIZED")) {
    return "Your session expired. Sign in again.";
  }

  return "Unable to save profile.";
}

export function InvestigatorProfileForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const [displayName, setDisplayName] = useState("");
  const [investigatorAlias, setInvestigatorAlias] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await completeOnboarding({
        displayName,
        investigatorAlias,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      trackOnboardingCompleted({
        nextPath,
        investigatorAlias: investigatorAlias.trim().toLowerCase(),
      });
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(getOnboardingErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-black/35 p-8 shadow-2xl shadow-black/35 backdrop-blur"
      onSubmit={handleSubmit}
    >
      <p className="text-xs uppercase tracking-[0.32em] text-ashfall-secondary">
        Investigator Intake
      </p>
      <h1 className="mt-4 text-4xl text-ashfall-text">
        Build the profile that enters the archive
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ashfall-text-muted">
        The first session needs to reach a meaningful unlock fast. Give the
        director the name they will use on record and the alias that will sit on
        every recovered file.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <label className="block text-sm text-ashfall-text">
          Display name
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-ashfall-secondary"
            onChange={(event) => setDisplayName(event.target.value)}
            required
            value={displayName}
          />
        </label>
        <label className="block text-sm text-ashfall-text">
          Alias
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-ashfall-secondary"
            onChange={(event) => setInvestigatorAlias(event.target.value)}
            pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*"
            required
            title="Use letters, numbers, and single hyphens between words."
            value={investigatorAlias}
          />
        </label>
      </div>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm leading-6 text-ashfall-text-muted">
        Your alias becomes the visible call sign on the dashboard, case briefings,
        and director updates. Keep it readable; the case flow depends on fast
        recognition.
      </div>
      {error ? (
        <p className="mt-4 rounded-2xl border border-ashfall-error/40 bg-ashfall-error/10 px-4 py-3 text-sm text-ashfall-text">
          {error}
        </p>
      ) : null}
      <Button
        className="mt-8"
        disabled={isSubmitting}
        size="lg"
        type="submit"
      >
        {isSubmitting ? "Saving profile..." : "Enter dashboard"}
      </Button>
    </form>
  );
}
