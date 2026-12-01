import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.js";
import { auth } from "./auth.js";
import { Card } from "./models/Card.js";
import mongoose from "mongoose";

const USER_ID = "user-1";

// Act as a logged-in user: stub the session lookup that requireAuth uses.
function logInAs(userId: string) {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({
    user: { id: userId, name: "Test User", email: "test@example.com" },
    session: { id: "session-1", userId },
  } as unknown as Awaited<ReturnType<typeof auth.api.getSession>>);
}

// Stub Card.find(...).collation(...).sort(...) and return the find spy.
function stubFind(cards: unknown[] = []) {
  const sort = vi.fn().mockResolvedValue(cards);
  const collation = vi.fn().mockReturnValue({ sort });
  return vi.spyOn(Card, "find").mockReturnValue({ collation } as never);
}

describe("GET /api/cards", () => {
  beforeEach(() => logInAs(USER_ID));
  afterEach(() => vi.restoreAllMocks());

  it("answers 401 when nobody is logged in", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);

    const res = await request(createApp()).get("/api/cards");

    expect(res.status).toBe(401);
  });

  it("returns only the logged-in user's cards, without _id or owner", async () => {
    const card = new Card({ question: "Q", answer: "A", owner: USER_ID });
    const find = stubFind([card]);

    const res = await request(createApp()).get("/api/cards");

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ owner: USER_ID });
    expect(res.body).toEqual([
      { id: card.id, question: "Q", answer: "A", topic: "", known: false },
    ]);
  });

  it("filters by known status with ?known=false", async () => {
    const find = stubFind();
    const res = await request(createApp()).get("/api/cards?known=false");

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ owner: USER_ID, known: false });
  });

  it("filters by topic with ?topic=web", async () => {
    const find = stubFind();
    const res = await request(createApp()).get("/api/cards?topic=web");

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ owner: USER_ID, topic: "web" });
  });

  it("combines both filters and still only searches my cards", async () => {
    const find = stubFind();
    await request(createApp()).get("/api/cards?known=true&topic=web");

    expect(find).toHaveBeenCalledWith({ owner: USER_ID, known: true, topic: "web" });
  });

  it("answers 400 when known is not true or false", async () => {
    const find = stubFind();
    const res = await request(createApp()).get("/api/cards?known=yes");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Known must be true or false" });
    expect(find).not.toHaveBeenCalled();
  });
});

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
    expect(res.body).toEqual({
      error: "Question must be at most 200 characters",
    });
  });

  it("answers 400 when the topic is longer than 40 characters", async () => {
    const res = await request(createApp())
      .post("/api/cards")
      .send({
        question: "A question",
        answer: "An answer",
        topic: "t".repeat(41),
      });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Topic must be at most 40 characters" });
  });

  it("creates a card for the logged-in user and answers 201", async () => {
    const create = vi.spyOn(Card, "create").mockImplementation(
      // Build a real (unsaved) document so the response shape is tested for real.
      async (doc: unknown) => new Card(doc) as never,
    );

    const res = await request(createApp()).post("/api/cards").send({
      question: "  What is CORS?  ",
      answer: "Cross-Origin Resource Sharing",
      owner: "someone-else",
      known: true,
    });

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

describe("PUT /api/cards/:id", () => {
  beforeEach(() => logInAs(USER_ID));
  afterEach(() => vi.restoreAllMocks());

  const ID = new mongoose.Types.ObjectId().toString(); // a valid id
  const BODY = {
    question: "New Q",
    answer: "New A",
    topic: "Web",
    known: true,
  };

  it("answers 404 when the card ID is invalid", async () => {
    const res = await request(createApp())
      .put("/api/cards/invalid-id")
      .send(BODY);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
  });

  it("answers 400 when the body is invalid and changes nothing", async () => {
    const update = vi.spyOn(Card, "findOneAndUpdate");

    const res = await request(createApp())
      .put(`/api/cards/${ID}`)
      .send({ question: "", answer: "New A", known: true });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Question is required" });
    expect(update).not.toHaveBeenCalled();
  });

  it("answers 404 when the card does not exist", async () => {
    vi.spyOn(Card, "findOneAndUpdate").mockResolvedValue(null);

    const res = await request(createApp()).put(`/api/cards/${ID}`).send(BODY);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
  });

  it("updates the card and returns the updated card", async () => {
    const updatedCard = new Card({ ...BODY, owner: USER_ID });
    const update = vi
      .spyOn(Card, "findOneAndUpdate")
      .mockResolvedValue(updatedCard);

    const res = await request(createApp()).put(`/api/cards/${ID}`).send(BODY);

    expect(update).toHaveBeenCalledWith(
      { _id: ID, owner: USER_ID },
      expect.anything(),
      expect.anything(),
    );

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: updatedCard.id,
      question: "New Q",
      answer: "New A",
      topic: "Web",
      known: true,
    });
  });

  it("answers 400 when known is missing in the body", async () => {
    const res = await request(createApp())
      .put(`/api/cards/${ID}`)
      .send({ question: "New Q", answer: "New A", topic: "Web" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Known must be a boolean" });
  });
});

describe("DELETE /api/cards/:id", () => {
  beforeEach(() => logInAs(USER_ID));
  afterEach(() => vi.restoreAllMocks());

  it("deletes my card and answers 204 without a body", async () => {
    const ID = new mongoose.Types.ObjectId().toString();
    const deleteSpy = vi
      .spyOn(Card, "findOneAndDelete")
      .mockResolvedValue(
        new Card({ question: "Q", answer: "A", owner: USER_ID }),
      );

    const res = await request(createApp()).delete(`/api/cards/${ID}`);

    expect(deleteSpy).toHaveBeenCalledWith({ _id: ID, owner: USER_ID });
    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

  it("answers 404 for an unknown id", async () => {
    const ID = new mongoose.Types.ObjectId().toString();
    vi.spyOn(Card, "findOneAndDelete").mockResolvedValue(null);

    const res = await request(createApp()).delete(`/api/cards/${ID}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
  });

  it("answers 404 when another user tries to delete my card", async () => {
    // Someone else is logged in. The DB finds nothing for them, because the
    // filter includes their id as owner, not mine.
    logInAs("user-2");
    const ID = new mongoose.Types.ObjectId().toString();
    const deleteSpy = vi.spyOn(Card, "findOneAndDelete").mockResolvedValue(null);

    const res = await request(createApp()).delete(`/api/cards/${ID}`);

    expect(deleteSpy).toHaveBeenCalledWith({ _id: ID, owner: "user-2" });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
  });

  it("answers 404 for a malformed id without touching the database", async () => {
    const deleteSpy = vi.spyOn(Card, "findOneAndDelete");

    const res = await request(createApp()).delete("/api/cards/invalid-id");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});
