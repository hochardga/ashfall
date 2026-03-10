import { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatRelativeObjective } from "@/lib/utils";

export function ObjectivePanel({
  action,
  order,
  prompt,
  status,
  title,
  totalObjectives,
}: {
  action?: ReactNode;
  order: number;
  prompt: string;
  status: "active" | "fallback";
  title: string;
  totalObjectives: number;
}) {
  return (
    <Card className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-[0.24em] text-brass">
            {formatRelativeObjective(order, totalObjectives)}
          </div>
          <h2 className="font-display text-3xl text-ink">{title}</h2>
        </div>
        <Badge tone={status === "active" ? "progress" : "neutral"}>
          {status === "active" ? "Active objective" : "Fallback"}
        </Badge>
      </div>
      <p className="text-base leading-8 text-mist/85">{prompt}</p>
      {action}
    </Card>
  );
}
