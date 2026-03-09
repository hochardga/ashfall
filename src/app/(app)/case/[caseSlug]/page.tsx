import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ caseSlug: string }>;
}) {
  const { caseSlug } = await params;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      <Card
        eyebrow="Case briefing"
        footer={<p className="text-sm text-ashfall-text-muted">Objective sequencing, evidence streams, and answer submission land in Phase 1.</p>}
        title={titleFromSlug(caseSlug)}
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="info">Placeholder route</StatusBadge>
          <StatusBadge tone="warning">Evidence locked</StatusBadge>
        </div>
        <p className="mt-5 max-w-2xl text-ashfall-text-muted">
          This route confirms dynamic case navigation, auth gating, and the
          shared app shell. The final investigation experience will layer in the
          active objective, evidence list, and submission loop.
        </p>
      </Card>
      <Card eyebrow="Current objective" title="Trace the first contradiction">
        <p className="text-sm text-ashfall-text-muted">
          Placeholder brief: compare witness timelines, mark conflicting claims,
          and prepare to unlock the next evidence packet.
        </p>
      </Card>
    </div>
  );
}
