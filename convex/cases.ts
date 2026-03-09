import { v } from "convex/values";
import {
  getCaseDefinition,
  getCaseStatus,
  isPremiumCaseLocked,
  matchesAcceptedAnswer,
} from "../src/lib/case-content";
import type { Doc } from "./_generated/dataModel";
import type { DatabaseReader, DatabaseWriter } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";

function getProgressSnapshot(progress: Doc<"caseProgress"> | null) {
  if (!progress) {
    return null;
  }

  return {
    completedObjectiveCount: progress.completedObjectiveCount,
    solvedAt: progress.solvedAt ?? null,
    status: progress.status,
  };
}

async function getProgressRecord(
  db: DatabaseReader | DatabaseWriter,
  userId: Doc<"users">["_id"],
  caseSlug: string,
) {
  return await db
    .query("caseProgress")
    .withIndex("by_userId_caseSlug", (q) => q.eq("userId", userId).eq("caseSlug", caseSlug))
    .unique();
}

export const listProgress = query({
  args: {},
  handler: async (ctx) => {
    const { userId } = await requireUser(ctx);

    return await ctx.db
      .query("caseProgress")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const getProgress = query({
  args: {
    caseSlug: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);

    return await ctx.db
      .query("caseProgress")
      .withIndex("by_userId_caseSlug", (q) => q.eq("userId", userId).eq("caseSlug", args.caseSlug))
      .unique();
  },
});

export const submitObjective = mutation({
  args: {
    caseSlug: v.string(),
    answer: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    const caseDefinition = getCaseDefinition(args.caseSlug);

    if (!caseDefinition) {
      throw new Error("NOT_FOUND");
    }

    const progress = await getProgressRecord(ctx.db, userId, args.caseSlug);
    const progressSnapshot = getProgressSnapshot(progress);
    const currentStatus = getCaseStatus(caseDefinition, progressSnapshot);

    if (currentStatus === "solved") {
      return {
        code: "CASE_SOLVED" as const,
        isCorrect: true,
        message: "This case is already solved.",
        ok: true,
      };
    }

    if (currentStatus === "ready_for_resolution") {
      return {
        code: "CASE_READY_FOR_RESOLUTION" as const,
        isCorrect: true,
        message: "All objectives are complete. Head to the resolution room.",
        ok: true,
      };
    }

    const currentObjectiveIndex = progress?.completedObjectiveCount ?? 0;
    const currentObjective = caseDefinition.objectives[currentObjectiveIndex];

    if (!currentObjective) {
      throw new Error("NOT_FOUND");
    }

    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    const hasActiveSubscription =
      subscription !== null &&
      (subscription.status === "active" ||
        subscription.status === "trialing" ||
        ((subscription.status === "past_due" ||
          subscription.status === "canceled") &&
          typeof subscription.currentPeriodEnd === "number" &&
          subscription.currentPeriodEnd > Date.now()));

    if (
      isPremiumCaseLocked(caseDefinition, progressSnapshot, hasActiveSubscription)
    ) {
      return {
        code: "PAYMENT_REQUIRED" as const,
        isCorrect: false,
        message: "Membership is required to unlock the rest of this case.",
        ok: false,
      };
    }

    if (!matchesAcceptedAnswer(args.answer, currentObjective.acceptedAnswers)) {
      return {
        code: "INCORRECT_ANSWER" as const,
        isCorrect: false,
        message:
          "That answer doesn’t line up with the unlocked evidence yet. Recheck the briefing notes and latest packet.",
        ok: false,
      };
    }

    const now = Date.now();
    const nextCompletedObjectiveCount = currentObjectiveIndex + 1;
    const nextStatus =
      nextCompletedObjectiveCount >= caseDefinition.objectives.length
        ? "ready_for_resolution"
        : "in_progress";

    if (progress) {
      await ctx.db.patch(progress._id, {
        completedObjectiveCount: nextCompletedObjectiveCount,
        lastObjectiveAnswer: args.answer.trim(),
        readyForResolutionAt:
          nextStatus === "ready_for_resolution" ? now : progress.readyForResolutionAt,
        status: nextStatus,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("caseProgress", {
        caseSlug: args.caseSlug,
        completedObjectiveCount: nextCompletedObjectiveCount,
        lastObjectiveAnswer: args.answer.trim(),
        readyForResolutionAt:
          nextStatus === "ready_for_resolution" ? now : undefined,
        startedAt: now,
        status: nextStatus,
        updatedAt: now,
        userId,
      });
    }

    return {
      code: "OBJECTIVE_COMPLETED" as const,
      currentObjectiveTitle: currentObjective.title,
      directorUpdate: currentObjective.directorUpdate,
      isCorrect: true,
      message: currentObjective.successFeedback,
      nextObjectiveTitle:
        caseDefinition.objectives[nextCompletedObjectiveCount]?.title ?? null,
      ok: true,
      readyForResolution: nextStatus === "ready_for_resolution",
    };
  },
});

export const solveCase = mutation({
  args: {
    caseSlug: v.string(),
    answer: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireUser(ctx);
    const caseDefinition = getCaseDefinition(args.caseSlug);

    if (!caseDefinition) {
      throw new Error("NOT_FOUND");
    }

    const progress = await getProgressRecord(ctx.db, userId, args.caseSlug);

    if (!progress || progress.completedObjectiveCount < caseDefinition.objectives.length) {
      throw new Error("RESOLUTION_LOCKED");
    }

    if (progress.status === "solved") {
      return {
        code: "ALREADY_SOLVED" as const,
        isCorrect: true,
        message: caseDefinition.resolution.successFeedback,
        ok: true,
      };
    }

    if (!matchesAcceptedAnswer(args.answer, caseDefinition.resolution.acceptedAnswers)) {
      return {
        code: "INCORRECT_RESOLUTION" as const,
        isCorrect: false,
        message:
          "The final accusation doesn’t fully connect the actor and objective yet. Tighten the through-line from the completed objectives.",
        ok: false,
      };
    }

    const now = Date.now();

    await ctx.db.patch(progress._id, {
      lastResolutionAnswer: args.answer.trim(),
      solvedAt: now,
      status: "solved",
      updatedAt: now,
    });

    return {
      code: "CASE_SOLVED" as const,
      debriefMarkdown: caseDefinition.resolution.debriefMarkdown,
      debriefTitle: caseDefinition.resolution.debriefTitle,
      isCorrect: true,
      message: caseDefinition.resolution.successFeedback,
      ok: true,
    };
  },
});
