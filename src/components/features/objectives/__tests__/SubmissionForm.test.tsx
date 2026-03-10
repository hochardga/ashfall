import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SubmissionForm, type SubmissionResult } from "../SubmissionForm";

const {
  submitObjectiveMock,
  trackCaseSolvedMock,
  trackObjectiveSubmittedMock,
  trackObjectiveUnlockedMock,
} = vi.hoisted(() => ({
  submitObjectiveMock: vi.fn(),
  trackCaseSolvedMock: vi.fn(),
  trackObjectiveSubmittedMock: vi.fn(),
  trackObjectiveUnlockedMock: vi.fn(),
}));

vi.mock("convex/react", () => ({
  useMutation: () => submitObjectiveMock,
}));

vi.mock("@/lib/analytics", () => ({
  trackCaseSolved: trackCaseSolvedMock,
  trackObjectiveSubmitted: trackObjectiveSubmittedMock,
  trackObjectiveUnlocked: trackObjectiveUnlockedMock,
}));

describe("SubmissionForm", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  function renderForm(onResolved = vi.fn<(result: SubmissionResult) => void>()) {
    render(
      <SubmissionForm
        caseId={"case-1" as never}
        caseSlug="nightglass-archive"
        objectiveId={"objective-1" as never}
        objectiveSlug="trace-the-freight-lift"
        objectiveTitle="Trace the unseen exit"
        onResolved={onResolved}
      />,
    );

    return { onResolved };
  }

  it("shows actionable feedback for incorrect submissions", async () => {
    const user = userEvent.setup();
    submitObjectiveMock.mockResolvedValueOnce({
      isCorrect: false,
      caseSolved: false,
      feedback: "Not enough yet.",
    });

    renderForm();

    await user.type(
      screen.getByLabelText("Submit your conclusion"),
      "bad answer",
    );
    await user.click(screen.getByRole("button", { name: "Send to director" }));

    expect(submitObjectiveMock).toHaveBeenCalledWith({
      caseId: "case-1",
      objectiveId: "objective-1",
      answer: "bad answer",
    });
    expect(await screen.findByText("Not enough yet.")).toBeInTheDocument();
    expect(trackObjectiveSubmittedMock).toHaveBeenCalledWith({
      caseSlug: "nightglass-archive",
      objectiveSlug: "trace-the-freight-lift",
      objectiveTitle: "Trace the unseen exit",
    });
    expect(trackObjectiveUnlockedMock).not.toHaveBeenCalled();
    expect(trackCaseSolvedMock).not.toHaveBeenCalled();
  });

  it("reports successful submissions to the parent progression handler", async () => {
    const user = userEvent.setup();
    const { onResolved } = renderForm();

    submitObjectiveMock.mockResolvedValueOnce({
      isCorrect: true,
      caseSolved: true,
      nextObjectiveSlug: undefined,
      directorUpdateMarkdown: "Director Vale: File closed.",
    });

    await user.type(
      screen.getByLabelText("Submit your conclusion"),
      "ellis voss",
    );
    await user.click(screen.getByRole("button", { name: "Send to director" }));

    expect(trackObjectiveUnlockedMock).toHaveBeenCalledWith({
      caseSlug: "nightglass-archive",
      objectiveSlug: "trace-the-freight-lift",
    });
    expect(trackCaseSolvedMock).toHaveBeenCalledWith({
      caseSlug: "nightglass-archive",
    });
    expect(onResolved).toHaveBeenCalledWith({
      caseSolved: true,
      nextObjectiveSlug: undefined,
      directorUpdateMarkdown: "Director Vale: File closed.",
    });
  });
});
