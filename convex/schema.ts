import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const users = defineTable({
  name: v.optional(v.string()),
  image: v.optional(v.string()),
  email: v.optional(v.string()),
  emailVerificationTime: v.optional(v.number()),
  phone: v.optional(v.string()),
  phoneVerificationTime: v.optional(v.number()),
  isAnonymous: v.optional(v.boolean()),
  alias: v.optional(v.string()),
  role: v.optional(v.union(v.literal("member"), v.literal("admin"))),
  onboardingCompleted: v.optional(v.boolean()),
})
  .index("email", ["email"])
  .index("phone", ["phone"])
  .index("by_alias", ["alias"])
  .index("by_onboardingCompleted", ["onboardingCompleted"]);

const caseProgress = defineTable({
  userId: v.id("users"),
  caseSlug: v.string(),
  completedObjectiveCount: v.number(),
  status: v.union(
    v.literal("in_progress"),
    v.literal("ready_for_resolution"),
    v.literal("solved"),
  ),
  startedAt: v.number(),
  updatedAt: v.number(),
  readyForResolutionAt: v.optional(v.number()),
  solvedAt: v.optional(v.number()),
  lastObjectiveAnswer: v.optional(v.string()),
  lastResolutionAnswer: v.optional(v.string()),
})
  .index("by_userId", ["userId"])
  .index("by_userId_caseSlug", ["userId", "caseSlug"]);

const subscriptions = defineTable({
  userId: v.id("users"),
  polarCustomerId: v.optional(v.string()),
  polarSubscriptionId: v.optional(v.string()),
  polarProductId: v.optional(v.string()),
  checkoutId: v.optional(v.string()),
  checkoutStatus: v.optional(v.string()),
  plan: v.optional(v.union(v.literal("monthly"), v.literal("annual"))),
  status: v.union(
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
  cancelAtPeriodEnd: v.optional(v.boolean()),
  currentPeriodEnd: v.optional(v.number()),
  startedAt: v.optional(v.number()),
  endedAt: v.optional(v.number()),
  trialEndsAt: v.optional(v.number()),
  latestEventAt: v.optional(v.number()),
  updatedAt: v.number(),
  createdAt: v.number(),
})
  .index("by_userId", ["userId"])
  .index("by_polarSubscriptionId", ["polarSubscriptionId"])
  .index("by_polarCustomerId", ["polarCustomerId"]);

const subscriptionEvents = defineTable({
  eventId: v.string(),
  type: v.string(),
  status: v.union(
    v.literal("processing"),
    v.literal("processed"),
    v.literal("ignored"),
    v.literal("failed"),
  ),
  occurredAt: v.number(),
  processedAt: v.optional(v.number()),
  userId: v.optional(v.id("users")),
  polarCustomerId: v.optional(v.string()),
  polarSubscriptionId: v.optional(v.string()),
  checkoutId: v.optional(v.string()),
  beforeStatus: v.optional(v.string()),
  afterStatus: v.optional(v.string()),
  detail: v.optional(v.string()),
})
  .index("by_eventId", ["eventId"])
  .index("by_type", ["type"]);

export default defineSchema({
  ...authTables,
  users,
  caseProgress,
  subscriptions,
  subscriptionEvents,
});
