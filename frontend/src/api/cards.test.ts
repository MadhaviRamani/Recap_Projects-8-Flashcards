import { afterEach, describe, expect, it, vi } from "vitest";
import { EXPIRED_URL, fetcher } from "./cards";

// Answer fetch like the server would.
function mockFetch(status: number, body: unknown) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
}

// Replace window.location with a fake that only records where we wanted to go.
function stubLocation() {
  const assign = vi.fn();
  vi.stubGlobal("location", { ...window.location, assign });
  return assign;
}

describe("API errors", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("redirects to the login with a message when the API answers 401", async () => {
    const assign = stubLocation();
    mockFetch(401, { error: "Not logged in" });

    await expect(fetcher("/api/cards")).rejects.toThrow("Not logged in");
    expect(assign).toHaveBeenCalledWith(EXPIRED_URL);
  });

  it("does not redirect on other errors, e.g. 404", async () => {
    const assign = stubLocation();
    mockFetch(404, { error: "Card not found" });

    await expect(fetcher("/api/cards")).rejects.toThrow("Card not found");
    expect(assign).not.toHaveBeenCalled();
  });
});
