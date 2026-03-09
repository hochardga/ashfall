import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

export default function DashboardPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
      <Card
        eyebrow="Foundation"
        footer={<p className="text-sm text-ashfall-text-muted">Placeholder routes for active cases, billing, and resolutions come next.</p>}
        title="Authenticated dashboard route is live"
      >
        <p className="max-w-2xl text-ashfall-text-muted">
          Middleware gates the route, the app shell wraps the page, and the
          onboarding flow now hands off cleanly into the protected experience.
        </p>
      </Card>
      <Card eyebrow="Status" title="Phase 0 checkpoint">
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="success">Auth online</StatusBadge>
          <StatusBadge tone="info">Tokens active</StatusBadge>
          <StatusBadge tone="warning">Routes pending</StatusBadge>
        </div>
        <p className="mt-4 text-sm text-ashfall-text-muted">
          This page intentionally stays lightweight until the case discovery and
          placeholder route tasks are complete.
        </p>
      </Card>
    </div>
  );
}
