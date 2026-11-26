import { defineModel, clientFields, voidFields } from "./baseSchema.js";
export const Misc = defineModel("Misc", {
  cid: { type: String, required: true, index: true },  // customer UUID
  type: { type: String, enum: ["udhaar", "return", "adjustment"], required: true },
  date: { type: String, required: true },
  amount: { type: Number, required: true },
  direction: { type: String, default: "" },   // increase | decrease (adjustments)
  ...clientFields, ...voidFields,
});
