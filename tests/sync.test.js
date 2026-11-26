import test from "node:test";
import assert from "node:assert/strict";
import { decideChange } from "../src/services/syncRules.js";

const ex = (data, deleted = false) => ({ data, deleted });
const entry = { cid: "A", date: "2026-01-01", paid: 0, lines: [{ name: "x", qty: 1, unit: "pc", price: 10 }] };

test("new record is applied", () => assert.equal(decideChange("entries", null, { data: entry, deleted: false }).action, "apply"));
test("same change twice is a no-op (idempotent retry)", () =>
  assert.equal(decideChange("entries", ex({ ...entry, history: [], note: "" }), { data: entry, deleted: false }).action, "noop"));
test("ledger amounts cannot be edited", () => {
  const r = decideChange("entries", ex(entry), { data: { ...entry, lines: [{ name: "x", qty: 1, unit: "pc", price: 99 }] }, deleted: false });
  assert.equal(r.action, "reject");
});
test("voiding a ledger record is allowed", () =>
  assert.equal(decideChange("entries", ex(entry), { data: { ...entry, voided: true, voidReason: "mistake" }, deleted: false }).action, "apply"));
test("ledger records cannot be deleted", () =>
  assert.equal(decideChange("payments", ex({ cid: "A", amount: 5 }), { data: { cid: "A", amount: 5 }, deleted: true }).action, "reject"));
test("customers: last write wins", () =>
  assert.equal(decideChange("customers", ex({ name: "Ali", phone: "1" }), { data: { name: "Ali", phone: "2" }, deleted: false }).action, "apply"));
test("customers can be soft deleted", () =>
  assert.equal(decideChange("customers", ex({ name: "Ali" }), { data: { name: "Ali" }, deleted: true }).action, "apply"));
test("date/amount corrections are allowed on ledger records", () =>
  assert.equal(decideChange("entries", ex(entry), { data: { ...entry, date: "2026-01-02", paid: 5 }, deleted: false }).action, "apply"));
