const analyticsEvents = {
  onboardingCompleted: "onboarding_completed",
  objectiveSubmitted: "objective_submitted",
  objectiveUnlocked: "objective_unlocked",
  caseSolved: "case_solved",
} as const;

type AnalyticsEventName = (typeof analyticsEvents)[keyof typeof analyticsEvents];
type AnalyticsPayload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    __ashfallAnalytics__?: Array<{
      event: AnalyticsEventName;
      properties: AnalyticsPayload;
      timestamp: number;
    }>;
    posthog?: {
      capture: (event: string, properties?: Record<string, unknown>) => void;
    };
  }
}

export { analyticsEvents };

export function trackEvent(event: AnalyticsEventName, properties: AnalyticsPayload = {}) {
  if (typeof window === "undefined") {
    return;
  }

  window.__ashfallAnalytics__ ??= [];
  window.__ashfallAnalytics__.push({
    event,
    properties,
    timestamp: Date.now(),
  });
  window.posthog?.capture?.(event, properties);
}
