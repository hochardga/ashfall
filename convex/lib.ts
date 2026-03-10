import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

type AuthenticatedContext = Pick<MutationCtx, "auth" | "db"> | Pick<QueryCtx, "auth" | "db">;

export function appError(code: string, message: string) {
  return new ConvexError({ code, message });
}

export async function maybeCurrentUser(ctx: AuthenticatedContext) {
  const userId = await getAuthUserId(ctx);

  if (!userId) {
    return null;
  }

  return ctx.db.get(userId);
}

export async function requireCurrentUser(ctx: AuthenticatedContext) {
  const user = await maybeCurrentUser(ctx);

  if (!user) {
    throw appError("UNAUTHORIZED", "Sign in before accessing this investigator action.");
  }

  return user;
}

export function isProfileComplete(
  user: Pick<Doc<"users">, "alias" | "displayName" | "investigatorAlias" | "name">,
) {
  const displayName = user.displayName ?? user.name ?? "";
  const investigatorAlias = user.investigatorAlias ?? user.alias ?? "";

  return Boolean(displayName.trim() && investigatorAlias.trim());
}

export function normalizeAlias(alias: string) {
  return alias
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeAnswer(answer: string) {
  return answer
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function hashAnswer(answer: string) {
  const normalized = normalizeAnswer(answer);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalized),
  );

  return Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

export function buildEvidenceAssetUrl(caseSlug: string, evidenceSlug: string) {
  return `/evidence/${caseSlug}/${evidenceSlug}.svg`;
}

export function uniqueObjectiveIds(ids: Id<"objectives">[]) {
  return Array.from(new Set(ids));
}
