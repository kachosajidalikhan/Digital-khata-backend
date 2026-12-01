import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../db/models/index.js";
import { HttpError } from "./error.js";

export async function requireAuth(req, res, next) {
  let p;
  try {
    p = jwt.verify((req.headers.authorization || "").replace(/^Bearer /, ""), env.JWT_SECRET);
  } catch {
    return next(new HttpError(401, "Unauthorized", "auth"));
  }
  try {
    const u = await User.findById(p.sub).select("active role shopId").lean();
    if (!u) return next(new HttpError(401, "Unauthorized", "auth"));
    if (!u.active) return next(new HttpError(403, "Account disabled", "account_disabled"));
    req.user = { id: p.sub, shopId: u.shopId, role: u.role }; // token ki nahi, DB ki taza values
    next();
  } catch (e) {
    next(e);
  }
}