import { render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardList } from "./CardList";

// Answer fetch like the server would.
function mockFetch(status: number, body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(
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
});
