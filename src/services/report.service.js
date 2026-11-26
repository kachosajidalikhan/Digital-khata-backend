import { customerRepo, entryRepo, paymentRepo, miscRepo } from "../repositories/index.js";
import { round2 } from "../utils/money.js";
import { balances } from "./ledger.service.js";

export async function summary(shopId) {
  const [customers, entries, payments, misc] = await Promise.all([
    customerRepo.listActive(shopId), entryRepo.listActive(shopId), paymentRepo.listActive(shopId), miscRepo.listActive(shopId),
  ]);
  const map = balances({ customers, entries, payments, misc });
  const rows = customers.map((c) => ({ id: c._id, cnicNo: c.cnicNo || "", name: c.name, balance: map.get(c._id) || 0 }));
  return { totalReceivable: round2(rows.reduce((a, r) => a + Math.max(0, r.balance), 0)), customers: rows };
}
