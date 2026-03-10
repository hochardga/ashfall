import { describe, expect, it } from "vitest";
import { analyticsEvents, trackEvent } from "./analytics";

describe("analytics", () => {
  it("records client-side events for later inspection", () => {
    delete window.__ashfallAnalytics__;
    trackEvent(analyticsEvents.onboardingCompleted, {
      investigatorAlias: "field-sparrow",
    });

    const events = window.__ashfallAnalytics__ as
      | Array<{
          event: string;
          properties: Record<string, unknown>;
        }>
      | undefined;

    expect(events).toHaveLength(1);

    if (!events) {
      throw new Error("Expected analytics events to be recorded");
    }

    expect(events[0].event).toBe(analyticsEvents.onboardingCompleted);
    expect(events[0].properties).toEqual({
      investigatorAlias: "field-sparrow",
    });
  });
});
