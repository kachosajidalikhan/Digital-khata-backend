import { z } from "zod";
import { MISC_TYPES } from "../config/constants.js";
import { date, posMoney, common, voidable } from "./common.js";
export const miscSchema = z.object({
  cid: z.string().uuid(),
  type: z.enum(MISC_TYPES),
  date,
  amount: posMoney,
  direction: z.enum(["increase", "decrease", ""]).optional(),
  ...common, ...voidable,
});
