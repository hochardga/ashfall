import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export async function requireUser(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);

  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }

  const user = await ctx.db.get(userId);

  if (!user || !user.onboardingCompleted) {
    throw new Error("ONBOARDING_REQUIRED");
  }

  return {
    user,
    userId: userId as Id<"users">,
  };
}
