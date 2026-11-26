import test from "node:test";
import assert from "node:assert/strict";
import { registerSchema } from "../src/validators/auth.schema.js";
import { entrySchema } from "../src/validators/entry.schema.js";
import { customerSchema } from "../src/validators/customer.schema.js";

test("register rejects weak password and bad username", () => {
  assert.equal(registerSchema.safeParse({ shopName: "Shop", username: "ab", password: "12345678" }).success, false);
  assert.equal(registerSchema.safeParse({ shopName: "Shop", username: "sajid", password: "short" }).success, false);
  assert.equal(registerSchema.safeParse({ shopName: "Shop", username: "sajid", password: "longenough1" }).success, true);
});
test("entry needs a customer uuid and at least one line", () => {
  assert.equal(entrySchema.safeParse({ cid: "bad", date: "2026-01-01", lines: [] }).success, false);
  assert.equal(entrySchema.safeParse({ cid: "3f2b8c1e-6a4d-4e0b-9d1a-0c5b7a9e1f22", date: "2026-01-01", lines: [{ name: "a", qty: 1, unit: "pc", price: 5 }] }).success, true);
});
test("customer: CNIC is optional but must be valid when given", () => {
  assert.equal(customerSchema.safeParse({ name: "Ali" }).success, true);
  assert.equal(customerSchema.safeParse({ name: "Ali", cnicNo: "" }).success, true);
  assert.equal(customerSchema.safeParse({ name: "Ali", cnicNo: "12345-1234567-1" }).success, true);
  assert.equal(customerSchema.safeParse({ name: "Ali", cnicNo: "123" }).success, false);
});
