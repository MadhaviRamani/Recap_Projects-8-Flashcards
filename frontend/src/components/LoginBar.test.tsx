import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import LoginBar from "./LoginBar";

// Pretend nobody is logged in (no real Better Auth call).
vi.mock("../auth-client", () => ({
  authClient: {
    useSession: () => ({ data: null, isPending: false, error: null }),
    signIn: { social: vi.fn() },
    signOut: vi.fn(),
  },
}));

describe("LoginBar", () => {
  afterEach(() => window.history.pushState({}, "", "/"));

  it("shows the expired message when the URL has ?expired=1", () => {
    window.history.pushState({}, "", "/?expired=1");
    render(<LoginBar />);

    expect(screen.getByRole("status")).toHaveTextContent("Your session has expired. Please log in again.");
    expect(screen.getByRole("button", { name: "Log in with GitHub" })).toBeInTheDocument();
  });

  it("shows no message on a normal visit", () => {
    render(<LoginBar />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in with GitHub" })).toBeInTheDocument();
  });
});
