import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

export const meRouter = Router();

meRouter.get("/", requireAuth, (_req, res) => {
  const { id, name, email, image } = res.locals.user;
  res.json({ id, name, email, image });
});
