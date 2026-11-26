import { Customer } from "./Customer.js";
import { Item } from "./Item.js";
import { Entry } from "./Entry.js";
import { Payment } from "./Payment.js";
import { Misc } from "./Misc.js";

// collection name used by the sync API -> Mongoose model
export const MODELS = { customers: Customer, items: Item, entries: Entry, payments: Payment, misc: Misc };
export { Shop } from "./Shop.js";
export { User } from "./User.js";
