import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SubmissionForm,
  type SubmissionProgression,
} from "../SubmissionForm";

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

  function renderForm(onProgressed = vi.fn<(progression: SubmissionProgression) => void>()) {
    render(
      <SubmissionForm
        caseId={"case-1" as never}
        caseSlug="nightglass-archive"
        objectiveId={"objective-1" as never}
        objectiveSlug="trace-the-freight-lift"
        objectiveTitle="Trace the unseen exit"
        onProgressed={onProgressed}
      />,
    );

    return { onProgressed };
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

  it("opens the director update modal and completes solved-case progression", async () => {
    const user = userEvent.setup();
    const { onProgressed } = renderForm();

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

    expect(await screen.findByText("Objective closed")).toBeInTheDocument();
    expect(screen.getByText("Director Vale: File closed.")).toBeInTheDocument();
    expect(trackObjectiveUnlockedMock).toHaveBeenCalledWith({
      caseSlug: "nightglass-archive",
      objectiveSlug: "trace-the-freight-lift",
    });
    expect(trackCaseSolvedMock).toHaveBeenCalledWith({
      caseSlug: "nightglass-archive",
    });

    await user.click(screen.getByRole("button", { name: "Open debrief" }));

    expect(onProgressed).toHaveBeenCalledWith({
      caseSolved: true,
      nextObjectiveSlug: undefined,
    });
  });
});
