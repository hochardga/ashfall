import { Card } from "@/components/ui/Card";

export default function BillingPage() {
  return (
    <Card className="max-w-3xl space-y-4">
      <div className="text-xs uppercase tracking-[0.24em] text-brass">Billing</div>
      <h1 className="font-display text-4xl text-ink">Billing arrives in Phase 2</h1>
      <p className="text-sm leading-7 text-mist/80">
        Entitlement gating, checkout, and account management are sequenced for the next
        roadmap phase. This placeholder keeps the navigation shell coherent while the
        Phase 1 investigation loop is under active implementation.
      </p>
    </Card>
  );
}
