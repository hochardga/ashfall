import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SignOutButton } from "../SignOutButton";

const { assignMock, signOutMock } = vi.hoisted(() => ({
  assignMock: vi.fn(),
  signOutMock: vi.fn(),
}));

vi.mock("@convex-dev/auth/react", () => ({
  useAuthActions: () => ({
    signOut: signOutMock,
  }),
}));

describe("SignOutButton", () => {
  const originalLocation = window.location;

  beforeAll(() => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...originalLocation,
        assign: assignMock,
      },
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(() => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: originalLocation,
    });
  });

  it("waits for sign-out completion before forcing a redirect home", async () => {
    const user = userEvent.setup();
    let resolveSignOut: (() => void) | undefined;
    signOutMock.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveSignOut = resolve;
        }),
    );

    render(<SignOutButton />);

    await user.click(screen.getByRole("button", { name: "Sign Out" }));

    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(assignMock).not.toHaveBeenCalled();

    resolveSignOut?.();

    await waitFor(() => {
      expect(assignMock).toHaveBeenCalledWith("/");
    });
  });

  it("shows a recovery message and stays put when sign-out fails", async () => {
    const user = userEvent.setup();
    signOutMock.mockRejectedValueOnce(new Error("fail"));

    render(<SignOutButton />);

    await user.click(screen.getByRole("button", { name: "Sign Out" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to sign out right now. Try again.",
    );
    expect(assignMock).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Sign Out" })).toBeEnabled();
  });
});
