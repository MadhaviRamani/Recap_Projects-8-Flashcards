import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the heading", () => {
    render(createElement(App));
    expect(
      screen.getByRole("heading", { name: /flashcards/i }),
    ).toBeInTheDocument();
  });
});
