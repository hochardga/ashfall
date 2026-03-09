import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

export default function BillingPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
      <Card
        eyebrow="Membership"
        footer={<p className="text-sm text-ashfall-text-muted">Polar checkout, webhook handling, and entitlement messaging ship in Phase 2.</p>}
        title="Billing placeholder"
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="warning">No active plan</StatusBadge>
          <StatusBadge tone="info">Polar integration pending</StatusBadge>
        </div>
        <p className="mt-5 max-w-2xl text-ashfall-text-muted">
          The account route is live and protected. It is ready for subscription
          state, checkout CTA wiring, and plan management once payment flows are
          implemented.
        </p>
      </Card>
      <Card eyebrow="Actions" title="Membership controls">
        <div className="space-y-3">
          <Button className="w-full justify-center" disabled size="lg">
            Launch checkout
          </Button>
          <Button className="w-full justify-center" disabled size="lg" variant="secondary">
            Manage membership
          </Button>
        </div>
      </Card>
    </div>
  );
}
