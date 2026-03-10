import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  users: defineTable({
    alias: v.optional(v.string()),
    authUserId: v.optional(v.string()),
    createdAt: v.optional(v.number()),
    displayName: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    image: v.optional(v.string()),
    investigatorAlias: v.optional(v.string()),
    isAnonymous: v.optional(v.boolean()),
    name: v.optional(v.string()),
    onboardingCompleted: v.optional(v.boolean()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    role: v.optional(v.string()),
    updatedAt: v.optional(v.number())
  })
    .index("by_authUserId", ["authUserId"])
    .index("by_email", ["email"]),

  cases: defineTable({
    coverImageUrl: v.optional(v.string()),
    createdAt: v.number(),
    difficulty: v.union(v.literal("standard"), v.literal("advanced")),
    isPublished: v.boolean(),
    slug: v.string(),
    sortOrder: v.number(),
    synopsis: v.string(),
    title: v.string(),
    updatedAt: v.number()
  })
    .index("by_slug", ["slug"])
    .index("by_isPublished_sortOrder", ["isPublished", "sortOrder"]),

  objectives: defineTable({
    caseId: v.id("cases"),
    createdAt: v.number(),
    directorUpdateMarkdown: v.string(),
    expectedAnswerHash: v.string(),
    order: v.number(),
    prompt: v.string(),
    slug: v.string(),
    title: v.string(),
    unlockObjectiveId: v.optional(v.id("objectives")),
    unlockType: v.union(v.literal("start"), v.literal("after_objective")),
    updatedAt: v.number()
  })
    .index("by_caseId_order", ["caseId", "order"])
    .index("by_caseId_slug", ["caseId", "slug"]),

  evidenceItems: defineTable({
    bodyMarkdown: v.optional(v.string()),
    caseId: v.id("cases"),
    createdAt: v.number(),
    evidenceType: v.union(
      v.literal("document"),
      v.literal("transcript"),
      v.literal("photo"),
    ),
    fileStorageId: v.optional(v.id("_storage")),
    objectiveId: v.optional(v.id("objectives")),
    slug: v.string(),
    sortOrder: v.number(),
    title: v.string(),
    updatedAt: v.number()
  })
    .index("by_caseId_sortOrder", ["caseId", "sortOrder"])
    .index("by_caseId_slug", ["caseId", "slug"]),

  caseProgress: defineTable({
    caseId: v.id("cases"),
    completedObjectiveIds: v.array(v.id("objectives")),
    currentObjectiveId: v.optional(v.id("objectives")),
    solvedAt: v.optional(v.number()),
    startedAt: v.optional(v.number()),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("solved"),
    ),
    updatedAt: v.number(),
    userId: v.id("users")
  })
    .index("by_userId_caseId", ["userId", "caseId"])
    .index("by_userId_status", ["userId", "status"]),

  objectiveSubmissions: defineTable({
    answer: v.string(),
    caseId: v.id("cases"),
    isCorrect: v.boolean(),
    objectiveId: v.id("objectives"),
    submittedAt: v.number(),
    userId: v.id("users")
  })
    .index("by_userId_objectiveId", ["userId", "objectiveId"])
    .index("by_caseId_objectiveId", ["caseId", "objectiveId"]),

  subscriptions: defineTable({
    currentPeriodEnd: v.number(),
    plan: v.union(v.literal("monthly"), v.literal("annual")),
    polarCustomerId: v.string(),
    polarSubscriptionId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("past_due"),
      v.literal("canceled"),
      v.literal("incomplete"),
    ),
    updatedAt: v.number(),
    userId: v.id("users")
  })
    .index("by_userId", ["userId"])
    .index("by_polarSubscriptionId", ["polarSubscriptionId"])
});
