import { fireEvent, render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Card } from "../api/cards";
import { PracticeMode } from "./PracticeMode";

const CARDS: Card[] = [
  { id: "1", question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "Web", known: false },
  { id: "2", question: "What is SWR?", answer: "Stale-while-revalidate", topic: "", known: true },
];

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// GET answers with the card list, PUT echoes the updated card back.
function mockApi(cards: Card[] = CARDS) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
    if (init?.method === "PUT") return json(200, JSON.parse(String(init.body)));
    return json(200, cards);
  });
}

// Fresh SWR cache per test so results don't leak between tests.
function renderPractice() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}>
      <PracticeMode />
    </SWRConfig>,
  );
}

describe("PracticeMode", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows one question and hides the answer until it is revealed", async () => {
    mockApi();
    renderPractice();

    expect(await screen.findByText("What is CORS?")).toBeInTheDocument();
    expect(screen.getByText("Card 1 of 2")).toBeInTheDocument();
    expect(screen.queryByText("What is SWR?")).not.toBeInTheDocument();
    expect(screen.queryByText("Cross-Origin Resource Sharing")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show answer" }));

    expect(screen.getByText("Cross-Origin Resource Sharing")).toBeInTheDocument();
  });

  it("marks the card as known with PUT and moves to the next card", async () => {
    const fetchMock = mockApi();
    renderPractice();

    fireEvent.click(await screen.findByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Known" }));

    expect(await screen.findByText("What is SWR?")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/cards/1",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ ...CARDS[0], known: true }),
      }),
    );
    // The answer of the next card is hidden again.
    expect(screen.queryByText("Stale-while-revalidate")).not.toBeInTheDocument();
  });

  it("marks the card as not known with PUT", async () => {
    const fetchMock = mockApi();
    renderPractice();

    // Go to the second card, which is currently known.
    fireEvent.click(await screen.findByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Known" }));
    fireEvent.click(await screen.findByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Not known" }));

    await vi.waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/cards/2",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ ...CARDS[1], known: false }),
        }),
      ),
    );
  });

  it("shows a done message after the last card and can start again", async () => {
    mockApi([CARDS[0]]);
    renderPractice();

    fireEvent.click(await screen.findByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Not known" }));

    expect(await screen.findByText("Done! You went through all 1 cards.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByText("What is CORS?")).toBeInTheDocument();
  });

  it("shows the server's message and stays on the card when saving fails", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) =>
      init?.method === "PUT" ? json(404, { error: "Card not found" }) : json(200, CARDS),
    );
    renderPractice();

    fireEvent.click(await screen.findByRole("button", { name: "Show answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Known" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Card not found");
    expect(screen.getByText("What is CORS?")).toBeInTheDocument();
  });

  it("shows an empty state when there are no cards", async () => {
    mockApi([]);
    renderPractice();

    expect(await screen.findByText("No cards to practise yet. Add some first.")).toBeInTheDocument();
  });
});
