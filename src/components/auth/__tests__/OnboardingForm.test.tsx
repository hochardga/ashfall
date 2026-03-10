import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OnboardingForm } from "../OnboardingForm";

const { completeOnboardingMock, pushMock, refreshMock } = vi.hoisted(() => ({
  completeOnboardingMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

vi.mock("convex/react", () => ({
  useMutation: () => completeOnboardingMock,
}));

describe("OnboardingForm", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("submits a completed profile and enters the requested route", async () => {
    const user = userEvent.setup();
    completeOnboardingMock.mockResolvedValueOnce({ ok: true });

    render(<OnboardingForm nextPath="/dashboard" />);

    await user.type(screen.getByLabelText("Display name"), "Phase Zero Tester");
    await user.type(screen.getByLabelText("Alias"), "phase-zero-tester");
    await user.click(screen.getByRole("button", { name: "Enter dashboard" }));

    await waitFor(() => {
      expect(completeOnboardingMock).toHaveBeenCalledWith({
        displayName: "Phase Zero Tester",
        investigatorAlias: "phase-zero-tester",
      });
    });

    expect(pushMock).toHaveBeenCalledWith("/dashboard");
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("shows duplicate-alias validation errors without navigating", async () => {
    const user = userEvent.setup();
    completeOnboardingMock.mockResolvedValueOnce({
      ok: false,
      error: "Alias is already taken.",
    });

    render(<OnboardingForm nextPath="/dashboard" />);

    await user.type(screen.getByLabelText("Display name"), "Phase Zero Duplicate");
    await user.type(screen.getByLabelText("Alias"), "phase-zero-tester");
    await user.click(screen.getByRole("button", { name: "Enter dashboard" }));

    expect(await screen.findByText("Alias is already taken.")).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("maps unexpected auth failures to a user-facing session message", async () => {
    const user = userEvent.setup();
    completeOnboardingMock.mockRejectedValueOnce(new Error("UNAUTHORIZED"));

    render(<OnboardingForm nextPath="/dashboard" />);

    await user.type(screen.getByLabelText("Display name"), "Phase Zero Tester");
    await user.type(screen.getByLabelText("Alias"), "phase-zero-tester");
    await user.click(screen.getByRole("button", { name: "Enter dashboard" }));

    expect(await screen.findByText("Your session expired. Sign in again.")).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("keeps the alias field aligned with the client-side validation pattern", () => {
    render(<OnboardingForm nextPath="/dashboard" />);

    expect(screen.getByLabelText("Alias")).toHaveAttribute(
      "pattern",
      "[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*",
    );
    expect(screen.getByLabelText("Alias")).toHaveAttribute(
      "title",
      "Use letters, numbers, and single hyphens between words.",
    );
  });
});
