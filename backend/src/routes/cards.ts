import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Card, toCardResponse } from "../models/Card.js";
import { validateNewCard } from "../validation/card.js";

export const cardsRouter = Router();

// Every route in this router needs a login.
cardsRouter.use(requireAuth);

// GET /api/cards – only the logged-in user's cards, newest first.
cardsRouter.get("/", async (_req, res) => {
  const cards = await Card.find({ owner: res.locals.user.id }).sort({ createdAt: -1 });
  res.json(cards.map(toCardResponse));
});

// POST /api/cards – create a card for the logged-in user.
cardsRouter.post("/", async (req, res) => {
  const result = validateNewCard(req.body);
  if (result.error !== undefined) {
    res.status(400).json({ error: result.error });
    return;
  }

  const card = await Card.create({ ...result.data, owner: res.locals.user.id });
  res.status(201).json(toCardResponse(card));
});
