import { ZodError } from "zod";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

export class HttpError extends Error {
  constructor(status, message, code = "server") { super(message); this.status = status; this.code = code; }
}
// Express 4 does not catch async errors by itself
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export const notFound = (req, res) => res.status(404).json({ error: "Not found", code: "not_found" });
// The frontend apiClient reads { error, code } from every failed response
export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Validation failed", code: "validation", details: err.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`) });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, code: err.code });
  logger.error(err);
  res.status(500).json({ error: env.NODE_ENV === "production" ? "Internal server error" : err.message, code: "server" });
};
