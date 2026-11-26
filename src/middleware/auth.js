import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "./error.js";

export function requireAuth(req, res, next) {
  try {
    const p = jwt.verify((req.headers.authorization || "").replace(/^Bearer /, ""), env.JWT_SECRET);
    req.user = { id: p.sub, shopId: p.shopId, role: p.role };
    next();
  } catch {
    next(new HttpError(401, "Unauthorized", "auth"));   // 401 => frontend refreshes the token / logs out
  }
}
