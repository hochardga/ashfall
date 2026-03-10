import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";

export async function listObjectiveSubmissions(
  ctx: MutationCtx,
  userId: Id<"users">,
  objectiveId: Id<"objectives">,
) {
  return ctx.db
    .query("objectiveSubmissions")
    .withIndex("by_userId_objectiveId", (query) =>
      query.eq("userId", userId).eq("objectiveId", objectiveId),
    )
    .collect();
}

export async function getExistingCorrectSubmission(
  ctx: MutationCtx,
  userId: Id<"users">,
  objectiveId: Id<"objectives">,
) {
  const submissions = await listObjectiveSubmissions(ctx, userId, objectiveId);
  return submissions.find((submission) => submission.isCorrect) ?? null;
}

export async function recordObjectiveSubmission(
  ctx: MutationCtx,
  args: {
    answer: string;
    caseId: Id<"cases">;
    isCorrect: boolean;
    objectiveId: Id<"objectives">;
    userId: Id<"users">;
  },
) {
  return ctx.db.insert("objectiveSubmissions", {
    ...args,
    submittedAt: Date.now()
  });
}
