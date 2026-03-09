import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getViewerState,
  requireAuthenticatedUser,
  requireOnboardedUser,
  requirePendingOnboarding,
} from "../auth";

const { convexAuthNextjsTokenMock, fetchQueryMock, redirectMock } = vi.hoisted(() => ({
  convexAuthNextjsTokenMock: vi.fn(),
  fetchQueryMock: vi.fn(),
  redirectMock: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

vi.mock("@convex-dev/auth/nextjs/server", () => ({
  convexAuthNextjsToken: convexAuthNextjsTokenMock,
}));

vi.mock("convex/nextjs", () => ({
  fetchQuery: fetchQueryMock,
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

describe("auth helpers", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns an anonymous viewer state when no token is present", async () => {
    convexAuthNextjsTokenMock.mockResolvedValueOnce(undefined);

    await expect(getViewerState()).resolves.toEqual({
      token: undefined,
      user: null,
    });
    expect(fetchQueryMock).not.toHaveBeenCalled();
  });

  it("redirects anonymous users to sign-in with an encoded next path", async () => {
    convexAuthNextjsTokenMock.mockResolvedValueOnce(undefined);

    await expect(
      requireAuthenticatedUser("/case/nightglass-archive?view=evidence"),
    ).rejects.toThrow(
      "NEXT_REDIRECT:/sign-in?next=%2Fcase%2Fnightglass-archive%3Fview%3Devidence",
    );

    expect(redirectMock).toHaveBeenCalledWith(
      "/sign-in?next=%2Fcase%2Fnightglass-archive%3Fview%3Devidence",
    );
  });

  it("redirects signed-in users without onboarding to the onboarding flow", async () => {
    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce({
      _id: "user_123",
      onboardingCompleted: false,
    });

    await expect(requireOnboardedUser("/dashboard")).rejects.toThrow(
      "NEXT_REDIRECT:/onboarding?next=%2Fdashboard",
    );

    expect(redirectMock).toHaveBeenCalledWith("/onboarding?next=%2Fdashboard");
  });

  it("redirects completed users away from onboarding", async () => {
    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce({
      _id: "user_123",
      onboardingCompleted: true,
    });

    await expect(requirePendingOnboarding("/dashboard")).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard",
    );

    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });
});
