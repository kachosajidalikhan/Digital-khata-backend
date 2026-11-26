import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import * as reports from "../services/report.service.js";

const r = Router();
r.use(requireAuth);
r.get("/summary", asyncHandler(async (req, res) => res.json(await reports.summary(req.user.shopId))));
export default r;
