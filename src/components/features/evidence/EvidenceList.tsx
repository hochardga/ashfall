import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

type EvidenceItem = {
  id: string;
  slug: string;
  title: string;
  evidenceType: "document" | "transcript" | "photo";
  isHighlighted: boolean;
};

export function EvidenceList({
  evidenceItems,
  onSelectEvidence,
  selectedEvidenceSlug,
}: {
  evidenceItems: EvidenceItem[];
  onSelectEvidence: (slug: string) => void;
  selectedEvidenceSlug: string | null;
}) {
  if (evidenceItems.length === 0) {
    return (
      <EmptyState
        description="New evidence will appear here after the current objective unlocks it."
        eyebrow="Evidence locker"
        title="No unlocked evidence yet"
      />
    );
  }

  return (
    <Card eyebrow="Evidence locker" title="Unlocked evidence">
      <div className="space-y-3">
        {evidenceItems.map((item) => (
          <button
            className={cn(
              "flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition",
              selectedEvidenceSlug === item.slug
                ? "border-ashfall-secondary/35 bg-ashfall-secondary/10"
                : "border-white/10 bg-white/5 hover:border-ashfall-border hover:bg-white/10",
            )}
            key={item.id}
            onClick={() => onSelectEvidence(item.slug)}
            type="button"
          >
            <div>
              <p className="text-sm text-ashfall-text">{item.title}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-ashfall-text-muted">
                {item.evidenceType}
              </p>
            </div>
            <StatusBadge tone={item.isHighlighted ? "info" : "neutral"}>
              {item.isHighlighted ? "Fresh" : "Unlocked"}
            </StatusBadge>
          </button>
        ))}
      </div>
    </Card>
  );
}
