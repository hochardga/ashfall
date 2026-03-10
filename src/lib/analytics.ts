type AnalyticsPayload = Record<
  string,
  string | number | boolean | null | undefined
>;

export const analyticsEvents = {
  onboardingCompleted: "onboarding_completed",
  caseStarted: "case_started",
  objectiveSubmit: "objective_submit",
  objectiveUnlock: "objective_unlock",
  caseSolved: "case_solved",
} as const;

declare global {
  interface Window {
    posthog?: {
      capture: (event: string, properties?: Record<string, unknown>) => void;
    };
  }
}

function capture(event: string, payload: AnalyticsPayload) {
  if (typeof window === "undefined") {
    return;
  }

  const properties = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined),
  );

  window.dispatchEvent(
    new CustomEvent("ashfall:analytics", {
      detail: { event, properties },
    }),
  );
  window.posthog?.capture(event, properties);

  if (process.env.NODE_ENV !== "production") {
    console.info("[analytics]", event, properties);
  }
}

export function trackOnboardingCompleted(payload: AnalyticsPayload) {
  capture(analyticsEvents.onboardingCompleted, payload);
}

export function trackCaseStarted(payload: AnalyticsPayload) {
  capture(analyticsEvents.caseStarted, payload);
}

export function trackObjectiveSubmitted(payload: AnalyticsPayload) {
  capture(analyticsEvents.objectiveSubmit, payload);
}

export function trackObjectiveUnlocked(payload: AnalyticsPayload) {
  capture(analyticsEvents.objectiveUnlock, payload);
}

export function trackCaseSolved(payload: AnalyticsPayload) {
  capture(analyticsEvents.caseSolved, payload);
}
