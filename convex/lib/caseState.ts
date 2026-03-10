import type { Doc, Id } from "../_generated/dataModel";
import type { DatabaseReader } from "../_generated/server";

export async function getObjectivesForCase(
  db: DatabaseReader,
  caseId: Id<"cases">,
) {
  return await db
    .query("objectives")
    .withIndex("by_caseId_order", (q) => q.eq("caseId", caseId))
    .collect();
}

export async function getCaseProgressForUser(
  db: DatabaseReader,
  userId: Id<"users">,
  caseId: Id<"cases">,
) {
  return await db
    .query("caseProgress")
    .withIndex("by_userId_caseId", (q) =>
      q.eq("userId", userId).eq("caseId", caseId),
    )
    .unique();
}

export function getCompletedObjectiveIdSet(
  progress: Doc<"caseProgress"> | null,
) {
  return new Set((progress?.completedObjectiveIds ?? []).map((id) => id.toString()));
}

export function hasMissingCurrentObjective(
  objectives: Doc<"objectives">[],
  progress: Doc<"caseProgress"> | null,
) {
  if (
    !progress ||
    progress.status !== "in_progress" ||
    !progress.currentObjectiveId
  ) {
    return false;
  }

  return !objectives.some(
    (objective) =>
      objective._id.toString() === progress.currentObjectiveId?.toString(),
  );
}

export function getCurrentObjective(
  objectives: Doc<"objectives">[],
  progress: Doc<"caseProgress"> | null,
) {
  if (objectives.length === 0) {
    return null;
  }

  if (progress?.currentObjectiveId) {
    const currentFromProgress = objectives.find(
      (objective) => objective._id.toString() === progress.currentObjectiveId?.toString(),
    );
    if (currentFromProgress) {
      return currentFromProgress;
    }
  }

  const completedIds = getCompletedObjectiveIdSet(progress);
  const firstUnlockedIncomplete = objectives.find((objective) => {
    if (completedIds.has(objective._id.toString())) {
      return false;
    }

    if (objective.unlockType === "start") {
      return true;
    }

    return Boolean(
      objective.unlockObjectiveId &&
        completedIds.has(objective.unlockObjectiveId.toString()),
    );
  });

  if (progress?.status === "solved") {
    return objectives.at(-1) ?? objectives[0];
  }

  return firstUnlockedIncomplete ?? objectives[0];
}

export function getUnlockedObjectiveIds(
  objectives: Doc<"objectives">[],
  progress: Doc<"caseProgress"> | null,
) {
  const completedIds = getCompletedObjectiveIdSet(progress);
  const currentObjectiveId = progress?.currentObjectiveId?.toString();
  const unlockedIds = new Set<string>();

  for (const objective of objectives) {
    if (
      objective.unlockType === "start" ||
      completedIds.has(objective._id.toString()) ||
      currentObjectiveId === objective._id.toString() ||
      (objective.unlockObjectiveId &&
        completedIds.has(objective.unlockObjectiveId.toString()))
    ) {
      unlockedIds.add(objective._id.toString());
    }
  }

  if (unlockedIds.size === 0 && objectives[0]) {
    unlockedIds.add(objectives[0]._id.toString());
  }

  return unlockedIds;
}

export function getNextObjective(
  objectives: Doc<"objectives">[],
  currentObjectiveId: Id<"objectives">,
) {
  const explicitNext = objectives
    .filter(
      (objective) =>
        objective.unlockType === "after_objective" &&
        objective.unlockObjectiveId?.toString() === currentObjectiveId.toString(),
    )
    .sort((left, right) => left.order - right.order)[0];

  if (explicitNext) {
    return explicitNext;
  }

  const currentIndex = objectives.findIndex(
    (objective) => objective._id.toString() === currentObjectiveId.toString(),
  );

  return currentIndex >= 0 ? objectives[currentIndex + 1] ?? null : null;
}
