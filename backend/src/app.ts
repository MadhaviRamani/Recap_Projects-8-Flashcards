import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";
import { meRouter } from "./routes/me.js";
import { cardsRouter } from "./routes/cards.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  // Better Auth answers everything under /api/auth. BEFORE express.json()!
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/me", meRouter);
  app.use("/api/cards", cardsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
