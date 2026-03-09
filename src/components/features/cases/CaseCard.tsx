import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

type CaseCardProps = {
  accessCopy: string;
  actionHref: string;
  actionLabel: string;
  caseTypeCopy: string;
  currentObjectiveTitle: string | null;
  isLocked: boolean;
  status: "in_progress" | "not_started" | "ready_for_resolution" | "solved";
  synopsis: string;
  title: string;
};

function getTone(status: CaseCardProps["status"]) {
  switch (status) {
    case "solved":
      return "success";
    case "ready_for_resolution":
      return "info";
    case "in_progress":
      return "warning";
    default:
      return "neutral";
  }
}

export function CaseCard({
  accessCopy,
  actionHref,
  actionLabel,
  caseTypeCopy,
  currentObjectiveTitle,
  isLocked,
  status,
  synopsis,
  title,
}: CaseCardProps) {
  return (
    <Card
      footer={
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.22em] text-ashfall-text-muted">
            {currentObjectiveTitle ? `Current objective: ${currentObjectiveTitle}` : caseTypeCopy}
          </p>
          <Link
            className={cn(
              "rounded-lg px-4 py-2 text-sm uppercase tracking-[0.18em] transition duration-base",
              isLocked
                ? "bg-ashfall-secondary/15 text-ashfall-secondary hover:bg-ashfall-secondary/25"
                : "bg-ashfall-primary text-ashfall-text hover:bg-ashfall-primary-hover",
            )}
            href={actionHref}
          >
            {actionLabel}
          </Link>
        </div>
      }
      title={title}
    >
      <div className="flex flex-wrap gap-3">
        <StatusBadge tone={getTone(status)}>{status.replace(/_/g, " ")}</StatusBadge>
        <StatusBadge tone={isLocked ? "warning" : "success"}>
          {isLocked ? "Locked after preview" : "Playable now"}
        </StatusBadge>
      </div>
      <p className="mt-5 text-sm text-ashfall-text-muted">{synopsis}</p>
      <p className="mt-4 text-sm text-ashfall-secondary">{accessCopy}</p>
    </Card>
  );
}
