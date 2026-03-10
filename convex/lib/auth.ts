import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type ViewerCtx = MutationCtx | QueryCtx;

export async function getViewerUser(
  ctx: ViewerCtx,
): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return null;
  }

  return await ctx.db.get(userId);
}

export async function requireViewerUser(ctx: ViewerCtx): Promise<Doc<"users">> {
  const user = await getViewerUser(ctx);
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}
