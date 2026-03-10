import { v } from "convex/values";
import { query } from "./_generated/server";
import {
  getCaseProgressForUser,
  getCompletedObjectiveIdSet,
  getCurrentObjective,
  getObjectivesForCase,
  getUnlockedObjectiveIds,
} from "./lib/caseState";
import { requireViewerUser } from "./lib/auth";

export const getCurrent = query({
  args: {
    caseId: v.id("cases"),
    objectiveSlug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireViewerUser(ctx);
    const caseDocument = await ctx.db.get(args.caseId);

    if (!caseDocument || !caseDocument.isPublished) {
      throw new Error("NOT_FOUND");
    }

    const [progress, objectives] = await Promise.all([
      getCaseProgressForUser(ctx.db, user._id, args.caseId),
      getObjectivesForCase(ctx.db, args.caseId),
    ]);
    const currentObjective = getCurrentObjective(objectives, progress);
    const completedIds = getCompletedObjectiveIdSet(progress);
    const unlockedIds = getUnlockedObjectiveIds(objectives, progress);

    const requestedObjective =
      args.objectiveSlug === undefined
        ? null
        : objectives.find((objective) => objective.slug === args.objectiveSlug) ?? null;
    const selectedObjective =
      requestedObjective && unlockedIds.has(requestedObjective._id.toString())
        ? requestedObjective
        : currentObjective;

    if (!selectedObjective) {
      throw new Error("NOT_FOUND");
    }

    return {
      objectiveId: selectedObjective._id,
      slug: selectedObjective.slug,
      title: selectedObjective.title,
      prompt: selectedObjective.prompt,
      order: selectedObjective.order,
      totalObjectives: objectives.length,
      unlockedObjectiveCount: objectives.filter((objective) =>
        unlockedIds.has(objective._id.toString()),
      ).length,
      isCurrent:
        currentObjective?._id.toString() === selectedObjective._id.toString(),
      isCompleted: completedIds.has(selectedObjective._id.toString()),
    };
  },
});
