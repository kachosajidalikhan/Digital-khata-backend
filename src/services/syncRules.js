// PURE conflict rules (no database) so they are easy to unit test.
import { LEDGER_COLLECTIONS } from "../config/constants.js";

// Identity fields of a ledger record never change. Date/amount/paid/method may be corrected by the app
// (each edit is kept in the record's own `history`); records are never deleted, only voided.
const IMMUTABLE = {
  entries: ["cid", "lines"],
  payments: ["cid", "entryId"],
  misc: ["cid", "type"],
};
const META = ["_id", "shopId", "seq", "deleted", "clientUpdatedAt", "serverUpdatedAt"];

export const extractData = (doc) => Object.fromEntries(Object.entries(doc).filter(([k]) => !META.includes(k)));

const stable = (v) => JSON.stringify(v ?? null, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x));
const same = (a, b) => stable(a) === stable(b);

// existing: { data, deleted } | null    incoming: { data, deleted }
// returns { action: "apply" | "noop" | "reject", reason? }
export function decideChange(collection, existing, incoming) {
  const ledger = LEDGER_COLLECTIONS.includes(collection);
  if (ledger && incoming.deleted) return { action: "reject", reason: "ledger_records_cannot_be_deleted_void_instead" };
  if (!existing) return { action: "apply" };

  const unchanged = existing.deleted === !!incoming.deleted && Object.keys(incoming.data).every((k) => same(existing.data[k], incoming.data[k]));
  if (unchanged) return { action: "noop" };   // same change sent twice (retry) is harmless

  if (ledger) {
    const bad = IMMUTABLE[collection].find((k) => !same(existing.data[k], incoming.data[k]));
    if (bad) return { action: "reject", reason: `immutable_field:${bad}` };
  }
  return { action: "apply" };   // customers / items: last write that reaches the server wins
}
