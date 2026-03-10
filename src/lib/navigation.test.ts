import { describe, expect, it } from "vitest";
import { buildCaseObjectiveHref, readObjectiveSlug } from "./navigation";

describe("navigation helpers", () => {
  it("builds a case href without an objective slug", () => {
    expect(buildCaseObjectiveHref("bellwether-harbor")).toBe("/case/bellwether-harbor");
  });

  it("builds and reads the objective query parameter", () => {
    const href = buildCaseObjectiveHref("bellwether-harbor", "trace-the-night-shift");
    const [, queryString] = href.split("?");
    const params = new URLSearchParams(queryString);

    expect(href).toBe("/case/bellwether-harbor?objective=trace-the-night-shift");
    expect(readObjectiveSlug(params)).toBe("trace-the-night-shift");
  });
});
