"use node";

import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import {
  getPlanFromPolarProductId,
  isPolarCheckoutEvent,
  isPolarSubscriptionEvent,
  normalizePolarHeaders,
  validatePolarWebhook,
} from "../src/lib/polar";

function getEventId(headers: Record<string, string>) {
  return headers["webhook-id"] ?? "";
}

function getEventOccurredAt(timestamp: Date) {
  return timestamp.getTime();
}

function getResolvedSubscriptionStatus(
  eventType: string,
  subscriptionStatus?: string,
) {
  if (eventType === "subscription.revoked") {
    return "revoked" as const;
  }

  if (!subscriptionStatus) {
    return undefined;
  }

  switch (subscriptionStatus) {
    case "incomplete":
    case "incomplete_expired":
    case "trialing":
    case "active":
    case "past_due":
    case "canceled":
    case "unpaid":
      return subscriptionStatus;
    default:
      return undefined;
  }
}

export const handlePolar = action({
  args: {
    headers: v.record(v.string(), v.string()),
    rawBody: v.string(),
  },
  handler: async (ctx, args) => {
    const normalizedHeaders = normalizePolarHeaders(args.headers);
    const eventId = getEventId(normalizedHeaders);

    if (!eventId) {
      throw new Error("POLAR_MISSING_WEBHOOK_ID");
    }

    const event = validatePolarWebhook(args.rawBody, normalizedHeaders);
    const receipt = await ctx.runMutation(internal.subscriptionEvents.beginProcessing, {
      eventId,
      occurredAt: getEventOccurredAt(event.timestamp),
      type: event.type,
    });

    if (receipt.duplicate) {
      return {
        duplicate: true,
        eventId,
        eventType: event.type,
        ok: true,
      };
    }

    try {
      if (isPolarCheckoutEvent(event)) {
        const result = await ctx.runMutation(internal.subscriptions.applyPolarState, {
          checkoutId: event.data.id,
          checkoutStatus: event.data.status,
          eventOccurredAt: getEventOccurredAt(event.timestamp),
          externalUserId:
            typeof event.data.metadata.userId === "string"
              ? event.data.metadata.userId
              : event.data.externalCustomerId ?? undefined,
          plan:
            typeof event.data.metadata.plan === "string" &&
            (event.data.metadata.plan === "monthly" ||
              event.data.metadata.plan === "annual")
              ? event.data.metadata.plan
              : getPlanFromPolarProductId(event.data.productId),
          polarCustomerId: event.data.customerId ?? undefined,
          polarProductId: event.data.productId ?? undefined,
        });

        await ctx.runMutation(internal.subscriptionEvents.completeProcessing, {
          afterStatus: result.afterStatus ?? event.data.status,
          beforeStatus: result.beforeStatus ?? undefined,
          checkoutId: event.data.id,
          detail:
            event.data.status === "failed"
              ? "Checkout failed in Polar."
              : result.detail,
          eventId,
          polarCustomerId: event.data.customerId ?? undefined,
          processedAt: Date.now(),
          status: event.data.status === "failed" ? "failed" : "processed",
          userId: result.userId ?? undefined,
        });

        return {
          duplicate: false,
          eventId,
          eventType: event.type,
          ok: true,
        };
      }

      if (isPolarSubscriptionEvent(event)) {
        const result = await ctx.runMutation(internal.subscriptions.applyPolarState, {
          cancelAtPeriodEnd: event.data.cancelAtPeriodEnd,
          checkoutId: event.data.checkoutId ?? undefined,
          currentPeriodEnd: event.data.currentPeriodEnd.getTime(),
          endedAt: event.data.endedAt?.getTime(),
          eventOccurredAt: getEventOccurredAt(event.timestamp),
          externalUserId: event.data.customer.externalId ?? undefined,
          plan: getPlanFromPolarProductId(event.data.productId),
          polarCustomerId: event.data.customerId,
          polarProductId: event.data.productId,
          polarSubscriptionId: event.data.id,
          startedAt: event.data.startedAt?.getTime(),
          status: getResolvedSubscriptionStatus(event.type, event.data.status),
          trialEndsAt: event.data.trialEnd?.getTime(),
        });

        await ctx.runMutation(internal.subscriptionEvents.completeProcessing, {
          afterStatus: result.afterStatus ?? event.data.status,
          beforeStatus: result.beforeStatus ?? undefined,
          checkoutId: event.data.checkoutId ?? undefined,
          detail: result.detail,
          eventId,
          polarCustomerId: event.data.customerId,
          polarSubscriptionId: event.data.id,
          processedAt: Date.now(),
          status: result.userId ? "processed" : "ignored",
          userId: result.userId ?? undefined,
        });

        return {
          duplicate: false,
          eventId,
          eventType: event.type,
          ok: true,
        };
      }

      await ctx.runMutation(internal.subscriptionEvents.completeProcessing, {
        detail: "Webhook event is not used by the billing flow.",
        eventId,
        processedAt: Date.now(),
        status: "ignored",
      });

      return {
        duplicate: false,
        eventId,
        eventType: event.type,
        ok: true,
      };
    } catch (error) {
      await ctx.runMutation(internal.subscriptionEvents.completeProcessing, {
        detail: error instanceof Error ? error.message : "Unknown webhook failure.",
        eventId,
        processedAt: Date.now(),
        status: "failed",
      });

      throw error;
    }
  },
});
