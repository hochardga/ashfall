import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCaseProgressForUser,
  getCompletedObjectiveIdSet,
  getCurrentObjective,
  hasMissingCurrentObjective,
  getObjectivesForCase,
  getUnlockedObjectiveIds,
} from "./lib/caseState";
import { requireViewerUser } from "./lib/auth";

export const listForUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireViewerUser(ctx);
    const [publishedCases, progressRows] = await Promise.all([
      ctx.db
        .query("cases")
        .withIndex("by_isPublished_sortOrder", (q) => q.eq("isPublished", true))
        .collect(),
      ctx.db
        .query("caseProgress")
        .withIndex("by_userId_status", (q) => q.eq("userId", user._id))
        .collect(),
    ]);

    const progressByCaseId = new Map(
      progressRows.map((progress) => [progress.caseId.toString(), progress]),
    );

    const objectivesPerCase = await Promise.all(
      publishedCases.map((caseDocument) => getObjectivesForCase(ctx.db, caseDocument._id)),
    );

    return publishedCases.map((caseDocument, index) => {
      const objectives = objectivesPerCase[index];
      const progress = progressByCaseId.get(caseDocument._id.toString()) ?? null;
      const currentObjective = getCurrentObjective(objectives, progress);

      return {
        caseId: caseDocument._id,
        slug: caseDocument.slug,
        title: caseDocument.title,
        synopsis: caseDocument.synopsis,
        difficulty: caseDocument.difficulty,
        coverImageUrl: caseDocument.coverImageUrl,
        status: progress?.status ?? "not_started",
        currentObjectiveId: currentObjective?._id,
        currentObjectiveSlug: currentObjective?.slug,
        currentObjectiveTitle: currentObjective?.title,
        completedObjectives: progress?.completedObjectiveIds.length ?? 0,
        totalObjectives: objectives.length,
      };
    });
  },
});

export const start = mutation({
  args: { caseSlug: v.string() },
  handler: async (ctx, args) => {
    const user = await requireViewerUser(ctx);
    const caseDocument = await ctx.db
      .query("cases")
      .withIndex("by_slug", (q) => q.eq("slug", args.caseSlug))
      .unique();

    if (!caseDocument || !caseDocument.isPublished) {
      throw new Error("NOT_FOUND");
    }

    const [progress, objectives] = await Promise.all([
      getCaseProgressForUser(ctx.db, user._id, caseDocument._id),
      getObjectivesForCase(ctx.db, caseDocument._id),
    ]);
    const firstObjective = objectives[0];

    if (!firstObjective) {
      throw new Error("NOT_FOUND");
    }

    const now = Date.now();

    if (!progress) {
      await ctx.db.insert("caseProgress", {
        userId: user._id,
        caseId: caseDocument._id,
        status: "in_progress",
        currentObjectiveId: firstObjective._id,
        completedObjectiveIds: [],
        startedAt: now,
        updatedAt: now,
      });
    } else if (progress.status === "not_started" || !progress.currentObjectiveId) {
      await ctx.db.patch(progress._id, {
        status: "in_progress",
        currentObjectiveId: firstObjective._id,
        startedAt: progress.startedAt ?? now,
        updatedAt: now,
      });
    }

    const currentObjective = progress?.currentObjectiveId
      ? objectives.find(
          (objective) =>
            objective._id.toString() === progress.currentObjectiveId?.toString(),
        ) ?? firstObjective
      : firstObjective;

    return {
      caseId: caseDocument._id,
      currentObjectiveId: currentObjective._id,
      currentObjectiveSlug: currentObjective.slug,
    };
  },
});

export const getBySlug = query({
  args: { caseSlug: v.string() },
  handler: async (ctx, args) => {
    const user = await requireViewerUser(ctx);
    const caseDocument = await ctx.db
      .query("cases")
      .withIndex("by_slug", (q) => q.eq("slug", args.caseSlug))
      .unique();

    if (!caseDocument || !caseDocument.isPublished) {
      throw new Error("NOT_FOUND");
    }

    const [progress, objectives] = await Promise.all([
      getCaseProgressForUser(ctx.db, user._id, caseDocument._id),
      getObjectivesForCase(ctx.db, caseDocument._id),
    ]);
    const currentObjective = getCurrentObjective(objectives, progress);
    const completedIds = getCompletedObjectiveIdSet(progress);
    const unlockedIds = getUnlockedObjectiveIds(objectives, progress);
    const missingCurrentObjective = hasMissingCurrentObjective(
      objectives,
      progress,
    );

    return {
      caseId: caseDocument._id,
      slug: caseDocument.slug,
      title: caseDocument.title,
      synopsis: caseDocument.synopsis,
      difficulty: caseDocument.difficulty,
      coverImageUrl: caseDocument.coverImageUrl,
      status: progress?.status ?? "not_started",
      currentObjectiveId: currentObjective?._id,
      currentObjectiveSlug: currentObjective?.slug ?? null,
      startedAt: progress?.startedAt ?? null,
      solvedAt: progress?.solvedAt ?? null,
      stateIssue: missingCurrentObjective
        ? "Your active objective is unavailable. Contact support@ashfallcollective.com."
        : null,
      objectives: objectives.map((objective) => ({
        objectiveId: objective._id,
        slug: objective.slug,
        title: objective.title,
        order: objective.order,
        isCompleted: completedIds.has(objective._id.toString()),
        isCurrent:
          currentObjective?._id.toString() === objective._id.toString(),
        isUnlocked: unlockedIds.has(objective._id.toString()),
      })),
    };
  },
});
