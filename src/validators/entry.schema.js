import { z } from "zod";
import { date, money, posMoney, common, voidable } from "./common.js";
// NOTE: key order of `lines` items matches the Mongoose schema (used for stable comparison)
export const entrySchema = z.object({
  cid: z.string().uuid(),
  date,
  paid: money.optional(),
  paidMethod: z.string().max(30).optional(),
  lines: z.array(z.object({
    name: z.string().trim().min(1).max(100),
    qty: posMoney,
    unit: z.string().max(30),
    price: money,
  })).min(1).max(200),
  ...common, ...voidable,
});
