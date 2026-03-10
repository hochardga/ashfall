import { describe, expect, it } from "vitest";
import type { Id } from "../../_generated/dataModel";
import {
  getCurrentObjective,
  getNextObjective,
  getUnlockedObjectiveIds,
  hasMissingCurrentObjective,
} from "../caseState";

const firstObjectiveId = "objective-1" as Id<"objectives">;
const secondObjectiveId = "objective-2" as Id<"objectives">;
const thirdObjectiveId = "objective-3" as Id<"objectives">;

function makeObjective(
  id: Id<"objectives">,
  order: number,
  options?: {
    slug?: string;
    unlockObjectiveId?: Id<"objectives">;
    unlockType?: "start" | "after_objective";
  },
) {
  return {
    _id: id,
    caseId: "case-1" as Id<"cases">,
    slug: options?.slug ?? `objective-${order}`,
    title: `Objective ${order}`,
    prompt: `Prompt ${order}`,
    order,
    unlockType: options?.unlockType ?? (order === 1 ? "start" : "after_objective"),
    unlockObjectiveId: options?.unlockObjectiveId,
    expectedAnswerHash: "hash",
    directorUpdateMarkdown: "update",
    createdAt: 1,
    updatedAt: 1,
    _creationTime: 1,
} as const;
}

describe("caseState helpers", () => {
  const firstObjective = makeObjective(firstObjectiveId, 1, {
    unlockType: "start",
  });
  const secondObjective = makeObjective(secondObjectiveId, 2, {
    unlockObjectiveId: firstObjectiveId,
  });
  const thirdObjective = makeObjective(thirdObjectiveId, 3, {
    unlockObjectiveId: secondObjectiveId,
  });
  const objectives = [firstObjective, secondObjective, thirdObjective];

  it("uses the first objective when no progress exists", () => {
    expect(getCurrentObjective(objectives, null)?._id).toBe(firstObjectiveId);
    expect(Array.from(getUnlockedObjectiveIds(objectives, null))).toEqual([
      firstObjectiveId,
    ]);
  });

  it("tracks the active and unlocked objectives for in-progress cases", () => {
    const progress = {
      currentObjectiveId: secondObjectiveId,
      completedObjectiveIds: [firstObjectiveId],
      status: "in_progress",
    } as const;

    expect(getCurrentObjective(objectives, progress as any)?._id).toBe(
      secondObjectiveId,
    );
    expect(Array.from(getUnlockedObjectiveIds(objectives, progress as any))).toEqual([
      firstObjectiveId,
      secondObjectiveId,
    ]);
    expect(getNextObjective(objectives, secondObjectiveId)?._id).toBe(
      thirdObjectiveId,
    );
  });

  it("surfaces broken progress when the stored active objective is missing", () => {
    const progress = {
      currentObjectiveId: "missing-objective" as Id<"objectives">,
      completedObjectiveIds: [firstObjectiveId],
      status: "in_progress",
    } as const;

    expect(hasMissingCurrentObjective(objectives, progress as any)).toBe(true);
    expect(getCurrentObjective(objectives, progress as any)?._id).toBe(
      secondObjectiveId,
    );
  });

  it("returns the last objective for solved cases", () => {
    const progress = {
      currentObjectiveId: undefined,
      completedObjectiveIds: [
        firstObjectiveId,
        secondObjectiveId,
        thirdObjectiveId,
      ],
      status: "solved",
    } as const;

    expect(getCurrentObjective(objectives, progress as any)?._id).toBe(
      thirdObjectiveId,
    );
  });
});
