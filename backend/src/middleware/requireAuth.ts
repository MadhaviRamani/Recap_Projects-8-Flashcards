import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";

type AuthSession = typeof auth.$Infer.Session;

// Tell TypeScript what requireAuth puts into res.locals.
declare global {
  namespace Express {
    interface Locals {
      user: AuthSession["user"];
      session: AuthSession["session"];
    }
  }
}

// Answers 401 without a valid session; otherwise stores the user in res.locals.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const result = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });

  if (!result) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }

  res.locals.user = result.user;
  res.locals.session = result.session;
  next();
}
