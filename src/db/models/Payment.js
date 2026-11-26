import { defineModel, clientFields, voidFields } from "./baseSchema.js";
export const Payment = defineModel("Payment", {
  cid: { type: String, required: true, index: true },  // customer UUID
  date: { type: String, required: true },
  amount: { type: Number, required: true },
  method: { type: String, default: "Cash" },
  entryId: { type: String, default: null },   // UUID of the purchase this payment is applied to
  ...clientFields, ...voidFields,
});
