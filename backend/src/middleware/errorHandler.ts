import type { NextFunction, Request, Response } from "express";

type HttpError = Error & { status?: number; statusCode?: number; type?: string };

// Central error handler: every error ends up here and is answered as { error: "..." }.
// Express 5 forwards errors thrown in async handlers automatically.
export function errorHandler(err: HttpError, _req: Request, res: Response, _next: NextFunction) {
  const status = err.status ?? err.statusCode ?? 500;

  if (status >= 500) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
    return;
  }

  // 4xx errors from Express/body-parser (e.g. malformed JSON) are safe to show.
  const message = err.type === "entity.parse.failed" ? "Invalid JSON" : err.message;
  res.status(status).json({ error: message });
}
