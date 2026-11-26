import { customerSchema } from "./customer.schema.js";
import { itemSchema } from "./item.schema.js";
import { entrySchema } from "./entry.schema.js";
import { paymentSchema } from "./payment.schema.js";
import { miscSchema } from "./misc.schema.js";
export const DATA_SCHEMAS = { customers: customerSchema, items: itemSchema, entries: entrySchema, payments: paymentSchema, misc: miscSchema };
