import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

export const cardsRouter = Router();

// Every route in this router needs a login.
cardsRouter.use(requireAuth);

// Card routes come in tickets 3–6.
