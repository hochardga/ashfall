import { v } from "convex/values";
import { mutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { hashAnswer } from "./lib";
import { launchCases } from "./launchCases";

export const seedLaunchCases = mutation({
  args: {},
  returns: v.object({
    caseCount: v.number(),
    evidenceCount: v.number(),
    objectiveCount: v.number()
  }),
  handler: async (ctx) => {
    let caseCount = 0;
    let objectiveCount = 0;
    let evidenceCount = 0;

    for (const caseSeed of launchCases) {
      const now = Date.now();
      const existingCase = await ctx.db
        .query("cases")
        .withIndex("by_slug", (query) => query.eq("slug", caseSeed.slug))
        .unique();

      let caseId = existingCase?._id;

      if (existingCase) {
        await ctx.db.patch(existingCase._id, {
          coverImageUrl: caseSeed.coverImageUrl,
          difficulty: caseSeed.difficulty,
          isPublished: true,
          sortOrder: caseSeed.sortOrder,
          synopsis: caseSeed.synopsis,
          title: caseSeed.title,
          updatedAt: now
        });

        const [oldObjectives, oldEvidence, oldProgress, oldSubmissions] = await Promise.all([
          ctx.db
            .query("objectives")
            .withIndex("by_caseId_order", (query) => query.eq("caseId", existingCase._id))
            .collect(),
          ctx.db
            .query("evidenceItems")
            .withIndex("by_caseId_sortOrder", (query) => query.eq("caseId", existingCase._id))
            .collect(),
          ctx.db
            .query("caseProgress")
            .filter((query) => query.eq(query.field("caseId"), existingCase._id))
            .collect(),
          ctx.db
            .query("objectiveSubmissions")
            .filter((query) => query.eq(query.field("caseId"), existingCase._id))
            .collect()
        ]);

        await Promise.all(oldSubmissions.map((submission) => ctx.db.delete(submission._id)));
        await Promise.all(oldProgress.map((progress) => ctx.db.delete(progress._id)));
        await Promise.all(oldEvidence.map((item) => ctx.db.delete(item._id)));
        await Promise.all(oldObjectives.map((objective) => ctx.db.delete(objective._id)));
      } else {
        caseId = await ctx.db.insert("cases", {
          coverImageUrl: caseSeed.coverImageUrl,
          createdAt: now,
          difficulty: caseSeed.difficulty,
          isPublished: true,
          slug: caseSeed.slug,
          sortOrder: caseSeed.sortOrder,
          synopsis: caseSeed.synopsis,
          title: caseSeed.title,
          updatedAt: now
        });
      }

      if (!caseId) {
        continue;
      }

      caseCount += 1;

      const objectiveIdBySlug = new Map<string, Id<"objectives">>();

      for (const objectiveSeed of caseSeed.objectives) {
        const objectiveId = await ctx.db.insert("objectives", {
          caseId,
          createdAt: now,
          directorUpdateMarkdown: objectiveSeed.directorUpdateMarkdown,
          expectedAnswerHash: await hashAnswer(objectiveSeed.answer),
          order: objectiveSeed.order,
          prompt: objectiveSeed.prompt,
          slug: objectiveSeed.slug,
          title: objectiveSeed.title,
          unlockObjectiveId: undefined,
          unlockType: objectiveSeed.unlockType,
          updatedAt: now
        });

        objectiveIdBySlug.set(objectiveSeed.slug, objectiveId);
        objectiveCount += 1;
      }

      for (const objectiveSeed of caseSeed.objectives) {
        if (!objectiveSeed.unlockObjectiveSlug) {
          continue;
        }

        const objectiveId = objectiveIdBySlug.get(objectiveSeed.slug);
        const unlockObjectiveId = objectiveIdBySlug.get(objectiveSeed.unlockObjectiveSlug);

        if (objectiveId && unlockObjectiveId) {
          await ctx.db.patch(objectiveId, { unlockObjectiveId });
        }
      }

      for (const evidenceSeed of caseSeed.evidence) {
        await ctx.db.insert("evidenceItems", {
          bodyMarkdown: evidenceSeed.bodyMarkdown,
          caseId,
          createdAt: now,
          evidenceType: evidenceSeed.evidenceType,
          fileStorageId: undefined,
          objectiveId: evidenceSeed.objectiveSlug
            ? objectiveIdBySlug.get(evidenceSeed.objectiveSlug)
            : undefined,
          slug: evidenceSeed.slug,
          sortOrder: evidenceSeed.sortOrder,
          title: evidenceSeed.title,
          updatedAt: now
        });
        evidenceCount += 1;
      }
    }

    return {
      caseCount,
      evidenceCount,
      objectiveCount
    };
  }
});
