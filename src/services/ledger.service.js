// Server side twin of the frontend utils/ledger.js:
// balance = opening + udhaar (credit given) - payments + adjustments (returns are negative adjustments)
// Voided and deleted records never count.
import { num, round2 } from "../utils/money.js";

const live = (r) => !r.voided && !r.deleted;
export const entryTotal = (e) => round2((e.lines || []).reduce((a, l) => a + num(l.qty) * num(l.price), 0));

export function balances({ customers = [], entries = [], payments = [], misc = [] }) {
  const map = new Map(customers.filter((c) => !c.deleted).map((c) => [c._id, num(c.opening)]));
  const add = (cid, v) => { if (map.has(cid)) map.set(cid, round2(map.get(cid) + v)); };

  for (const e of entries.filter(live)) { const total = entryTotal(e); add(e.cid, total - Math.min(num(e.paid), total)); }
  for (const p of payments.filter(live)) add(p.cid, -num(p.amount));
  for (const m of misc.filter(live)) {
    const amt = num(m.amount);
    if (m.type === "udhaar") add(m.cid, amt);
    else if (m.type === "return") add(m.cid, -amt);
    else if (m.type === "adjustment") add(m.cid, m.direction === "increase" ? amt : -amt);
  }
  return map;
}
