import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

export const getByEventId = internalQuery({
  args: {
    eventId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subscriptionEvents")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.eventId))
      .unique();
  },
});

export const beginProcessing = internalMutation({
  args: {
    eventId: v.string(),
    occurredAt: v.number(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const existingEvent = await ctx.db
      .query("subscriptionEvents")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.eventId))
      .unique();

    if (existingEvent) {
      return {
        duplicate: true as const,
        eventId: existingEvent._id,
        status: existingEvent.status,
      };
    }

    const eventId = await ctx.db.insert("subscriptionEvents", {
      eventId: args.eventId,
      occurredAt: args.occurredAt,
      status: "processing",
      type: args.type,
    });

    return {
      duplicate: false as const,
      eventId,
      status: "processing" as const,
    };
  },
});

export const completeProcessing = internalMutation({
  args: {
    eventId: v.string(),
    afterStatus: v.optional(v.string()),
    beforeStatus: v.optional(v.string()),
    checkoutId: v.optional(v.string()),
    detail: v.optional(v.string()),
    polarCustomerId: v.optional(v.string()),
    polarSubscriptionId: v.optional(v.string()),
    processedAt: v.number(),
    status: v.union(
      v.literal("processed"),
      v.literal("ignored"),
      v.literal("failed"),
    ),
    userId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db
      .query("subscriptionEvents")
      .withIndex("by_eventId", (q) => q.eq("eventId", args.eventId))
      .unique();

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    await ctx.db.patch(event._id, {
      afterStatus: args.afterStatus,
      beforeStatus: args.beforeStatus,
      checkoutId: args.checkoutId,
      detail: args.detail,
      polarCustomerId: args.polarCustomerId,
      polarSubscriptionId: args.polarSubscriptionId,
      processedAt: args.processedAt,
      status: args.status,
      userId: args.userId,
    });

    return event._id;
  },
});
