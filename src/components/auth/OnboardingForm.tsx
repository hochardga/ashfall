"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "../../../convex/_generated/api";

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

export function OnboardingForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const [displayName, setDisplayName] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await completeOnboarding({ displayName, alias });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(getOnboardingErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur" onSubmit={handleSubmit}>
      <p className="text-xs uppercase tracking-[0.3em] text-[#b89a62]">Onboarding</p>
      <h1 className="mt-4 text-3xl font-semibold text-[#f4f1eb]">Build your investigator profile</h1>
      <p className="mt-3 text-sm leading-6 text-white/65">
        Phase 0 keeps onboarding lean: a public-facing name and alias are enough to unlock the app shell.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="block text-sm text-white/80">
          Display name
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-[#b89a62]"
            onChange={(event) => setDisplayName(event.target.value)}
            required
            value={displayName}
          />
        </label>
        <label className="block text-sm text-white/80">
          Alias
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-[#b89a62]"
            onChange={(event) => setAlias(event.target.value)}
            pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*"
            required
            title="Use letters, numbers, and single hyphens between words."
            value={alias}
          />
        </label>
      </div>
      {error ? (
        <p className="mt-4 rounded-2xl border border-[#b54545]/50 bg-[#b54545]/15 px-4 py-3 text-sm text-[#f4f1eb]">
          {error}
        </p>
      ) : null}
      <button
        className="mt-6 rounded-2xl bg-[#7b1e28] px-5 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#651821] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Saving profile..." : "Enter dashboard"}
      </button>
    </form>
  );
}
