import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Card, toCardResponse } from "../models/Card.js";
import { validateNewCard, validateUpdateCard } from "../validation/card.js";
import mongoose from "mongoose";

export const cardsRouter = Router();

// Every route in this router needs a login.
cardsRouter.use(requireAuth);

// GET /api/cards – only the logged-in user's cards, newest first.
// Optional filters: ?known=true|false and ?topic=web
cardsRouter.get("/", async (req, res) => {
  // 1. Always only my cards.
  const filter: { owner: string; known?: boolean; topic?: string } = {
    owner: res.locals.user.id,
  };

  // 2. Read the filters from the URL.
  const { known, topic } = req.query;

  // 3. known: only "true" or "false" are allowed.
  if (known !== undefined) {
    if (known !== "true" && known !== "false") {
      res.status(400).json({ error: "Known must be true or false" });
      return;
    }
    filter.known = known === "true";
  }

  // 4. topic: only if it is not empty.
  if (typeof topic === "string" && topic.trim() !== "") {
    filter.topic = topic.trim();
  }

  // 5. Search, ignoring upper/lower case (strength 2), newest first.
  const cards = await Card.find(filter)
    .collation({ locale: "en", strength: 2 })
    .sort({ createdAt: -1 });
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
    { returnDocument: "after", runValidators: true },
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
