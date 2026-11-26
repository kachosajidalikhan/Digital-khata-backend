// All Mongoose access lives in repositories. Every query is scoped by shopId (multi-tenant safety).
export class BaseRepo {
  constructor(Model) { this.Model = Model; }

  findOne(shopId, id) { return this.Model.findOne({ _id: id, shopId }).lean(); }
  listActive(shopId, filter = {}) { return this.Model.find({ shopId, deleted: false, ...filter }).lean(); }
  changedSince(shopId, since, limit) {
    return this.Model.find({ shopId, seq: { $gt: since } }).sort({ seq: 1 }).limit(limit).lean();
  }
  upsertSynced(shopId, id, data, { deleted, clientUpdatedAt, seq }) {
    const set = { ...data, deleted: !!deleted, seq, serverUpdatedAt: new Date() };
    if (clientUpdatedAt) set.clientUpdatedAt = new Date(clientUpdatedAt);
    return this.Model.updateOne({ _id: id, shopId }, { $set: set }, { upsert: true, setDefaultsOnInsert: true });
  }
}
