import { BaseRepo } from "./base.repo.js";
import { Entry } from "../db/models/Entry.js";

class EntryRepo extends BaseRepo {
  listByCid(shopId, cid) { return this.Model.find({ shopId, cid, deleted: false }).lean(); }
}
export const entryRepo = new EntryRepo(Entry);
