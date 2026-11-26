import { defineModel, clientFields, voidFields } from "./baseSchema.js";
export const Entry = defineModel("Entry", {
  cid: { type: String, required: true, index: true },  // customer UUID
  date: { type: String, required: true },
  paid: { type: Number, default: 0 },
  paidMethod: { type: String, default: "" },
  lines: [{ _id: false, name: String, qty: Number, unit: String, price: Number }],
  ...clientFields, ...voidFields,
});
