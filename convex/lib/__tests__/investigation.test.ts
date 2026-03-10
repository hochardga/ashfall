import { describe, expect, it } from "vitest";
import {
  doesAnswerMatch,
  getPhotoAssetUrl,
  hashAcceptedAnswers,
  normalizeInvestigatorAlias,
} from "../investigation";

describe("investigation helpers", () => {
  it("normalizes aliases into URL-safe investigator handles", () => {
    expect(normalizeInvestigatorAlias("  Mara Holt / Nightglass  ")).toBe(
      "mara-holt-nightglass",
    );
  });

  it("matches accepted answers after normalization", () => {
    const answerHash = hashAcceptedAnswers([
      "maintenance hatch",
      "the maintenance hatch",
    ]);

    expect(doesAnswerMatch(answerHash, "Maintenance hatch!")).toBe(true);
    expect(doesAnswerMatch(answerHash, "freight elevator")).toBe(false);
  });

  it("resolves local photo assets for seeded evidence", () => {
    expect(getPhotoAssetUrl("nightglass-skylight-scan")).toBe(
      "/evidence/nightglass-skylight-scan.svg",
    );
    expect(getPhotoAssetUrl("missing-slug")).toBeUndefined();
  });
});
