import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders with the requested variant and size", () => {
    render(
      <Button size="lg" variant="secondary">
        Review dossier
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Review dossier" });

    expect(button).toHaveClass("bg-ashfall-secondary/15");
    expect(button).toHaveClass("h-12");
  });

  it("preserves the disabled attribute", () => {
    render(
      <Button disabled variant="ghost">
        Disabled action
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Disabled action" })).toBeDisabled();
  });
});
