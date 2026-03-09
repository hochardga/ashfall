import "server-only";

import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import type { CaseDefinition, CaseProgressSnapshot } from "@/lib/case-content";
import { isPremiumCaseLocked } from "@/lib/case-content";
import { requireOnboardedViewer } from "@/lib/auth";

export async function getViewerEntitlement(pathname: string) {
  const viewer = await requireOnboardedViewer(pathname);
  const entitlement = await fetchQuery(
    api.subscriptions.getEntitlement,
    {},
    { token: viewer.token },
  );

  return {
    entitlement,
    token: viewer.token,
    user: viewer.user,
  };
}

export function hasFullCaseAccess(
  caseDefinition: CaseDefinition,
  hasActiveSubscription: boolean,
) {
  return !caseDefinition.isPremium || hasActiveSubscription;
}

export function shouldShowPaywall(
  caseDefinition: CaseDefinition,
  progress: CaseProgressSnapshot | null | undefined,
  hasActiveSubscription: boolean,
) {
  return isPremiumCaseLocked(caseDefinition, progress, hasActiveSubscription);
}
