import { BaseRepo } from "./base.repo.js";
import { Misc } from "../db/models/Misc.js";

class MiscRepo extends BaseRepo {
  listByCid(shopId, cid) { return this.Model.find({ shopId, cid, deleted: false }).lean(); }
}
export const miscRepo = new MiscRepo(Misc);
