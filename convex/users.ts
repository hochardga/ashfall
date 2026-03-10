import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

import { normalizeInvestigatorAlias } from "./lib/investigation";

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

export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db.get(userId);
    if (!user || !user.onboardingCompleted || !user.email) {
      return null;
    }

    return {
      id: user._id,
      displayName: user.displayName || user.name || user.email,
      investigatorAlias:
        user.investigatorAlias ||
        normalizeInvestigatorAlias(user.displayName || user.email),
      email: user.email,
    };
  },
});

export const completeOnboarding = mutation({
  args: {
    displayName: v.string(),
    investigatorAlias: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const currentUser = await ctx.db.get(userId);
    if (!currentUser) {
      throw new Error("UNAUTHORIZED");
    }

    const displayName = args.displayName.trim();
    const investigatorAlias = normalizeInvestigatorAlias(
      args.investigatorAlias,
    );
    const now = Date.now();

    if (!displayName) {
      return { ok: false as const, error: "Display name is required." };
    }

    if (!investigatorAlias || investigatorAlias.length < 3) {
      return { ok: false as const, error: "Alias must be at least 3 characters." };
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_investigatorAlias", (q) =>
        q.eq("investigatorAlias", investigatorAlias),
      )
      .unique();

    if (existingUser && existingUser._id !== userId) {
      return { ok: false as const, error: "Alias is already taken." };
    }

    await ctx.db.patch(userId, {
      authUserId: String(userId),
      displayName,
      investigatorAlias,
      createdAt: currentUser.createdAt || now,
      name: displayName,
      onboardingCompleted: true,
      role: "member",
      updatedAt: now,
    });

    return { ok: true as const, userId };
  },
});
