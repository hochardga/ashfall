import { BillingCard } from "@/components/features/billing/BillingCard";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { env } from "@/lib/env";
import { getViewerEntitlement } from "@/lib/entitlement";

function formatDate(value: number | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(value);
}

function getViewState(value: string | string[] | undefined) {
  const checkout = Array.isArray(value) ? value[0] : value;

  if (checkout === "success" || checkout === "cancelled" || checkout === "error") {
    return checkout;
  }

  return "default";
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { entitlement } = await getViewerEntitlement("/account/billing");
  const viewState = getViewState(params.checkout);
  const returnToValue = Array.isArray(params.returnTo) ? params.returnTo[0] : params.returnTo;
  const returnTo = returnToValue?.startsWith("/") ? returnToValue : null;
  const billingReturnUrl = new URL("/account/billing", env.NEXT_PUBLIC_APP_URL);

  if (returnTo) {
    billingReturnUrl.searchParams.set("returnTo", returnTo);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
      <BillingCard
        cancelAtPeriodEnd={entitlement.cancelAtPeriodEnd}
        hasActiveSubscription={entitlement.hasActiveSubscription}
        hasBillingPortal={Boolean(entitlement.polarCustomerId)}
        hasPendingEntitlement={
          viewState === "success" && !entitlement.hasActiveSubscription
        }
        plan={entitlement.plan}
        renewalDate={formatDate(entitlement.currentPeriodEnd)}
        returnTo={returnTo}
        returnUrl={billingReturnUrl.toString()}
        status={entitlement.status}
        viewState={viewState}
      />
      <Card eyebrow="State" title="Billing lane">
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone={entitlement.hasActiveSubscription ? "success" : "warning"}>
            {entitlement.hasActiveSubscription ? "Entitled" : "No entitlement"}
          </StatusBadge>
          {entitlement.checkoutStatus ? (
            <StatusBadge tone="info">
              Checkout {entitlement.checkoutStatus.replace(/_/g, " ")}
            </StatusBadge>
          ) : null}
        </div>
        <p className="mt-5 text-sm text-ashfall-text-muted">
          Polar remains the source of truth for renewal state. This page reads the Convex entitlement snapshot that webhook processing maintains, so premium access never depends on client-only flags.
        </p>
      </Card>
    </div>
  );
}
