import { z } from "zod";
export const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const money = z.number().finite().nonnegative().max(1e9);
export const posMoney = z.number().finite().positive().max(1e9);
// fields the frontend stamps on every record
export const common = {
  createdAt: z.string().max(40).optional(),
  updatedAt: z.string().max(40).optional(),
  history: z.array(z.any()).max(500).optional(),
  note: z.string().max(500).optional(),
  no: z.number().int().min(0).optional(), // display number (PUR-0007), device-local
};
export const voidable = { voided: z.boolean().optional(), voidReason: z.string().max(300).optional(), voidedAt: z.string().max(40).optional() };
