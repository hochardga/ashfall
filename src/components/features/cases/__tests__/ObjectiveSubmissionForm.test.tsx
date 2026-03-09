import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ObjectiveSubmissionForm } from "../ObjectiveSubmissionForm";

const { refreshMock, submitObjectiveMock } = vi.hoisted(() => ({
  refreshMock: vi.fn(),
  submitObjectiveMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: refreshMock,
  }),
}));

vi.mock("convex/react", () => ({
  useMutation: () => submitObjectiveMock,
}));

describe("ObjectiveSubmissionForm", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows a user-facing error when the mutation rejects", async () => {
    const user = userEvent.setup();
    submitObjectiveMock.mockRejectedValueOnce(new Error("Network dropped"));

    render(<ObjectiveSubmissionForm caseSlug="blackwood-signal" />);

    await user.type(
      screen.getByPlaceholderText(
        "State the strongest answer supported by the currently unlocked evidence.",
      ),
      "bw-r7",
    );
    await user.click(screen.getByRole("button", { name: "Submit objective" }));

    expect(await screen.findByText("Network dropped")).toBeInTheDocument();
    expect(refreshMock).not.toHaveBeenCalled();
  });
});
