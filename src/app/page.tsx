"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const profile = useQuery(api.users.me);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || profile === undefined) {
      return;
    }

    router.replace(profile ? "/dashboard" : "/onboarding");
  }, [isAuthenticated, profile, router]);

  async function handleSignIn() {
    setIsSigningIn(true);
    try {
      await signIn("anonymous", { redirectTo: "/onboarding" });
      router.push("/onboarding");
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="overflow-hidden border-brass/15 bg-case-grid px-8 py-10 sm:px-10 sm:py-12">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="text-xs uppercase tracking-[0.34em] text-brass">Field Brief</div>
            <h1 className="max-w-3xl font-display text-4xl leading-tight text-ink sm:text-5xl">
              Trace the quiet clue that breaks the whole case open.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-mist/80">
              Ashfall is an investigative collective built around evidence you can scan,
              cross-reference, and weaponize. Your first director reveal should land in
              the first session, not after an hour of setup.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <SignalCard value="2" label="Launch cases" />
            <SignalCard value="20-30m" label="Path to the first reveal" />
            <SignalCard value="3" label="Evidence formats" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={isLoading || isSigningIn} onClick={handleSignIn}>
              {isSigningIn ? "Opening your desk..." : "Enter the collective"}
            </Button>
            <div className="text-sm text-mist/70">
              {isLoading
                ? "Syncing your field credentials..."
                : "Anonymous sign-in keeps the onboarding flow tight for first-session testing."}
            </div>
          </div>
        </div>
      </Card>
      <Card className="flex flex-col justify-between gap-8">
        <div className="space-y-4">
          <div className="text-xs uppercase tracking-[0.24em] text-brass">
            The target moment
          </div>
          <p className="text-lg leading-8 text-ink">
            A user connects two subtle clues from separate evidence artifacts, submits
            the objective, and gets a director update that changes the working theory.
          </p>
          <p className="text-sm leading-7 text-mist/75">
            This MVP is tuned to keep evidence scannable, prompts specific without
            becoming leading, and unlock feedback narratively meaningful.
          </p>
        </div>
        <div className="rounded-[24px] border border-border bg-black/20 p-5">
          <div className="text-sm uppercase tracking-[0.22em] text-brass">
            Session path
          </div>
          <ol className="mt-4 space-y-3 text-sm leading-7 text-mist/80">
            <li>1. Sign in and claim your alias.</li>
            <li>2. Choose a case and absorb the briefing.</li>
            <li>3. Cross-check evidence, answer, and unlock the director update.</li>
          </ol>
        </div>
      </Card>
    </section>
  );
}

function SignalCard({ value, label }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-border bg-black/20 p-4">
      <div className="font-display text-3xl text-ink">{value}</div>
      <div className="mt-2 text-sm text-mist/75">{label}</div>
    </div>
  );
}
