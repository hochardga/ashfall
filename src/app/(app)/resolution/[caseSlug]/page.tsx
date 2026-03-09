import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function ResolutionPage({
  params,
}: {
  params: Promise<{ caseSlug: string }>;
}) {
  const { caseSlug } = await params;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
      <Card
        eyebrow="Resolution"
        footer={<p className="text-sm text-ashfall-text-muted">The final narrative, solved-state persistence, and branching outcomes arrive in Phase 2.</p>}
        title={`${titleFromSlug(caseSlug)} debrief`}
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="success">Resolved placeholder</StatusBadge>
          <StatusBadge tone="info">Summary pending</StatusBadge>
        </div>
        <p className="mt-5 max-w-2xl text-ashfall-text-muted">
          This route stands in for the end-of-case reveal. It proves the
          authenticated resolution path and creates a stable target for later
          entitlement and completion logic.
        </p>
      </Card>
      <Card eyebrow="Outcome frame" title="Director notes placeholder">
        <p className="text-sm text-ashfall-text-muted">
          Expect a final narrative, consequence summary, and return-to-dashboard
          handoff here once the investigation loop is complete.
        </p>
      </Card>
    </div>
  );
}
