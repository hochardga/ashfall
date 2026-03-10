import { v } from "convex/values";
import { query } from "./_generated/server";
import {
  getCaseProgressForUser,
  getCurrentObjective,
  getObjectivesForCase,
  getUnlockedObjectiveIds,
} from "./lib/caseState";
import { requireViewerUser } from "./lib/auth";
import { getPhotoAssetUrl } from "./lib/investigation";

export const listForCase = query({
  args: {
    caseId: v.id("cases"),
    objectiveId: v.optional(v.id("objectives")),
  },
  handler: async (ctx, args) => {
    const user = await requireViewerUser(ctx);
    const caseDocument = await ctx.db.get(args.caseId);

    if (!caseDocument || !caseDocument.isPublished) {
      throw new Error("NOT_FOUND");
    }

    const [progress, objectives, evidenceItems] = await Promise.all([
      getCaseProgressForUser(ctx.db, user._id, args.caseId),
      getObjectivesForCase(ctx.db, args.caseId),
      ctx.db
        .query("evidenceItems")
        .withIndex("by_caseId_sortOrder", (q) => q.eq("caseId", args.caseId))
        .collect(),
    ]);

    const currentObjective = getCurrentObjective(objectives, progress);
    const unlockedObjectiveIds = getUnlockedObjectiveIds(objectives, progress);
    const selectedObjectiveId =
      args.objectiveId?.toString() ?? currentObjective?._id.toString();

    const unlockedEvidence = evidenceItems.filter((item) => {
      if (!item.objectiveId) {
        return true;
      }

      return unlockedObjectiveIds.has(item.objectiveId.toString());
    });

    return await Promise.all(
      unlockedEvidence.map(async (item) => ({
        id: item._id,
        slug: item.slug,
        title: item.title,
        evidenceType: item.evidenceType,
        bodyMarkdown: item.bodyMarkdown,
        fileUrl: item.fileStorageId
          ? await ctx.storage.getUrl(item.fileStorageId)
          : item.evidenceType === "photo"
            ? getPhotoAssetUrl(item.slug)
            : undefined,
        isHighlighted:
          item.objectiveId?.toString() === selectedObjectiveId ||
          (!item.objectiveId &&
            currentObjective?._id.toString() === selectedObjectiveId),
      })),
    );
  },
});
