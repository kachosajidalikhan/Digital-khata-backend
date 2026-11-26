import mongoose from "mongoose";
export const User = mongoose.model("User", new mongoose.Schema({
  _id: { type: String, required: true },
  shopId: { type: String, required: true, index: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["owner", "staff"], default: "staff" },
  tokenVersion: { type: Number, default: 0 },   // bump to invalidate refresh tokens
  active: { type: Boolean, default: true },
}, { versionKey: false, timestamps: true }));
