import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.js";
import { auth } from "./auth.js";
import { Card } from "./models/Card.js";

const USER_ID = "user-1";

// Act as a logged-in user: stub the session lookup that requireAuth uses.
function logInAs(userId: string) {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({
    user: { id: userId, name: "Test User", email: "test@example.com" },
    session: { id: "session-1", userId },
  } as unknown as Awaited<ReturnType<typeof auth.api.getSession>>);
}

describe("POST /api/cards", () => {
  beforeEach(() => logInAs(USER_ID));
  afterEach(() => vi.restoreAllMocks());

  it("answers 400 when the question is empty", async () => {
    const res = await request(createApp())
      .post("/api/cards")
      .send({ question: "", answer: "An answer" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Question is required" });
  });

  it("answers 400 when the answer is only whitespace", async () => {
    const res = await request(createApp())
      .post("/api/cards")
      .send({ question: "A question", answer: "   " });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Answer is required" });
  });

  it("answers 400 when the question is longer than 200 characters", async () => {
    const res = await request(createApp())
      .post("/api/cards")
      .send({ question: "x".repeat(201), answer: "An answer" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Question must be at most 200 characters" });
  });

  it("answers 400 when the topic is longer than 40 characters", async () => {
    const res = await request(createApp())
      .post("/api/cards")
      .send({ question: "A question", answer: "An answer", topic: "t".repeat(41) });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Topic must be at most 40 characters" });
  });

  it("creates a card for the logged-in user and answers 201", async () => {
    const create = vi.spyOn(Card, "create").mockImplementation(
      // Build a real (unsaved) document so the response shape is tested for real.
      async (doc: unknown) => new Card(doc) as never,
    );

    const res = await request(createApp())
      .post("/api/cards")
      .send({ question: "  What is CORS?  ", answer: "Cross-Origin Resource Sharing", owner: "someone-else", known: true });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({
      question: "What is CORS?",
      answer: "Cross-Origin Resource Sharing",
      topic: "",
      owner: USER_ID,
    });
    expect(res.body).toEqual({
      id: expect.any(String),
      question: "What is CORS?",
      answer: "Cross-Origin Resource Sharing",
      topic: "",
      known: false,
    });
  });
});
