import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { DatabaseReader, DatabaseWriter } from "./_generated/server";
import { internalMutation, internalQuery, query } from "./_generated/server";
import { requireUser } from "./lib/auth";

const LIVE_ACCESS_STATUSES = new Set(["active", "trialing"]);
const GRACE_PERIOD_STATUSES = new Set(["past_due", "canceled"]);

function hasActiveSubscriptionRecord(
  subscription:
    | {
        cancelAtPeriodEnd?: boolean;
        currentPeriodEnd?: number;
        status: string;
      }
    | null
    | undefined,
) {
  if (!subscription) {
    return false;
  }

  if (LIVE_ACCESS_STATUSES.has(subscription.status)) {
    return true;
  }

  if (
    GRACE_PERIOD_STATUSES.has(subscription.status) &&
    typeof subscription.currentPeriodEnd === "number"
  ) {
    return subscription.currentPeriodEnd > Date.now();
  }

  return false;
}

function getResolvedPlan(plan?: string | null) {
  if (plan === "monthly" || plan === "annual") {
    return plan;
  }

  return undefined;
}

async function getSubscriptionForUserId(
  db: DatabaseReader | DatabaseWriter,
  userId: Id<"users">,
) {
  return await db
    .query("subscriptions")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
}

async function resolveUserId(
  db: DatabaseReader | DatabaseWriter,
  args: {
    externalUserId?: string;
    polarCustomerId?: string;
    polarSubscriptionId?: string;
  },
) {
  if (args.externalUserId) {
    const existingUser = await db.get(args.externalUserId as Id<"users">);

    if (existingUser) {
      return args.externalUserId as Id<"users">;
    }
  }

  if (args.polarSubscriptionId) {
    const subscription = await db
      .query("subscriptions")
      .withIndex("by_polarSubscriptionId", (q) =>
        q.eq("polarSubscriptionId", args.polarSubscriptionId),
      )
      .unique();

    if (subscription) {
      return subscription.userId;
    }
  }

  if (args.polarCustomerId) {
    const subscription = await db
      .query("subscriptions")
      .withIndex("by_polarCustomerId", (q) =>
        q.eq("polarCustomerId", args.polarCustomerId),
      )
      .unique();

    if (subscription) {
      return subscription.userId;
    }
  }

  return null;
}

export const getEntitlement = query({
  args: {},
  handler: async (ctx) => {
    const { userId } = await requireUser(ctx);
    const subscription = await getSubscriptionForUserId(ctx.db, userId);

    return {
      cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd ?? false,
      checkoutStatus: subscription?.checkoutStatus ?? null,
      currentPeriodEnd: subscription?.currentPeriodEnd ?? null,
      hasActiveSubscription: hasActiveSubscriptionRecord(subscription),
      plan: subscription?.plan ?? null,
      polarCustomerId: subscription?.polarCustomerId ?? null,
      status: subscription?.status ?? "inactive",
    };
  },
});

export const getCurrentForUser = internalQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await getSubscriptionForUserId(ctx.db, args.userId);
  },
});

export const recordCheckoutSession = internalMutation({
  args: {
    checkoutId: v.string(),
    checkoutStatus: v.string(),
    plan: v.union(v.literal("monthly"), v.literal("annual")),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const subscription = await getSubscriptionForUserId(ctx.db, args.userId);

    if (subscription) {
      await ctx.db.patch(subscription._id, {
        checkoutId: args.checkoutId,
        checkoutStatus: args.checkoutStatus,
        plan: args.plan,
        updatedAt: now,
      });

      return subscription._id;
    }

    return await ctx.db.insert("subscriptions", {
      checkoutId: args.checkoutId,
      checkoutStatus: args.checkoutStatus,
      createdAt: now,
      plan: args.plan,
      status: "inactive",
      updatedAt: now,
      userId: args.userId,
    });
  },
});

export const applyPolarState = internalMutation({
  args: {
    cancelAtPeriodEnd: v.optional(v.boolean()),
    checkoutId: v.optional(v.string()),
    checkoutStatus: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.number()),
    endedAt: v.optional(v.number()),
    eventOccurredAt: v.number(),
    externalUserId: v.optional(v.string()),
    plan: v.optional(v.union(v.literal("monthly"), v.literal("annual"))),
    polarCustomerId: v.optional(v.string()),
    polarProductId: v.optional(v.string()),
    polarSubscriptionId: v.optional(v.string()),
    startedAt: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("inactive"),
        v.literal("incomplete"),
        v.literal("incomplete_expired"),
        v.literal("trialing"),
        v.literal("active"),
        v.literal("past_due"),
        v.literal("canceled"),
        v.literal("unpaid"),
        v.literal("revoked"),
      ),
    ),
    trialEndsAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await resolveUserId(ctx.db, {
      externalUserId: args.externalUserId,
      polarCustomerId: args.polarCustomerId,
      polarSubscriptionId: args.polarSubscriptionId,
    });

    if (!userId) {
      return {
        afterStatus: null,
        beforeStatus: null,
        detail: "No matching user found for webhook payload.",
        subscriptionId: null,
        userId: null,
      };
    }

    const now = Date.now();
    const subscription = await getSubscriptionForUserId(ctx.db, userId);
    const nextPlan = getResolvedPlan(args.plan);
    const nextStatus = args.status ?? subscription?.status ?? "inactive";

    if (subscription) {
      await ctx.db.patch(subscription._id, {
        cancelAtPeriodEnd:
          args.cancelAtPeriodEnd ?? subscription.cancelAtPeriodEnd,
        checkoutId: args.checkoutId ?? subscription.checkoutId,
        checkoutStatus: args.checkoutStatus ?? subscription.checkoutStatus,
        currentPeriodEnd: args.currentPeriodEnd ?? subscription.currentPeriodEnd,
        endedAt: args.endedAt ?? subscription.endedAt,
        latestEventAt: args.eventOccurredAt,
        plan: nextPlan ?? subscription.plan,
        polarCustomerId: args.polarCustomerId ?? subscription.polarCustomerId,
        polarProductId: args.polarProductId ?? subscription.polarProductId,
        polarSubscriptionId:
          args.polarSubscriptionId ?? subscription.polarSubscriptionId,
        startedAt: args.startedAt ?? subscription.startedAt,
        status: nextStatus,
        trialEndsAt: args.trialEndsAt ?? subscription.trialEndsAt,
        updatedAt: now,
      });

      return {
        afterStatus: nextStatus,
        beforeStatus: subscription.status,
        detail: "Subscription state updated from Polar event.",
        subscriptionId: subscription._id,
        userId,
      };
    }

    const subscriptionId = await ctx.db.insert("subscriptions", {
      checkoutId: args.checkoutId,
      checkoutStatus: args.checkoutStatus,
      cancelAtPeriodEnd: args.cancelAtPeriodEnd,
      createdAt: now,
      currentPeriodEnd: args.currentPeriodEnd,
      endedAt: args.endedAt,
      latestEventAt: args.eventOccurredAt,
      plan: nextPlan,
      polarCustomerId: args.polarCustomerId,
      polarProductId: args.polarProductId,
      polarSubscriptionId: args.polarSubscriptionId,
      startedAt: args.startedAt,
      status: nextStatus,
      trialEndsAt: args.trialEndsAt,
      updatedAt: now,
      userId,
    });

    return {
      afterStatus: nextStatus,
      beforeStatus: null,
      detail: "Subscription state created from Polar event.",
      subscriptionId,
      userId,
    };
  },
});
