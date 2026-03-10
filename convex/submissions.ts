import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation } from "./_generated/server";
import {
  getCaseProgressForUser,
  getCurrentObjective,
  getNextObjective,
  getObjectivesForCase,
} from "./lib/caseState";
import { requireViewerUser } from "./lib/auth";
import { doesAnswerMatch } from "./lib/investigation";

export const submitObjective = mutation({
  args: {
    caseId: v.id("cases"),
    objectiveId: v.id("objectives"),
    answer: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireViewerUser(ctx);
    const caseDocument = await ctx.db.get(args.caseId);
    const objective = await ctx.db.get(args.objectiveId);

    if (!caseDocument || !caseDocument.isPublished || !objective) {
      throw new Error("NOT_FOUND");
    }

    if (objective.caseId.toString() !== caseDocument._id.toString()) {
      throw new Error("INVALID_INPUT");
    }

    const [progress, objectives, existingSubmissions] = await Promise.all([
      getCaseProgressForUser(ctx.db, user._id, caseDocument._id),
      getObjectivesForCase(ctx.db, caseDocument._id),
      ctx.db
        .query("objectiveSubmissions")
        .withIndex("by_userId_objectiveId", (q) =>
          q.eq("userId", user._id).eq("objectiveId", objective._id),
        )
        .collect(),
    ]);
    const currentObjective = getCurrentObjective(objectives, progress);

    if (!currentObjective || currentObjective._id.toString() !== objective._id.toString()) {
      return {
        isCorrect: false,
        caseSolved: false,
        feedback:
          "That objective is no longer active. Refresh the case file to continue from the current lead.",
      };
    }

    const answer = args.answer.trim();
    if (!answer) {
      return {
        isCorrect: false,
        caseSolved: false,
        feedback: "Enter a conclusion before submitting it to the director.",
      };
    }

    const nextObjective = getNextObjective(objectives, objective._id);
    const existingCorrectSubmission = existingSubmissions.find(
      (submission) => submission.isCorrect,
    );

    if (existingCorrectSubmission) {
      return {
        isCorrect: true,
        nextObjectiveId: nextObjective?._id,
        nextObjectiveSlug: nextObjective?.slug,
        directorUpdateMarkdown: objective.directorUpdateMarkdown,
        caseSolved: !nextObjective,
      };
    }

    const isCorrect = doesAnswerMatch(objective.expectedAnswerHash, answer);
    const now = Date.now();

    if (!isCorrect) {
      await ctx.db.insert("objectiveSubmissions", {
        userId: user._id,
        caseId: caseDocument._id,
        objectiveId: objective._id,
        answer,
        isCorrect: false,
        submittedAt: now,
      });

      return {
        isCorrect: false,
        caseSolved: false,
        feedback:
          "Not enough yet. Revisit the latest evidence and look for the detail that directly closes the objective.",
      };
    }

    await ctx.db.insert("objectiveSubmissions", {
      userId: user._id,
      caseId: caseDocument._id,
      objectiveId: objective._id,
      answer,
      isCorrect: true,
      submittedAt: now,
    });

    const completedObjectiveIds = Array.from(
      new Set([...(progress?.completedObjectiveIds ?? []), objective._id]),
    ) as Id<"objectives">[];

    if (progress) {
      await ctx.db.patch(progress._id, {
        status: nextObjective ? "in_progress" : "solved",
        currentObjectiveId: nextObjective?._id,
        completedObjectiveIds,
        startedAt: progress.startedAt ?? now,
        solvedAt: nextObjective ? undefined : now,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("caseProgress", {
        userId: user._id,
        caseId: caseDocument._id,
        status: nextObjective ? "in_progress" : "solved",
        currentObjectiveId: nextObjective?._id,
        completedObjectiveIds,
        startedAt: now,
        solvedAt: nextObjective ? undefined : now,
        updatedAt: now,
      });
    }

    return {
      isCorrect: true,
      nextObjectiveId: nextObjective?._id,
      nextObjectiveSlug: nextObjective?.slug,
      directorUpdateMarkdown: objective.directorUpdateMarkdown,
      caseSolved: !nextObjective,
    };
  },
});
