"use client";

import { useAction } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import type { BillingPlan } from "@/lib/case-content";
import { billingPlans } from "@/lib/billing";
import { Button } from "@/components/ui/button";

type BillingActionsProps = {
  hasBillingPortal: boolean;
  returnUrl: string;
  showCheckoutButtons?: boolean;
};

export function BillingActions({
  hasBillingPortal,
  returnUrl,
  showCheckoutButtons = true,
}: BillingActionsProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const createCheckout = useAction(api.subscriptionsActions.createCheckout);
  const createCustomerPortalSession = useAction(
    api.subscriptionsActions.createCustomerPortalSession,
  );

  async function openCheckout(plan: BillingPlan) {
    setErrorMessage(null);
    setIsPending(true);

    try {
      const result = await createCheckout({
        plan,
        returnUrl,
      });

      window.location.assign(result.checkoutUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Unable to launch the ${billingPlans[plan].label.toLowerCase()} checkout right now.`,
      );
      setIsPending(false);
    }
  }

  async function openBillingPortal() {
    setErrorMessage(null);
    setIsPending(true);

    try {
      const result = await createCustomerPortalSession({
        returnUrl,
      });

      window.location.assign(result.portalUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to open the billing portal right now.",
      );
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {showCheckoutButtons ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["monthly", "annual"] as const).map((plan) => (
            <button
              className="rounded-lg border border-ashfall-border/70 bg-ashfall-surface-alt/60 p-4 text-left transition duration-base hover:border-ashfall-secondary/50 hover:bg-ashfall-secondary/10 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isPending}
              key={plan}
              onClick={() => openCheckout(plan)}
              type="button"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-ashfall-secondary">
                {billingPlans[plan].label}
              </p>
              <p className="mt-2 text-sm text-ashfall-text-muted">
                {billingPlans[plan].description}
              </p>
            </button>
          ))}
        </div>
      ) : null}
      {hasBillingPortal ? (
        <Button
          className="w-full justify-center"
          disabled={isPending}
          onClick={openBillingPortal}
          size="lg"
          variant="secondary"
        >
          Manage membership
        </Button>
      ) : null}
      {errorMessage ? (
        <p className="text-sm text-ashfall-error">
          {errorMessage}{" "}
          <Link
            className="underline decoration-ashfall-error/60 underline-offset-4"
            href="/account/billing"
          >
            Retry from billing
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
