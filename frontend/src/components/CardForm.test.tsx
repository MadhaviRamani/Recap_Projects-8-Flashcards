import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardForm } from "./CardForm";

describe("CardForm", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the error message when the API answers 400", async () => {
    // No backend: fetch answers like the server does for an invalid card.
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Question is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<CardForm />);
    fireEvent.change(screen.getByLabelText("Answer"), { target: { value: "An answer" } });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Question is required");
    expect(fetchMock).toHaveBeenCalledWith("/api/cards", expect.objectContaining({ method: "POST" }));
  });
});
