import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import { requireRole } from "../middleware/permissions.js";
import { validate } from "../middleware/validate.js";
import * as auth from "../services/auth.service.js";
import { loginSchema, refreshSchema, registerSchema, staffSchema } from "../validators/auth.schema.js";

const r = Router();
r.post("/register", validate({ body: registerSchema }), asyncHandler(async (req, res) => res.status(201).json(await auth.register(req.valid.body))));
r.post("/login", validate({ body: loginSchema }), asyncHandler(async (req, res) => res.json(await auth.login(req.valid.body))));
r.post("/refresh", validate({ body: refreshSchema }), asyncHandler(async (req, res) => res.json(await auth.refresh(req.valid.body.refreshToken))));
r.post("/logout", requireAuth, asyncHandler(async (req, res) => { await auth.logout(req.user.id); res.json({ ok: true }); }));
r.post("/staff", requireAuth, requireRole("owner"), validate({ body: staffSchema }), asyncHandler(async (req, res) => res.status(201).json(await auth.createStaff(req.user.shopId, req.valid.body))));
export default r;
