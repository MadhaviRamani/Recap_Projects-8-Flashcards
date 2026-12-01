import { fireEvent, render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardList } from "./CardList";

// Answer fetch like the server would.
function mockFetch(status: number, body: unknown) {
  // A new Response per call: a Response body can only be read once.
  return vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

// Fresh SWR cache per test so results don't leak between tests.
function renderList() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}>
      <CardList />
    </SWRConfig>,
  );
}

describe("CardList", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows a loading state, then the cards", async () => {
    const fetchMock = mockFetch(200, [
      { id: "1", question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "Web", known: false },
    ]);

    renderList();

    expect(screen.getByText("Loading cards...")).toBeInTheDocument();
    expect(await screen.findByText("What is CORS?")).toBeInTheDocument();
    expect(screen.getByText("Cross-Origin Resource Sharing")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/cards");
  });

  it("shows an empty state when there are no cards", async () => {
    mockFetch(200, []);

    renderList();

    expect(await screen.findByText("No cards yet. Add your first one above.")).toBeInTheDocument();
  });

  it("shows an error state when the API fails", async () => {
    mockFetch(500, { error: "Internal server error" });

    renderList();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load your cards: Internal server error");
  });

  it("loads the filtered list when a filter is chosen", async () => {
    const fetchMock = mockFetch(200, []);
    renderList();

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "false" } });
    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "web" } });
    fireEvent.submit(screen.getByRole("form", { name: "Filter by topic" }));

    await vi.waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/api/cards?known=false&topic=web"),
    );
  });

  it("clears the topic field after Enter and shows the active topic", async () => {
    const fetchMock = mockFetch(200, []);
    renderList();

    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "web" } });
    // Not applied while typing, only on Enter.
    expect(fetchMock).not.toHaveBeenCalledWith("/api/cards?topic=web");
    fireEvent.submit(screen.getByRole("form", { name: "Filter by topic" }));

    expect(screen.getByLabelText("Topic")).toHaveValue("");
    expect(screen.getByText("Topic: web")).toBeInTheDocument();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/cards?topic=web"));
  });

  it("removes the topic filter when Enter is pressed on an empty field", async () => {
    // Different answer per URL: the topic filter finds nothing, no filter finds one card.
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) =>
      new Response(
        JSON.stringify(
          String(url).includes("topic=")
            ? []
            : [{ id: "1", question: "What is CORS?", answer: "A", topic: "Web", known: false }],
        ),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    renderList();
    expect(await screen.findByText("What is CORS?")).toBeInTheDocument();

    // Filter by a topic → no match
    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "web" } });
    fireEvent.submit(screen.getByRole("form", { name: "Filter by topic" }));
    expect(await screen.findByText("No cards match this filter.")).toBeInTheDocument();

    // Enter on the empty field → the filter is gone, the card is back
    fireEvent.submit(screen.getByRole("form", { name: "Filter by topic" }));
    expect(screen.queryByText("Topic: web")).not.toBeInTheDocument();
    expect(await screen.findByText("What is CORS?")).toBeInTheDocument();
  });

  it("shows a no-match message when the filter finds nothing", async () => {
    mockFetch(200, []);
    renderList();

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "true" } });

    expect(await screen.findByText("No cards match this filter.")).toBeInTheDocument();
  });
});
