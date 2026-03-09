import { BillingActions } from "@/components/features/billing/BillingActions";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

export function PaywallModal({
  caseTitle,
  copy,
  returnUrl,
}: {
  caseTitle: string;
  copy: string;
  returnUrl: string;
}) {
  return (
    <div className="rounded-lg border border-ashfall-secondary/35 bg-black/25 p-1">
      <Card
        className="border-ashfall-secondary/25 bg-ashfall-surface-alt/82"
        eyebrow="Premium archive"
        title={`Unlock ${caseTitle}`}
      >
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="warning">Preview complete</StatusBadge>
          <StatusBadge tone="info">Server-side gated</StatusBadge>
        </div>
        <p className="mt-5 text-sm text-ashfall-text-muted">{copy}</p>
        <div className="mt-6">
          <BillingActions hasBillingPortal={false} returnUrl={returnUrl} />
        </div>
      </Card>
    </div>
  );
}
