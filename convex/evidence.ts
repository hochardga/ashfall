import { v } from "convex/values";
import { query } from "./_generated/server";
import { appError, buildEvidenceAssetUrl, requireCurrentUser } from "./lib";

export const listForCase = query({
  args: {
    caseId: v.id("cases"),
    objectiveId: v.optional(v.id("objectives"))
  },
  returns: v.array(
    v.object({
      bodyMarkdown: v.optional(v.string()),
      evidenceType: v.union(
        v.literal("document"),
        v.literal("transcript"),
        v.literal("photo"),
      ),
      fileUrl: v.optional(v.string()),
      id: v.id("evidenceItems"),
      objectiveId: v.optional(v.id("objectives")),
      slug: v.string(),
      title: v.string()
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const caseRecord = await ctx.db.get(args.caseId);

    if (!caseRecord) {
      throw appError("NOT_FOUND", "The requested case could not be loaded.");
    }

    const progress = await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseId", (query) =>
        query.eq("userId", user._id).eq("caseId", args.caseId),
      )
      .unique();

    const unlockedObjectiveIds = [
      ...(progress?.completedObjectiveIds ?? []),
      ...(progress?.currentObjectiveId ? [progress.currentObjectiveId] : [])
    ];

    const evidence = await ctx.db
      .query("evidenceItems")
      .withIndex("by_caseId_sortOrder", (query) => query.eq("caseId", args.caseId))
      .collect();

    return evidence
      .filter(
        (item) =>
          item.objectiveId === undefined || unlockedObjectiveIds.includes(item.objectiveId),
      )
      .map((item) => ({
        id: item._id,
        slug: item.slug,
        title: item.title,
        objectiveId: item.objectiveId,
        evidenceType: item.evidenceType,
        bodyMarkdown: item.bodyMarkdown,
        fileUrl:
          item.evidenceType === "photo"
            ? buildEvidenceAssetUrl(caseRecord.slug, item.slug)
            : undefined
      }));
  }
});
