import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";

describe("GET /api/health", () => {
  it("responds with 200 and status ok", async () => {
    const res = await request(createApp()).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("requireAuth", () => {
  it("GET /api/me without login answers 401", async () => {
    const res = await request(createApp()).get("/api/me");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Not logged in" });
  });

  it("GET /api/cards without login answers 401", async () => {
    const res = await request(createApp()).get("/api/cards");

    expect(res.status).toBe(401);
  });
});
