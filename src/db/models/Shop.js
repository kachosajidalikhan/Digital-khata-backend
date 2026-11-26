import mongoose from "mongoose";
export const Shop = mongoose.model("Shop", new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  settings: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { versionKey: false, timestamps: true }));
