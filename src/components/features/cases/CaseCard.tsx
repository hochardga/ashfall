import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildCaseObjectiveHref } from "@/lib/navigation";

type CaseStatus = "not_started" | "in_progress" | "solved";

const statusTone: Record<CaseStatus, "neutral" | "progress" | "success"> = {
  not_started: "neutral",
  in_progress: "progress",
  solved: "success",
};

const statusLabel: Record<CaseStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  solved: "Solved",
};

export function CaseCard(props: {
  completedObjectives: number;
  coverImageUrl?: string;
  currentObjectiveSlug?: string;
  difficulty: "standard" | "advanced";
  isStarting?: boolean;
  onStart: () => Promise<void> | void;
  slug: string;
  status: CaseStatus;
  synopsis: string;
  title: string;
  totalObjectives: number;
}) {
  const summary = props.synopsis
    .replace(/^#+\s?/gm, "")
    .split("\n")
    .find((line) => line.trim().length > 30);

  const actionHref =
    props.status === "solved"
      ? `/resolution/${props.slug}`
      : buildCaseObjectiveHref(props.slug, props.currentObjectiveSlug);

  return (
    <Card className="flex h-full flex-col gap-5 overflow-hidden p-0">
      <div
        className="min-h-40 border-b border-border bg-case-grid px-6 py-5"
        style={
          props.coverImageUrl
            ? {
                backgroundImage: `linear-gradient(180deg, rgba(10,10,10,0.1), rgba(10,10,10,0.72)), url(${props.coverImageUrl})`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              }
            : undefined
        }
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-brass">
              {props.difficulty}
            </div>
            <h2 className="mt-2 font-display text-3xl text-ink">{props.title}</h2>
          </div>
          <Badge tone={statusTone[props.status]}>{statusLabel[props.status]}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-5 px-6 pb-6">
        <p className="text-sm leading-7 text-mist/80">
          {summary ?? "This case is live and ready for investigation."}
        </p>
        <div className="rounded-[22px] border border-border bg-black/20 px-4 py-3 text-sm text-mist/80">
          {props.completedObjectives} / {props.totalObjectives} objectives cleared
        </div>
        <div className="mt-auto flex items-center gap-3">
          {props.status === "not_started" ? (
            <Button disabled={props.isStarting} onClick={props.onStart}>
              {props.isStarting ? "Opening..." : "Start case"}
            </Button>
          ) : (
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-brass/30 bg-brass px-5 py-2.5 text-sm font-semibold text-veil transition hover:border-brass hover:bg-[#e2bc72]"
              href={actionHref}
            >
              {props.status === "solved" ? "Review resolution" : "Resume investigation"}
            </Link>
          )}
          {props.status === "in_progress" && props.currentObjectiveSlug ? (
            <div className="text-sm text-mist/70">Deep-links to your active objective.</div>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
