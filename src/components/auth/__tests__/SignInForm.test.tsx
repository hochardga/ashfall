import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SignInForm } from "../SignInForm";

const { pushMock, refreshMock, signInMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
  signInMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

vi.mock("@convex-dev/auth/react", () => ({
  useAuthActions: () => ({
    signIn: signInMock,
  }),
}));

describe("SignInForm", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("submits create-account flow and redirects to the requested path", async () => {
    const user = userEvent.setup();
    signInMock.mockResolvedValueOnce(undefined);

    render(<SignInForm nextPath="/dashboard" />);

    await user.click(screen.getByRole("button", { name: "Create Account" }));
    await user.type(screen.getByLabelText("Email"), "new-investigator@example.test");
    await user.type(screen.getByLabelText("Password"), "Evidence123");
    await user.click(screen.getByRole("button", { name: "Create access" }));

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith("password", {
        flow: "signUp",
        email: "new-investigator@example.test",
        password: "Evidence123",
        redirectTo: "/dashboard",
      });
    });

    expect(screen.getByRole("heading", { name: "Open a new dossier" })).toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/dashboard");
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("shows authentication failures without navigating", async () => {
    const user = userEvent.setup();
    signInMock.mockRejectedValueOnce(new Error("Invalid credentials."));

    render(<SignInForm nextPath="/dashboard" />);

    await user.type(screen.getByLabelText("Email"), "existing@example.test");
    await user.type(screen.getByLabelText("Password"), "Evidence123");
    await user.click(screen.getByRole("button", { name: "Enter the archive" }));

    expect(await screen.findByText("Invalid credentials.")).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
    expect(refreshMock).not.toHaveBeenCalled();
  });
});
