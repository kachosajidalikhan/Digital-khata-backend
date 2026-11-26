import { BaseRepo } from "./base.repo.js";
import { Payment } from "../db/models/Payment.js";

class PaymentRepo extends BaseRepo {
  listByCid(shopId, cid) { return this.Model.find({ shopId, cid, deleted: false }).lean(); }
}
export const paymentRepo = new PaymentRepo(Payment);
