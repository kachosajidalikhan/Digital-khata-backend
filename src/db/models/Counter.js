import mongoose from "mongoose";

const Counter = mongoose.model("Counter", new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false }));

// Atomic per-shop sequence: the pull cursor for sync
export const nextSeq = async (shopId) =>
  (await Counter.findOneAndUpdate({ _id: shopId }, { $inc: { seq: 1 } }, { upsert: true, new: true })).seq;
