import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Card } from "../api/cards";
import { CardItem } from "./CardItem";

const CARD: Card = { id: "abc123", question: "Old Q", answer: "Old A", topic: "Web", known: true };

// Answer fetch like the server would.
function mockFetch(status: number, body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

function renderItem() {
  return render(
    <ul>
      <CardItem card={CARD} />
    </ul>,
  );
}

describe("CardItem", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sends all fields with PUT when the edit is saved", async () => {
    const fetchMock = mockFetch(200, { ...CARD, question: "New Q" });

    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "New Q" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    // Back in view mode after a successful save.
    expect(await screen.findByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/cards/abc123",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ question: "New Q", answer: "Old A", topic: "Web", known: true }),
      }),
    );
  });

  it("shows the error and stays in edit mode when the API answers 400", async () => {
    mockFetch(400, { error: "Question is required" });

    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Question is required");
    expect(screen.getByRole("form", { name: "Edit card" })).toBeInTheDocument();
  });

  it("flips known with PUT when the checkbox is clicked", async () => {
    const fetchMock = mockFetch(200, { ...CARD, known: false });

    renderItem();
    fireEvent.click(screen.getByLabelText("Known"));

    await vi.waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/cards/abc123",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ ...CARD, known: false }),
        }),
      ),
    );
  });

  it("sends DELETE after the user confirms", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    // 204 must not have a body, so build the Response by hand.
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }));

    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await vi.waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/api/cards/abc123", expect.objectContaining({ method: "DELETE" })),
    );
  });

  it("does not delete when the user cancels the confirm", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const fetchMock = vi.spyOn(globalThis, "fetch");

    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the server's message when the delete fails", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});
    mockFetch(404, { error: "Card not found" });

    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await vi.waitFor(() => expect(alertMock).toHaveBeenCalledWith("Card not found"));
  });

  it("restores the old values on cancel", () => {
    renderItem();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Changed" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Old Q")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByLabelText("Question")).toHaveValue("Old Q");
  });
});
