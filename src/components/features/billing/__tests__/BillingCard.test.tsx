import React from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BillingCard } from "../BillingCard";

const { billingActionsSpy, refreshMock } = vi.hoisted(() => ({
  billingActionsSpy: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: refreshMock,
  }),
}));

vi.mock("../BillingActions", () => ({
  BillingActions: (props: unknown) => {
    billingActionsSpy(props);
    return <div data-testid="billing-actions" />;
  },
}));

describe("BillingCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps checkout options visible when a saved plan exists but entitlement is inactive", () => {
    render(
      <BillingCard
        cancelAtPeriodEnd
        hasActiveSubscription={false}
        hasBillingPortal
        hasPendingEntitlement={false}
        plan="monthly"
        renewalDate="Apr 1, 2026"
        returnTo="/case/blackwood-signal"
        returnUrl="http://127.0.0.1:3001/account/billing?returnTo=%2Fcase%2Fblackwood-signal"
        status="canceled"
        viewState="default"
      />,
    );

    expect(
      screen.getByText(/scheduled to cancel at the end of the current billing period/i),
    ).toBeInTheDocument();
    expect(billingActionsSpy.mock.calls[0][0]).toMatchObject({
      hasBillingPortal: true,
      showCheckoutButtons: true,
    });
  });

  it("refreshes up to six times while entitlement is pending", () => {
    vi.useFakeTimers();

    render(
      <BillingCard
        cancelAtPeriodEnd={false}
        hasActiveSubscription={false}
        hasBillingPortal={false}
        hasPendingEntitlement
        plan={null}
        renewalDate={null}
        returnTo={null}
        returnUrl="http://127.0.0.1:3001/account/billing"
        status="inactive"
        viewState="success"
      />,
    );

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(refreshMock).toHaveBeenCalledTimes(6);
  });
});
