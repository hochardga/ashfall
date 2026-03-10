import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { appError, maybeCurrentUser, requireCurrentUser } from "./lib";

const statusValidator = v.union(
  v.literal("not_started"),
  v.literal("in_progress"),
  v.literal("solved"),
);

export const listForUser = query({
  args: {},
  returns: v.array(
    v.object({
      caseId: v.id("cases"),
      completedObjectives: v.number(),
      coverImageUrl: v.optional(v.string()),
      currentObjectiveSlug: v.optional(v.string()),
      difficulty: v.union(v.literal("standard"), v.literal("advanced")),
      slug: v.string(),
      status: statusValidator,
      synopsis: v.string(),
      title: v.string(),
      totalObjectives: v.number()
    }),
  ),
  handler: async (ctx) => {
    const user = await maybeCurrentUser(ctx);
    const cases = await ctx.db
      .query("cases")
      .withIndex("by_isPublished_sortOrder", (query) => query.eq("isPublished", true))
      .collect();

    const progressRecords = user
      ? (
          await Promise.all([
            ctx.db
              .query("caseProgress")
              .withIndex("by_userId_status", (query) =>
                query.eq("userId", user._id).eq("status", "in_progress"),
              )
              .collect(),
            ctx.db
              .query("caseProgress")
              .withIndex("by_userId_status", (query) =>
                query.eq("userId", user._id).eq("status", "solved"),
              )
              .collect()
          ])
        ).flat()
      : [];

    const progressByCaseId = new Map(progressRecords.map((record) => [record.caseId, record]));

    return Promise.all(
      cases.map(async (caseRecord) => {
        const progress = progressByCaseId.get(caseRecord._id);
        const currentObjective =
          progress?.currentObjectiveId ? await ctx.db.get(progress.currentObjectiveId) : null;
        const objectiveCount = (
          await ctx.db
            .query("objectives")
            .withIndex("by_caseId_order", (query) => query.eq("caseId", caseRecord._id))
            .collect()
        ).length;

        return {
          caseId: caseRecord._id,
          completedObjectives: progress?.completedObjectiveIds.length ?? 0,
          coverImageUrl: caseRecord.coverImageUrl,
          currentObjectiveSlug: currentObjective?.slug,
          difficulty: caseRecord.difficulty,
          slug: caseRecord.slug,
          status: progress?.status ?? "not_started",
          synopsis: caseRecord.synopsis,
          title: caseRecord.title,
          totalObjectives: objectiveCount
        };
      }),
    );
  }
});

export const start = mutation({
  args: { caseSlug: v.string() },
  returns: v.object({
    caseId: v.id("cases"),
    currentObjectiveId: v.id("objectives"),
    currentObjectiveSlug: v.string()
  }),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const caseRecord = await ctx.db
      .query("cases")
      .withIndex("by_slug", (query) => query.eq("slug", args.caseSlug))
      .unique();

    if (!caseRecord || !caseRecord.isPublished) {
      throw appError("NOT_FOUND", "That case is not available.");
    }

    const firstObjective = await ctx.db
      .query("objectives")
      .withIndex("by_caseId_order", (query) => query.eq("caseId", caseRecord._id))
      .first();

    if (!firstObjective) {
      throw appError("NOT_FOUND", "This case does not have a live objective chain yet.");
    }

    const existingProgress = await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseId", (query) =>
        query.eq("userId", user._id).eq("caseId", caseRecord._id),
      )
      .unique();

    const currentObjective =
      existingProgress?.currentObjectiveId
        ? await ctx.db.get(existingProgress.currentObjectiveId)
        : firstObjective;

    if (!existingProgress) {
      await ctx.db.insert("caseProgress", {
        caseId: caseRecord._id,
        completedObjectiveIds: [],
        currentObjectiveId: firstObjective._id,
        startedAt: Date.now(),
        status: "in_progress",
        updatedAt: Date.now(),
        userId: user._id
      });
    } else if (existingProgress.status === "not_started") {
      await ctx.db.patch(existingProgress._id, {
        currentObjectiveId: firstObjective._id,
        startedAt: existingProgress.startedAt ?? Date.now(),
        status: "in_progress",
        updatedAt: Date.now()
      });
    }

    return {
      caseId: caseRecord._id,
      currentObjectiveId: currentObjective?._id ?? firstObjective._id,
      currentObjectiveSlug: currentObjective?.slug ?? firstObjective.slug
    };
  }
});

export const getBySlug = query({
  args: { caseSlug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      caseId: v.id("cases"),
      completedObjectiveIds: v.array(v.id("objectives")),
      coverImageUrl: v.optional(v.string()),
      currentObjectiveId: v.optional(v.id("objectives")),
      currentObjectiveSlug: v.optional(v.string()),
      difficulty: v.union(v.literal("standard"), v.literal("advanced")),
      slug: v.string(),
      status: statusValidator,
      synopsis: v.string(),
      title: v.string(),
      totalObjectives: v.number(),
      unlockedObjectiveSlugs: v.array(v.string())
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const caseRecord = await ctx.db
      .query("cases")
      .withIndex("by_slug", (query) => query.eq("slug", args.caseSlug))
      .unique();

    if (!caseRecord || !caseRecord.isPublished) {
      return null;
    }

    const objectives = await ctx.db
      .query("objectives")
      .withIndex("by_caseId_order", (query) => query.eq("caseId", caseRecord._id))
      .collect();
    const progress = await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseId", (query) =>
        query.eq("userId", user._id).eq("caseId", caseRecord._id),
      )
      .unique();
    const completedIds = progress?.completedObjectiveIds ?? [];
    const currentObjective =
      progress?.currentObjectiveId ? await ctx.db.get(progress.currentObjectiveId) : null;

    const unlockedObjectiveSlugs = objectives
      .filter(
        (objective) =>
          objective.unlockType === "start" ||
          (objective.unlockObjectiveId !== undefined &&
            completedIds.includes(objective.unlockObjectiveId)) ||
          objective._id === progress?.currentObjectiveId,
      )
      .map((objective) => objective.slug);

    return {
      caseId: caseRecord._id,
      completedObjectiveIds: completedIds,
      coverImageUrl: caseRecord.coverImageUrl,
      currentObjectiveId: progress?.currentObjectiveId,
      currentObjectiveSlug: currentObjective?.slug,
      difficulty: caseRecord.difficulty,
      slug: caseRecord.slug,
      status: progress?.status ?? "not_started",
      synopsis: caseRecord.synopsis,
      title: caseRecord.title,
      totalObjectives: objectives.length,
      unlockedObjectiveSlugs
    };
  }
});

export const getResolutionBySlug = query({
  args: { caseSlug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      caseId: v.id("cases"),
      completedObjectives: v.number(),
      directorUpdateMarkdown: v.optional(v.string()),
      slug: v.string(),
      solvedAt: v.optional(v.number()),
      status: statusValidator,
      synopsis: v.string(),
      title: v.string(),
      totalObjectives: v.number()
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const caseRecord = await ctx.db
      .query("cases")
      .withIndex("by_slug", (query) => query.eq("slug", args.caseSlug))
      .unique();

    if (!caseRecord || !caseRecord.isPublished) {
      return null;
    }

    const objectives = await ctx.db
      .query("objectives")
      .withIndex("by_caseId_order", (query) => query.eq("caseId", caseRecord._id))
      .collect();
    const progress = await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseId", (query) =>
        query.eq("userId", user._id).eq("caseId", caseRecord._id),
      )
      .unique();
    const finalObjective = objectives.at(-1);

    return {
      caseId: caseRecord._id,
      completedObjectives: progress?.completedObjectiveIds.length ?? 0,
      directorUpdateMarkdown:
        progress?.status === "solved" ? finalObjective?.directorUpdateMarkdown : undefined,
      slug: caseRecord.slug,
      solvedAt: progress?.solvedAt,
      status: progress?.status ?? "not_started",
      synopsis: caseRecord.synopsis,
      title: caseRecord.title,
      totalObjectives: objectives.length
    };
  }
});
