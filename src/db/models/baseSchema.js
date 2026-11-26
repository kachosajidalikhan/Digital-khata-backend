import mongoose from "mongoose";

// Fields every synced record has. _id is a client generated UUID (offline safe).
export const syncFields = {
  _id: { type: String, required: true },
  shopId: { type: String, required: true, index: true },
  seq: { type: Number, required: true },          // per shop, server assigned; pull cursor
  deleted: { type: Boolean, default: false },     // soft delete (tombstone)
  clientUpdatedAt: { type: Date },
  serverUpdatedAt: { type: Date, default: Date.now },
};

// Fields written by the frontend on every record (see utils/transactions.js there)
export const clientFields = {
  createdAt: String,
  updatedAt: String,
  history: { type: [mongoose.Schema.Types.Mixed], default: [] },
  note: { type: String, default: "" },
  no: Number,
};

export const voidFields = {
  voided: { type: Boolean, default: false },
  voidReason: { type: String, default: "" },
  voidedAt: String,
};

export function defineModel(name, fields, extra) {
  const schema = new mongoose.Schema({ ...syncFields, ...fields }, { versionKey: false, minimize: false });
  schema.index({ shopId: 1, seq: 1 });
  if (extra) extra(schema);
  return mongoose.model(name, schema);
}
