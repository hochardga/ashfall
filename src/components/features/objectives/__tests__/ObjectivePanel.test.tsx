import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ObjectivePanel } from "../ObjectivePanel";

vi.mock("../SubmissionForm", () => ({
  SubmissionForm: ({
    onResolved,
  }: {
    onResolved: (result: {
      caseSolved: boolean;
      nextObjectiveSlug?: string;
      directorUpdateMarkdown?: string;
    }) => void;
  }) => (
    <button
      onClick={() =>
        onResolved({
          caseSolved: false,
          nextObjectiveSlug: "identify-the-breach",
          directorUpdateMarkdown: "Director Vale: Good. Keep moving.",
        })
      }
      type="button"
    >
      Resolve objective
    </button>
  ),
}));

describe("ObjectivePanel", () => {
  it("keeps the director update modal open after the current objective closes", async () => {
    const user = userEvent.setup();
    const onProgressed = vi.fn();
    const onSelectObjective = vi.fn();
    const onStartCase = vi.fn();

    const { rerender } = render(
      <ObjectivePanel
        caseId={"case-1" as never}
        caseSlug="nightglass-archive"
        caseStatus="in_progress"
        isStartingCase={false}
        objective={{
          objectiveId: "objective-1" as never,
          slug: "trace-the-freight-lift",
          title: "Trace the unseen exit",
          prompt: "What movement proves curator Mara Holt left the archive floor?",
          order: 1,
          totalObjectives: 3,
          unlockedObjectiveCount: 1,
          isCurrent: true,
          isCompleted: false,
        }}
        objectives={[
          {
            objectiveId: "objective-1" as never,
            slug: "trace-the-freight-lift",
            title: "Trace the unseen exit",
            order: 1,
            isCompleted: false,
            isCurrent: true,
            isUnlocked: true,
          },
          {
            objectiveId: "objective-2" as never,
            slug: "identify-the-breach",
            title: "Find the breach point",
            order: 2,
            isCompleted: false,
            isCurrent: false,
            isUnlocked: false,
          },
        ]}
        stateIssue={null}
        onProgressed={onProgressed}
        onSelectObjective={onSelectObjective}
        onStartCase={onStartCase}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Resolve objective" }));

    rerender(
      <ObjectivePanel
        caseId={"case-1" as never}
        caseSlug="nightglass-archive"
        caseStatus="in_progress"
        isStartingCase={false}
        objective={{
          objectiveId: "objective-1" as never,
          slug: "trace-the-freight-lift",
          title: "Trace the unseen exit",
          prompt: "What movement proves curator Mara Holt left the archive floor?",
          order: 1,
          totalObjectives: 3,
          unlockedObjectiveCount: 2,
          isCurrent: false,
          isCompleted: true,
        }}
        objectives={[
          {
            objectiveId: "objective-1" as never,
            slug: "trace-the-freight-lift",
            title: "Trace the unseen exit",
            order: 1,
            isCompleted: true,
            isCurrent: false,
            isUnlocked: true,
          },
          {
            objectiveId: "objective-2" as never,
            slug: "identify-the-breach",
            title: "Find the breach point",
            order: 2,
            isCompleted: false,
            isCurrent: true,
            isUnlocked: true,
          },
        ]}
        stateIssue={null}
        onProgressed={onProgressed}
        onSelectObjective={onSelectObjective}
        onStartCase={onStartCase}
      />,
    );

    expect(await screen.findByText("Objective closed")).toBeInTheDocument();
    expect(
      screen.getByText("Director Vale: Good. Keep moving."),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Continue investigation" }),
    );

    expect(onProgressed).toHaveBeenCalledWith("identify-the-breach", false);
  });
});
