import { HttpError } from "./error.js";
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, "Not allowed", "forbidden"));
