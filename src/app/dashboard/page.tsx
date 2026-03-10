"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import { CaseCard } from "@/components/features/cases/CaseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { buildCaseObjectiveHref } from "@/lib/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const profile = useQuery(api.users.me);
  const cases = useQuery(api.cases.listForUser);
  const startCase = useMutation(api.cases.start);
  const [startingSlug, setStartingSlug] = useState<string | null>(null);

  useEffect(() => {
    if (profile === null) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  async function handleStart(caseSlug: string) {
    setStartingSlug(caseSlug);
    try {
      const result = await startCase({ caseSlug });
      router.push(buildCaseObjectiveHref(caseSlug, result.currentObjectiveSlug));
    } finally {
      setStartingSlug(null);
    }
  }

  if (cases === undefined || profile === undefined) {
    return (
      <section className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-80" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[420px] w-full rounded-[28px]" />
          <Skeleton className="h-[420px] w-full rounded-[28px]" />
        </div>
      </section>
    );
  }

  if (!cases.length) {
    return (
      <EmptyState
        eyebrow="Dashboard"
        title="No published cases yet"
        body="Once the launch investigations are seeded, this library will show their status, progress, and resume links here."
      />
    );
  }

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <div className="text-xs uppercase tracking-[0.28em] text-brass">Dashboard</div>
        <h1 className="font-display text-4xl text-ink">
          {profile ? `${profile.displayName}, your case board is live.` : "Your case board is live."}
        </h1>
        <p className="max-w-3xl text-sm leading-7 text-mist/80">
          Published investigations are listed in launch order. Start a new file or
          resume directly into the active objective in one click.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {cases.map((caseRecord) => (
          <CaseCard
            key={caseRecord.caseId}
            completedObjectives={caseRecord.completedObjectives}
            coverImageUrl={caseRecord.coverImageUrl}
            currentObjectiveSlug={caseRecord.currentObjectiveSlug}
            difficulty={caseRecord.difficulty}
            isStarting={startingSlug === caseRecord.slug}
            onStart={() => handleStart(caseRecord.slug)}
            slug={caseRecord.slug}
            status={caseRecord.status}
            synopsis={caseRecord.synopsis}
            title={caseRecord.title}
            totalObjectives={caseRecord.totalObjectives}
          />
        ))}
      </div>
    </section>
  );
}
