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

  it("returns a viewer state when token and user are present", async () => {
    const user = {
      _id: "user_123",
      onboardingCompleted: true,
    };

    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce(user);

    await expect(getViewerState()).resolves.toEqual({
      token: "token",
      user,
    });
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

  it("returns the authenticated user when token and viewer are present", async () => {
    const user = {
      _id: "user_123",
      onboardingCompleted: true,
    };

    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce(user);

    await expect(requireAuthenticatedUser("/dashboard")).resolves.toEqual(user);
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects when a token exists but no user record is found", async () => {
    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce(null);

    await expect(requireAuthenticatedUser("/dashboard")).rejects.toThrow(
      "NEXT_REDIRECT:/sign-in?next=%2Fdashboard",
    );

    expect(redirectMock).toHaveBeenCalledWith("/sign-in?next=%2Fdashboard");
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

  it("returns onboarded users without redirecting", async () => {
    const user = {
      _id: "user_123",
      onboardingCompleted: true,
    };

    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce(user);

    await expect(requireOnboardedUser("/dashboard")).resolves.toEqual(user);
    expect(redirectMock).not.toHaveBeenCalled();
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

  it("returns users who still need onboarding", async () => {
    const user = {
      _id: "user_123",
      onboardingCompleted: false,
    };

    convexAuthNextjsTokenMock.mockResolvedValueOnce("token");
    fetchQueryMock.mockResolvedValueOnce(user);

    await expect(requirePendingOnboarding("/dashboard")).resolves.toEqual(user);
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
