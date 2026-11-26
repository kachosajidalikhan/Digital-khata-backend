import { z } from "zod";
import { CNIC_RE } from "../config/constants.js";
import { common } from "./common.js";
// The customer's identity is its UUID (the sync id). CNIC is optional.
export const customerSchema = z.object({
  cnicNo: z.union([z.string().regex(CNIC_RE), z.literal("")]).optional(),
  name: z.string().trim().min(1).max(100),
  phone: z.string().max(30).optional(),
  address: z.string().max(300).optional(),
  opening: z.number().finite().min(-1e9).max(1e9).optional(),
  arch: z.boolean().optional(),
  ...common,
});
