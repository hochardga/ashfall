import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  appError,
  hashAnswer,
  normalizeAnswer,
  requireCurrentUser,
  uniqueObjectiveIds
} from "./lib";
import {
  getExistingCorrectSubmission,
  recordObjectiveSubmission
} from "./submissions";

const objectiveShape = {
  objectiveId: v.id("objectives"),
  order: v.number(),
  prompt: v.string(),
  slug: v.string(),
  title: v.string(),
  totalObjectives: v.number()
};

export const getCurrent = query({
  args: { caseId: v.id("cases") },
  returns: v.union(v.null(), v.object(objectiveShape)),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const progress = await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseId", (query) =>
        query.eq("userId", user._id).eq("caseId", args.caseId),
      )
      .unique();

    if (!progress?.currentObjectiveId) {
      return null;
    }

    const [currentObjective, allObjectives] = await Promise.all([
      ctx.db.get(progress.currentObjectiveId),
      ctx.db
        .query("objectives")
        .withIndex("by_caseId_order", (query) => query.eq("caseId", args.caseId))
        .collect()
    ]);

    if (!currentObjective) {
      return null;
    }

    return {
      objectiveId: currentObjective._id,
      order: currentObjective.order,
      prompt: currentObjective.prompt,
      slug: currentObjective.slug,
      title: currentObjective.title,
      totalObjectives: allObjectives.length
    };
  }
});

export const getBySlug = query({
  args: { caseId: v.id("cases"), objectiveSlug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      ...objectiveShape,
      isUnlocked: v.boolean()
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const [objective, progress, allObjectives] = await Promise.all([
      ctx.db
        .query("objectives")
        .withIndex("by_caseId_slug", (query) =>
          query.eq("caseId", args.caseId).eq("slug", args.objectiveSlug),
        )
        .unique(),
      ctx.db
        .query("caseProgress")
        .withIndex("by_userId_caseId", (query) =>
          query.eq("userId", user._id).eq("caseId", args.caseId),
        )
        .unique(),
      ctx.db
        .query("objectives")
        .withIndex("by_caseId_order", (query) => query.eq("caseId", args.caseId))
        .collect()
    ]);

    if (!objective) {
      return null;
    }

    const isUnlocked =
      objective.unlockType === "start" ||
      (objective.unlockObjectiveId !== undefined &&
        (progress?.completedObjectiveIds ?? []).includes(objective.unlockObjectiveId)) ||
      objective._id === progress?.currentObjectiveId;

    return {
      objectiveId: objective._id,
      order: objective.order,
      prompt: objective.prompt,
      slug: objective.slug,
      title: objective.title,
      totalObjectives: allObjectives.length,
      isUnlocked
    };
  }
});

export const submit = mutation({
  args: {
    answer: v.string(),
    caseId: v.id("cases"),
    objectiveId: v.id("objectives")
  },
  returns: v.object({
    caseSolved: v.boolean(),
    directorUpdateMarkdown: v.optional(v.string()),
    feedback: v.string(),
    isCorrect: v.boolean(),
    nextObjectiveId: v.optional(v.id("objectives")),
    nextObjectiveSlug: v.optional(v.string())
  }),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const [objective, progress, allObjectives] = await Promise.all([
      ctx.db.get(args.objectiveId),
      ctx.db
        .query("caseProgress")
        .withIndex("by_userId_caseId", (query) =>
          query.eq("userId", user._id).eq("caseId", args.caseId),
        )
        .unique(),
      ctx.db
        .query("objectives")
        .withIndex("by_caseId_order", (query) => query.eq("caseId", args.caseId))
        .collect()
    ]);

    if (!objective || objective.caseId !== args.caseId) {
      throw appError("NOT_FOUND", "That objective is not part of this case.");
    }

    if (!progress) {
      throw appError("INVALID_INPUT", "Start the case before submitting conclusions.");
    }

    if (progress.status === "solved") {
      return {
        caseSolved: true,
        directorUpdateMarkdown: objective.directorUpdateMarkdown,
        feedback: "Case already solved.",
        isCorrect: true,
        nextObjectiveId: undefined,
        nextObjectiveSlug: undefined
      };
    }

    if (progress.currentObjectiveId !== objective._id) {
      throw appError(
        "INVALID_INPUT",
        "Only the active objective can be submitted from this desk.",
      );
    }

    const normalizedAnswer = normalizeAnswer(args.answer);

    if (!normalizedAnswer) {
      throw appError("INVALID_INPUT", "Enter your conclusion before submitting.");
    }

    const existingCorrectSubmission = await getExistingCorrectSubmission(
      ctx,
      user._id,
      objective._id,
    );
    const unlockedNextObjective =
      allObjectives.find((candidate) => candidate.unlockObjectiveId === objective._id) ?? null;

    if (existingCorrectSubmission) {
      return {
        caseSolved: unlockedNextObjective === null,
        directorUpdateMarkdown: objective.directorUpdateMarkdown,
        feedback: "Objective already cleared.",
        isCorrect: true,
        nextObjectiveId: unlockedNextObjective?._id,
        nextObjectiveSlug: unlockedNextObjective?.slug
      };
    }

    const submittedHash = await hashAnswer(normalizedAnswer);
    const isCorrect = submittedHash === objective.expectedAnswerHash;

    await recordObjectiveSubmission(ctx, {
      answer: normalizedAnswer,
      caseId: args.caseId,
      isCorrect,
      objectiveId: objective._id,
      userId: user._id
    });

    if (!isCorrect) {
      return {
        caseSolved: false,
        directorUpdateMarkdown: undefined,
        feedback:
          "That conclusion does not reconcile the strongest cross-reference yet. Revisit the newest evidence and test the timeline again.",
        isCorrect: false,
        nextObjectiveId: undefined,
        nextObjectiveSlug: undefined
      };
    }

    const completedObjectiveIds = uniqueObjectiveIds([
      ...progress.completedObjectiveIds,
      objective._id
    ]);

    if (unlockedNextObjective) {
      await ctx.db.patch(progress._id, {
        completedObjectiveIds,
        currentObjectiveId: unlockedNextObjective._id,
        startedAt: progress.startedAt ?? Date.now(),
        status: "in_progress",
        updatedAt: Date.now()
      });

      return {
        caseSolved: false,
        directorUpdateMarkdown: objective.directorUpdateMarkdown,
        feedback: "Objective cleared.",
        isCorrect: true,
        nextObjectiveId: unlockedNextObjective._id,
        nextObjectiveSlug: unlockedNextObjective.slug
      };
    }

    await ctx.db.patch(progress._id, {
      completedObjectiveIds,
      currentObjectiveId: undefined,
      solvedAt: Date.now(),
      status: "solved",
      updatedAt: Date.now()
    });

    return {
      caseSolved: true,
      directorUpdateMarkdown: objective.directorUpdateMarkdown,
      feedback: "Case solved.",
      isCorrect: true,
      nextObjectiveId: undefined,
      nextObjectiveSlug: undefined
    };
  }
});
