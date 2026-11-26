import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import * as sync from "../services/sync.service.js";
import { pullQuery, pushBody } from "../validators/sync.schema.js";

const r = Router();
r.use(requireAuth);
r.post("/push", validate({ body: pushBody }), asyncHandler(async (req, res) => res.json({ results: await sync.push(req.user.shopId, req.valid.body.changes) })));
r.get("/pull", validate({ query: pullQuery }), asyncHandler(async (req, res) => res.json(await sync.pull(req.user.shopId, req.valid.query.since))));
export default r;
