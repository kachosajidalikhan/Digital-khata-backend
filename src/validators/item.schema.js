import { z } from "zod";
import { money, common } from "./common.js";
export const itemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  unit: z.string().max(30).optional(),
  price: money.optional(),
  on: z.boolean().optional(),
  ...common,
});
