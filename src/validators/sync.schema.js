import { z } from "zod";
import { COLLECTIONS } from "../config/constants.js";
export const changeSchema = z.object({
  id: z.string().uuid(),
  collection: z.enum(COLLECTIONS),
  data: z.record(z.any()),
  deleted: z.boolean().default(false),
  clientUpdatedAt: z.string().datetime({ offset: true }).optional(),
});
export const pushBody = z.object({ changes: z.array(changeSchema).min(1).max(200) });
export const pullQuery = z.object({ since: z.coerce.number().int().min(0).default(0) });
