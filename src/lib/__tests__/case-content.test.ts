import { describe, expect, it } from "vitest";
import {
  getCaseDefinition,
  getCurrentObjective,
  isPremiumCaseLocked,
} from "../case-content";

describe("case-content helpers", () => {
  it("keeps the premium teaser objective playable before the preview is complete", () => {
    const caseDefinition = getCaseDefinition("blackwood-signal");

    expect(caseDefinition).not.toBeNull();
    expect(
      getCurrentObjective(caseDefinition!, null, false)?.slug,
    ).toBe("decode-signal-origin");
    expect(isPremiumCaseLocked(caseDefinition!, null, false)).toBe(false);
  });

  it("locks the premium case after the teaser objective without entitlement", () => {
    const caseDefinition = getCaseDefinition("blackwood-signal");
    const progress = {
      completedObjectiveCount: 1,
      status: "in_progress" as const,
    };

    expect(isPremiumCaseLocked(caseDefinition!, progress, false)).toBe(true);
    expect(getCurrentObjective(caseDefinition!, progress, false)).toBeNull();
  });

  it("restores progression once entitlement is active", () => {
    const caseDefinition = getCaseDefinition("blackwood-signal");
    const progress = {
      completedObjectiveCount: 1,
      status: "in_progress" as const,
    };

    expect(
      getCurrentObjective(caseDefinition!, progress, true)?.slug,
    ).toBe("follow-the-road-deed");
  });
});
