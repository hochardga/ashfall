import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

function normalizeAlias(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
}

export const viewer = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    return await ctx.db.get(userId);
  },
});

export const completeOnboarding = mutation({
  args: {
    displayName: v.string(),
    alias: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const displayName = args.displayName.trim();
    const alias = normalizeAlias(args.alias);

    if (!displayName) {
      throw new Error("Display name is required.");
    }

    if (!alias || alias.length < 3) {
      throw new Error("Alias must be at least 3 characters.");
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_alias", (q) => q.eq("alias", alias))
      .unique();

    if (existingUser && existingUser._id !== userId) {
      throw new Error("Alias is already taken.");
    }

    await ctx.db.patch(userId, {
      alias,
      name: displayName,
      onboardingCompleted: true,
      role: "member",
    });

    return await ctx.db.get(userId);
  },
});
