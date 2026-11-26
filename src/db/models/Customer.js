import { defineModel, clientFields } from "./baseSchema.js";
export const Customer = defineModel("Customer", {
  cnicNo: { type: String, default: "" },   // optional
  name: { type: String, required: true },
  phone: { type: String, default: "" },
  address: { type: String, default: "" },
  opening: { type: Number, default: 0 },
  arch: { type: Boolean, default: false },
  ...clientFields,
}, (s) => s.index({ shopId: 1, cnicNo: 1 }, { unique: true, partialFilterExpression: { deleted: false, cnicNo: { $gt: "" } } }));
