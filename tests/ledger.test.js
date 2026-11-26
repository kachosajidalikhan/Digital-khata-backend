import test from "node:test";
import assert from "node:assert/strict";
import { balances } from "../src/services/ledger.service.js";

const customers = [{ _id: "A", opening: 100 }];
const entry = { cid: "A", lines: [{ qty: 2, price: 50 }, { qty: 1, price: 25.5 }], paid: 25.5 }; // total 125.5, paid 25.5

test("opening + purchase credit - payment", () => {
  const b = balances({ customers, entries: [entry], payments: [{ cid: "A", amount: 40 }] });
  assert.equal(b.get("A"), 160);
});
test("returns, adjustments; voided and deleted never count", () => {
  const b = balances({
    customers,
    entries: [entry, { ...entry, voided: true }, { ...entry, deleted: true }],
    payments: [{ cid: "A", amount: 40 }, { cid: "A", amount: 999, voided: true }],
    misc: [{ cid: "A", type: "return", amount: 10 }, { cid: "A", type: "adjustment", direction: "increase", amount: 5 }, { cid: "A", type: "udhaar", amount: 20 }],
  });
  assert.equal(b.get("A"), 175);
});
test("no float drift", () => {
  const b = balances({ customers: [{ _id: "A", opening: 0 }], entries: [{ cid: "A", lines: [{ qty: 3, price: 0.1 }], paid: 0 }] });
  assert.equal(b.get("A"), 0.3);
});
