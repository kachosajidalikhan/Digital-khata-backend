import { BaseRepo } from "./base.repo.js";
import { Item } from "../db/models/Item.js";

class ItemRepo extends BaseRepo {

}
export const itemRepo = new ItemRepo(Item);
