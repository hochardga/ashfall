"use node";

import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import { action } from "./_generated/server";
import {
  buildPolarCheckoutUrls,
  getPolarClient,
  getPolarProductId,
  getValidatedReturnUrl,
} from "../src/lib/polar";

export const createCheckout = action({
  args: {
    plan: v.union(v.literal("monthly"), v.literal("annual")),
    returnUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);

    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const user = await ctx.runQuery(api.users.viewer, {});

    if (!user || !user.onboardingCompleted) {
      throw new Error("ONBOARDING_REQUIRED");
    }

    const polar = getPolarClient();
    const { cancelUrl, successUrl } = buildPolarCheckoutUrls(args.returnUrl);
    const checkout = await polar.checkouts.create({
      customerEmail: user.email ?? undefined,
      customerName: user.name ?? user.alias ?? undefined,
      externalCustomerId: userId,
      metadata: {
        plan: args.plan,
        userId,
      },
      products: [getPolarProductId(args.plan)],
      returnUrl: cancelUrl,
      successUrl,
    });

    await ctx.runMutation(internal.subscriptions.recordCheckoutSession, {
      checkoutId: checkout.id,
      checkoutStatus: checkout.status,
      plan: args.plan,
      userId,
    });

    return {
      checkoutId: checkout.id,
      checkoutUrl: checkout.url,
    };
  },
});

export const createCustomerPortalSession = action({
  args: {
    returnUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);

    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const subscription = await ctx.runQuery(internal.subscriptions.getCurrentForUser, {
      userId,
    });

    if (!subscription?.polarCustomerId) {
      throw new Error("BILLING_PORTAL_UNAVAILABLE");
    }

    const polar = getPolarClient();
    const session = await polar.customerSessions.create({
      customerId: subscription.polarCustomerId,
      returnUrl: getValidatedReturnUrl(args.returnUrl).toString(),
    });

    return {
      portalUrl: session.customerPortalUrl,
    };
  },
});
