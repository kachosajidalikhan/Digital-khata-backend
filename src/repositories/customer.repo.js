import { BaseRepo } from "./base.repo.js";
import { Customer } from "../db/models/Customer.js";

class CustomerRepo extends BaseRepo {
  findById(shopId, id) { return this.Model.findOne({ _id: id, shopId, deleted: false }).lean(); }
}
export const customerRepo = new CustomerRepo(Customer);
