"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@convex/_generated/api";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { MarkdownBlock } from "@/components/ui/MarkdownBlock";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ResolutionPage() {
  const params = useParams<{ caseSlug: string }>();
  const resolution = useQuery(api.cases.getResolutionBySlug, {
    caseSlug: params.caseSlug,
  });

  if (resolution === undefined) {
    return (
      <Card className="space-y-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-72 w-full" />
      </Card>
    );
  }

  if (!resolution) {
    return (
      <EmptyState
        eyebrow="Resolution"
        title="Resolution unavailable"
        body="The requested case file could not be loaded."
      />
    );
  }

  if (resolution.status !== "solved") {
    return (
      <EmptyState
        eyebrow="Resolution"
        title="Finish the case first"
        body="The debrief stays locked until every objective is cleared. Return to the case page and complete the active objective chain."
        action={
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-brass/30 bg-brass px-5 py-2.5 text-sm font-semibold text-veil transition hover:border-brass hover:bg-[#e2bc72]"
            href={`/case/${resolution.slug}`}
          >
            Return to case
          </Link>
        }
      />
    );
  }

  return (
    <section className="space-y-6">
      <Card className="space-y-5">
        <div className="text-xs uppercase tracking-[0.24em] text-brass">Resolution</div>
        <h1 className="font-display text-4xl text-ink">{resolution.title}</h1>
        <p className="text-sm leading-7 text-mist/80">
          {resolution.completedObjectives} of {resolution.totalObjectives} objectives cleared.
          Solved state is now persisted on the dashboard.
        </p>
      </Card>
      <Card className="space-y-4">
        {resolution.directorUpdateMarkdown ? (
          <MarkdownBlock markdown={resolution.directorUpdateMarkdown} />
        ) : (
          <p className="text-sm text-mist/80">
            The closing narrative is missing, but the case solved state is stored.
          </p>
        )}
      </Card>
      <Link
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-brass/30 bg-brass px-5 py-2.5 text-sm font-semibold text-veil transition hover:border-brass hover:bg-[#e2bc72]"
        href="/dashboard"
      >
        Return to dashboard
      </Link>
    </section>
  );
}
