"use client";

import type { Id } from "@convex/_generated/dataModel";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type EvidenceItem = {
  evidenceType: "document" | "transcript" | "photo";
  id: Id<"evidenceItems">;
  objectiveId?: Id<"objectives">;
  slug: string;
  title: string;
};

export function EvidenceList({
  items,
  onSelect,
  selectedEvidenceId,
}: {
  items: EvidenceItem[];
  onSelect: (itemId: Id<"evidenceItems">) => void;
  selectedEvidenceId?: Id<"evidenceItems">;
}) {
  return (
    <Card className="space-y-4">
      <div className="space-y-2">
        <div className="text-xs uppercase tracking-[0.24em] text-brass">Evidence</div>
        <h2 className="font-display text-2xl text-ink">Unlocked evidence board</h2>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <button
            key={item.id}
            className={cn(
              "w-full rounded-[22px] border px-4 py-3 text-left transition",
              item.id === selectedEvidenceId
                ? "border-brass/50 bg-brass/10"
                : "border-border bg-black/15 hover:border-brass/25 hover:bg-white/5",
            )}
            onClick={() => onSelect(item.id)}
            type="button"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-ink">{item.title}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-mist/65">
                  {item.slug.replaceAll("-", " ")}
                </div>
              </div>
              <Badge tone={item.evidenceType === "photo" ? "progress" : "neutral"}>
                {item.evidenceType}
              </Badge>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}
