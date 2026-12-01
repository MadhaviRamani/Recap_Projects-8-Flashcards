import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Card, toCardResponse } from "../models/Card.js";
import { validateNewCard, validateUpdateCard } from "../validation/card.js";
import mongoose from "mongoose";

export const cardsRouter = Router();

// Every route in this router needs a login.
cardsRouter.use(requireAuth);

// GET /api/cards – only the logged-in user's cards, newest first.
cardsRouter.get("/", async (_req, res) => {
  const cards = await Card.find({ owner: res.locals.user.id }).sort({
    createdAt: -1,
  });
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

// PUT /api/cards/:id – replace all fields of one of my cards.
cardsRouter.put("/:id", async (req, res) => {
  const result = validateUpdateCard(req.body);
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }
  if (result.error !== undefined) {
    res.status(400).json({ error: result.error });
    return;
  }

  const card = await Card.findOneAndUpdate(
    {
      _id: req.params.id,
      owner: res.locals.user.id,
    },
    { ...result.data },
    { new: true, runValidators: true },
  );
  if (card === null) {
    res.status(404).json({ error: "Card not found" });
    return;
  }
  res.json(toCardResponse(card));
});

// DELETE /api/cards/:id – delete one of my cards.
cardsRouter.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }
  const card = await Card.findOneAndDelete({
    _id: req.params.id,
    owner: res.locals.user.id,
  });
  if (card === null) {
    res.status(404).json({ error: "Card not found" });
    return;
  }
  res.status(204).end();
});
