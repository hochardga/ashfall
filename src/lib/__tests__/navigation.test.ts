import { describe, expect, it } from "vitest";
import { buildCaseHref, buildResolutionHref } from "../navigation";

describe("navigation helpers", () => {
  it("builds a case route without a query string by default", () => {
    expect(buildCaseHref("nightglass-archive")).toBe("/case/nightglass-archive");
  });

  it("deep-links into a specific objective when provided", () => {
    expect(
      buildCaseHref("nightglass-archive", {
        objectiveSlug: "identify-the-breach",
      }),
    ).toBe("/case/nightglass-archive?objective=identify-the-breach");
  });

  it("builds the case resolution route", () => {
    expect(buildResolutionHref("nightglass-archive")).toBe(
      "/resolution/nightglass-archive",
    );
  });
});
