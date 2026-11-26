import { customerRepo } from "./customer.repo.js";
import { itemRepo } from "./item.repo.js";
import { entryRepo } from "./entry.repo.js";
import { paymentRepo } from "./payment.repo.js";
import { miscRepo } from "./misc.repo.js";

export const REPOS = { customers: customerRepo, items: itemRepo, entries: entryRepo, payments: paymentRepo, misc: miscRepo };
export { customerRepo, itemRepo, entryRepo, paymentRepo, miscRepo };
