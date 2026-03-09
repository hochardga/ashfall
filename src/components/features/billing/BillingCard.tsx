"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";
import { BillingActions } from "@/components/features/billing/BillingActions";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

type BillingCardProps = {
  cancelAtPeriodEnd: boolean;
  hasActiveSubscription: boolean;
  hasBillingPortal: boolean;
  hasPendingEntitlement: boolean;
  plan: "monthly" | "annual" | null;
  renewalDate: string | null;
  returnTo: string | null;
  returnUrl: string;
  status: string;
  viewState: "default" | "cancelled" | "error" | "success";
};

function formatPlan(plan: BillingCardProps["plan"]) {
  if (!plan) {
    return "No active plan";
  }

  return plan === "annual" ? "Annual membership" : "Monthly membership";
}

export function BillingCard({
  cancelAtPeriodEnd,
  hasActiveSubscription,
  hasBillingPortal,
  hasPendingEntitlement,
  plan,
  renewalDate,
  returnTo,
  returnUrl,
  status,
  viewState,
}: BillingCardProps) {
  const router = useRouter();

  useEffect(() => {
    if (!hasPendingEntitlement) {
      return;
    }

    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      startTransition(() => {
        router.refresh();
      });

      if (attempts >= 6) {
        window.clearInterval(interval);
      }
    }, 10_000);

    return () => {
      window.clearInterval(interval);
    };
  }, [hasPendingEntitlement, router]);

  return (
    <Card
      eyebrow="Membership"
      footer={
        returnTo ? (
          <Link
            className="text-sm text-ashfall-secondary underline decoration-ashfall-secondary/50 underline-offset-4"
            href={returnTo}
          >
            Return to your locked case
          </Link>
        ) : null
      }
      title={formatPlan(plan)}
    >
      <div className="flex flex-wrap gap-3">
        <StatusBadge tone={plan ? "success" : "warning"}>
          {plan ? status.replace(/_/g, " ") : "inactive"}
        </StatusBadge>
        {renewalDate ? <StatusBadge tone="info">Renews {renewalDate}</StatusBadge> : null}
      </div>
      {viewState === "cancelled" ? (
        <p className="mt-5 text-sm text-ashfall-warning">
          Checkout was cancelled before completion. You can retry from the plan options below.
        </p>
      ) : null}
      {viewState === "error" ? (
        <p className="mt-5 text-sm text-ashfall-error">
          Billing returned with an error state. Retry checkout or open the billing portal if you already have a customer profile.
        </p>
      ) : null}
      {hasPendingEntitlement ? (
        <p className="mt-5 text-sm text-ashfall-info">
          Payment finished, but entitlement is still waiting on the Polar webhook. This page will refresh automatically for the next minute.
        </p>
      ) : cancelAtPeriodEnd ? (
        <p className="mt-5 text-sm text-ashfall-warning">
          This membership is scheduled to cancel at the end of the current billing period. You can reactivate or change it from the billing controls below.
        </p>
      ) : (
        <p className="mt-5 text-sm text-ashfall-text-muted">
          Membership unlocks premium investigations, keeps entitlement server-side, and lets you manage renewal state from Polar’s hosted portal.
        </p>
      )}
      <div className="mt-6">
        <BillingActions
          hasBillingPortal={hasBillingPortal}
          returnUrl={returnUrl}
          showCheckoutButtons={!hasActiveSubscription}
        />
      </div>
    </Card>
  );
}
