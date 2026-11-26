import { defineModel, clientFields } from "./baseSchema.js";
export const Item = defineModel("Item", {
  name: { type: String, required: true },
  unit: { type: String, default: "piece" },
  price: { type: Number, default: 0 },
  on: { type: Boolean, default: true },
  ...clientFields,
});
