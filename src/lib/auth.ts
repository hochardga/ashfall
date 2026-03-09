import "server-only";

import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { redirect } from "next/navigation";
import { api } from "../../convex/_generated/api";
import type { Doc } from "../../convex/_generated/dataModel";

export type ViewerState = {
  token: string | undefined;
  user: Doc<"users"> | null;
};

export async function getViewerState(): Promise<ViewerState> {
  const token = await convexAuthNextjsToken();

  if (!token) {
    return { token, user: null };
  }

  const user = await fetchQuery(api.users.viewer, {}, { token });
  return { token, user };
}

export async function requireAuthenticatedUser(redirectTo: string) {
  const viewer = await getViewerState();

  if (!viewer.token || !viewer.user) {
    redirect(`/sign-in?next=${encodeURIComponent(redirectTo)}`);
  }

  return viewer.user;
}

export async function requireOnboardedUser(pathname: string) {
  const user = await requireAuthenticatedUser(pathname);

  if (!user.onboardingCompleted) {
    redirect(`/onboarding?next=${encodeURIComponent(pathname)}`);
  }

  return user;
}

export async function requireOnboardedViewer(pathname: string) {
  const viewer = await getViewerState();

  if (!viewer.token || !viewer.user) {
    redirect(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }

  if (!viewer.user.onboardingCompleted) {
    redirect(`/onboarding?next=${encodeURIComponent(pathname)}`);
  }

  return {
    token: viewer.token,
    user: viewer.user,
  };
}

export async function requirePendingOnboarding(nextPath = "/dashboard") {
  const user = await requireAuthenticatedUser("/onboarding");

  if (user.onboardingCompleted) {
    redirect(nextPath);
  }

  return user;
}
