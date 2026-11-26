import { z } from "zod";
import { date, posMoney, common, voidable } from "./common.js";
export const paymentSchema = z.object({
  cid: z.string().uuid(),
  date,
  amount: posMoney,
  method: z.string().max(30).optional(),
  entryId: z.string().uuid().nullable().optional(), // UUID of the entry (frontend converts its local number)
  ...common, ...voidable,
});
