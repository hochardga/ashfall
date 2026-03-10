import Image from "next/image";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

function statusTone(status: "not_started" | "in_progress" | "solved") {
  if (status === "solved") {
    return "success" as const;
  }

  if (status === "in_progress") {
    return "info" as const;
  }

  return "warning" as const;
}

function statusLabel(status: "not_started" | "in_progress" | "solved") {
  if (status === "solved") {
    return "Solved";
  }

  if (status === "in_progress") {
    return "In progress";
  }

  return "Not started";
}

export function CaseCard({
  actionLabel,
  completedObjectives,
  coverImageUrl,
  currentObjectiveTitle,
  difficulty,
  isPending,
  onAction,
  synopsis,
  status,
  title,
  totalObjectives,
}: {
  actionLabel: string;
  completedObjectives: number;
  coverImageUrl?: string;
  currentObjectiveTitle?: string;
  difficulty: "standard" | "advanced";
  isPending?: boolean;
  onAction: () => void;
  synopsis: string;
  status: "not_started" | "in_progress" | "solved";
  title: string;
  totalObjectives: number;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ashfall-border/80 bg-ashfall-surface/85 shadow-card">
      <div className="relative min-h-48 border-b border-ashfall-border/70 bg-gradient-to-br from-ashfall-surface-alt via-[#1d2028] to-black p-6">
        {coverImageUrl ? (
          <Image
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
            fill
            priority={false}
            sizes="(min-width: 1280px) 28vw, (min-width: 1024px) 40vw, 100vw"
            src={coverImageUrl}
            unoptimized
          />
        ) : null}
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone={statusTone(status)}>{statusLabel(status)}</StatusBadge>
            <StatusBadge tone="neutral">{difficulty}</StatusBadge>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-ashfall-secondary">
              Case file
            </p>
            <h2 className="mt-3 text-3xl text-ashfall-text">{title}</h2>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="line-clamp-5 text-sm leading-7 text-ashfall-text-muted">
          {synopsis}
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary/80">
            Progress
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-4">
            <p className="text-3xl text-ashfall-text">
              {completedObjectives}/{totalObjectives}
            </p>
            <p className="text-sm text-ashfall-text-muted">
              objectives closed
            </p>
          </div>
          <p
            className={cn(
              "mt-3 text-sm text-ashfall-text-muted",
              !currentObjectiveTitle && "min-h-5",
            )}
          >
            {status === "in_progress" && currentObjectiveTitle
              ? `Current lead: ${currentObjectiveTitle}`
              : status === "solved"
                ? "Debrief is ready to review."
                : "Start here to reach the first director update fast."}
          </p>
        </div>
        <div className="mt-6">
          <Button
            className="w-full justify-center"
            disabled={isPending}
            onClick={onAction}
            size="lg"
          >
            {isPending ? "Opening file..." : actionLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}
