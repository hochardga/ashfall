import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  appError,
  isProfileComplete,
  maybeCurrentUser,
  normalizeAlias,
  requireCurrentUser
} from "./lib";

const meReturnValue = v.union(
  v.null(),
  v.object({
    displayName: v.string(),
    email: v.string(),
    id: v.id("users"),
    investigatorAlias: v.string()
  }),
);

export const me = query({
  args: {},
  returns: meReturnValue,
  handler: async (ctx) => {
    const user = await maybeCurrentUser(ctx);

    if (!user || !isProfileComplete(user)) {
      return null;
    }

    return {
      id: user._id,
      displayName: user.displayName ?? user.name ?? "",
      email: user.email ?? "unknown@ashfall.local",
      investigatorAlias: user.investigatorAlias ?? user.alias ?? ""
    };
  }
});

export const getProfile = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      displayName: v.string(),
      email: v.optional(v.string()),
      id: v.id("users"),
      investigatorAlias: v.string(),
      isComplete: v.boolean()
    }),
  ),
  handler: async (ctx) => {
    const user = await maybeCurrentUser(ctx);

    if (!user) {
      return null;
    }

    return {
      id: user._id,
      displayName: user.displayName ?? user.name ?? "",
      email: user.email,
      investigatorAlias: user.investigatorAlias ?? user.alias ?? "",
      isComplete: isProfileComplete(user)
    };
  }
});

export const checkAliasAvailability = query({
  args: { investigatorAlias: v.string() },
  returns: v.object({
    isAvailable: v.boolean(),
    normalizedAlias: v.string(),
    reason: v.optional(v.string())
  }),
  handler: async (ctx, args) => {
    const user = await maybeCurrentUser(ctx);
    const normalizedAlias = normalizeAlias(args.investigatorAlias);

    if (normalizedAlias.length < 3) {
      return {
        normalizedAlias,
        isAvailable: false,
        reason: "Use at least 3 letters or numbers."
      };
    }

    if (normalizedAlias.length > 24) {
      return {
        normalizedAlias,
        isAvailable: false,
        reason: "Keep the alias under 24 characters."
      };
    }

    const collisions = await ctx.db
      .query("users")
      .filter((query) => query.eq(query.field("investigatorAlias"), normalizedAlias))
      .collect();

    const takenByOtherUser = collisions.some((collision) => collision._id !== user?._id);

    return {
      normalizedAlias,
      isAvailable: !takenByOtherUser,
      reason: takenByOtherUser ? "That alias is already on another desk." : undefined
    };
  }
});

export const completeOnboarding = mutation({
  args: {
    displayName: v.string(),
    investigatorAlias: v.string()
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const displayName = args.displayName.trim();
    const normalizedAlias = normalizeAlias(args.investigatorAlias);

    if (displayName.length < 2 || displayName.length > 60) {
      throw appError(
        "INVALID_INPUT",
        "Display name must be between 2 and 60 characters.",
      );
    }

    if (normalizedAlias.length < 3 || normalizedAlias.length > 24) {
      throw appError(
        "INVALID_INPUT",
        "Investigator alias must be between 3 and 24 characters.",
      );
    }

    const collisions = await ctx.db
      .query("users")
      .filter((query) => query.eq(query.field("investigatorAlias"), normalizedAlias))
      .collect();

    if (collisions.some((collision) => collision._id !== user._id)) {
      throw appError("INVALID_INPUT", "That investigator alias is already taken.");
    }

    await ctx.db.patch(user._id, {
      displayName,
      investigatorAlias: normalizedAlias,
      name: displayName,
      updatedAt: Date.now()
    });

    return user._id;
  }
});
