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
  authUserId: v.string(),
  displayName: v.string(),
  investigatorAlias: v.string(),
  createdAt: v.number(),
  updatedAt: v.number(),
  role: v.optional(v.union(v.literal("member"), v.literal("admin"))),
  onboardingCompleted: v.boolean(),
})
  .index("email", ["email"])
  .index("phone", ["phone"])
  .index("by_authUserId", ["authUserId"])
  .index("by_investigatorAlias", ["investigatorAlias"]);

const cases = defineTable({
  slug: v.string(),
  title: v.string(),
  synopsis: v.string(),
  difficulty: v.union(v.literal("standard"), v.literal("advanced")),
  coverImageUrl: v.optional(v.string()),
  isPublished: v.boolean(),
  sortOrder: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_slug", ["slug"])
  .index("by_isPublished_sortOrder", ["isPublished", "sortOrder"]);

const objectives = defineTable({
  caseId: v.id("cases"),
  slug: v.string(),
  title: v.string(),
  prompt: v.string(),
  order: v.number(),
  unlockType: v.union(v.literal("start"), v.literal("after_objective")),
  unlockObjectiveId: v.optional(v.id("objectives")),
  expectedAnswerHash: v.string(),
  directorUpdateMarkdown: v.string(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_caseId_order", ["caseId", "order"])
  .index("by_caseId_slug", ["caseId", "slug"]);

const evidenceItems = defineTable({
  caseId: v.id("cases"),
  objectiveId: v.optional(v.id("objectives")),
  slug: v.string(),
  title: v.string(),
  evidenceType: v.union(
    v.literal("document"),
    v.literal("transcript"),
    v.literal("photo"),
  ),
  fileStorageId: v.optional(v.id("_storage")),
  bodyMarkdown: v.optional(v.string()),
  sortOrder: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_caseId_sortOrder", ["caseId", "sortOrder"])
  .index("by_caseId_slug", ["caseId", "slug"]);

const caseProgress = defineTable({
  userId: v.id("users"),
  caseId: v.id("cases"),
  status: v.union(
    v.literal("not_started"),
    v.literal("in_progress"),
    v.literal("solved"),
  ),
  currentObjectiveId: v.optional(v.id("objectives")),
  completedObjectiveIds: v.array(v.id("objectives")),
  startedAt: v.optional(v.number()),
  solvedAt: v.optional(v.number()),
  updatedAt: v.number(),
})
  .index("by_userId_caseId", ["userId", "caseId"])
  .index("by_userId_status", ["userId", "status"]);

const objectiveSubmissions = defineTable({
  userId: v.id("users"),
  caseId: v.id("cases"),
  objectiveId: v.id("objectives"),
  answer: v.string(),
  isCorrect: v.boolean(),
  submittedAt: v.number(),
})
  .index("by_userId_objectiveId", ["userId", "objectiveId"])
  .index("by_caseId_objectiveId", ["caseId", "objectiveId"]);

export default defineSchema({
  ...authTables,
  users,
  cases,
  objectives,
  evidenceItems,
  caseProgress,
  objectiveSubmissions,
});
